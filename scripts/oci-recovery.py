#!/usr/bin/env python3
"""OCI项目一致性备份。默认只读计划；--apply才短暂停写，绝不恢复数据库。"""
import argparse
import datetime as dt
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import sqlite3
import stat
import subprocess as sp
import tarfile
import time

ROOT = Path('/home/ubuntu/oci-recovery')
RELEASE_ID = re.compile(r'[a-z0-9][a-z0-9._-]{0,63}')
# Same literal path contract as the release verifier and retention tool.
PINNED_ASSET = re.compile(
    rb'/releases/([a-z0-9][a-z0-9._-]{0,63})/((?:host|apps)/[a-z0-9_@.+/-]+\.(?:m?js|css|woff2?|ttf|otf|svg|png|webp|jpe?g|gif|ico|json|html|wasm))(?=[^a-z0-9_./-]|$)',
    re.I,
)
SPECS = {
    'authentik': {'apps': ['authentik-oci-server-1', 'authentik-oci-worker-1'], 'database': 'authentik-oci-postgresql-1', 'kind': 'postgres', 'paths': ['/home/ubuntu/authentik-oci/docker-compose.yml', '/home/ubuntu/authentik-oci/docker-compose.override.yml', '/home/ubuntu/authentik-oci/.env', '/home/ubuntu/authentik-oci/data', '/home/ubuntu/authentik-oci/certs', '/home/ubuntu/authentik-oci/custom-templates', '/home/ubuntu/authentik-oci/geoip', '/home/ubuntu/authentik-oci/configuration']},
    'sub2api': {'apps': ['sub2api'], 'database': 'sub2api-postgres', 'kind': 'postgres', 'paths': ['/home/ubuntu/sub2api-oci/runtime'], 'volumes': ['sub2api-oci_sub2api_data'], 'extra': ['sub2api-redis']},
    'openstock': {'apps': ['openstock-openstock-1', 'openstock-market-adapter-1'], 'database': 'openstock-mongodb', 'kind': 'mongo', 'paths': ['/home/ubuntu/openstock/docker-compose.yml', '/home/ubuntu/openstock/.env']},
    'marketing': {'apps': ['marketing-dashboard'], 'paths': ['/etc/marketing-dashboard', '/srv/marketing-dashboard/data', '/srv/marketing-dashboard/state']},
    'website': {'apps': ['kreeper-website'], 'paths': ['/home/ubuntu/kreeper-website/oci', '/home/ubuntu/website-secrets/resend-api-key'], 'volumes': ['oci_website_data']},
    'console': {'apps': [], 'inspect': ['kreeper-console'], 'paths': ['/etc/kreeper-console'], 'static_release': '/srv/kreeper-console/current'},
    'qingzhou': {'apps': [], 'service': 'qingzhou', 'sqlite': '/opt/qingzhou/qingzhou.db', 'paths': ['/opt/qingzhou/qingzhou', '/opt/qingzhou/.env', '/opt/qingzhou/qingzhou.env', '/opt/qingzhou/ssh-keys', '/etc/systemd/system/qingzhou.service', '/etc/systemd/system/qingzhou-sing-box.service', '/etc/systemd/system/cloudflared.service', '/etc/qingzhou/recovery.json', '/etc/qingzhou-sing-box', '/usr/local/lib/qingzhou/sing-box', '/etc/cloudflared']},
}


def run(args, **kw):
    return sp.run(args, check=True, stderr=sp.PIPE, **kw)


def capture(args):
    return run(args, stdout=sp.PIPE).stdout


def stream_sha(stream):
    h = hashlib.sha256()
    for b in iter(lambda: stream.read(1024 * 1024), b''):
        h.update(b)
    return h.hexdigest()


def sha(p):
    with p.open('rb') as f:
        return stream_sha(f)


def write_json(p, obj):
    p.write_text(json.dumps(obj, ensure_ascii=False, indent=2) + '\n')
    p.chmod(0o600)


def inventory(spec):
    names = spec['apps'] + spec.get('inspect', []) + spec.get('extra', []) + ([spec['database']] if spec.get('database') else [])
    return json.loads(capture(['docker', 'inspect', *names])) if names else []


def members(paths):
    entries = {}
    missing = []
    for base in paths:
        if not base.exists() and not base.is_symlink():
            missing.append(str(base))
            continue
        for p in [base, *sorted(base.rglob('*'))] if base.is_dir() else [base]:
            mode = p.lstat().st_mode
            if stat.S_ISLNK(mode) or not (stat.S_ISREG(mode) or stat.S_ISDIR(mode)):
                raise ValueError('Refuse symlink/special file: ' + str(p))
            entries[str(p)] = p
    return list(entries.values()), missing


def require(condition, message):
    if not condition:
        raise ValueError(str(message))


def console_config(inspection, roots):
    require(len(inspection) == 1, 'Expected the Console gateway container')
    config = None
    for mount in inspection[0]['Mounts']:
        source = Path(mount['Source'])
        dest = mount['Destination']
        if dest == '/etc/nginx/conf.d/default.conf':
            config = source
            break
        if dest == '/etc/nginx/conf.d':
            config = source / 'default.conf'
    require(config is not None and any(config.is_relative_to(root) for root in roots)
            and config.is_file() and config.resolve(strict=True) == config
            and config.stat().st_size > 0, 'Missing required Console gateway configuration from the running mount')
    return config


def console_release_sources(pointer):
    """Close over exact literal release dependencies without walking unrelated releases."""
    releases = pointer.parent / 'releases'
    require(releases.is_dir() and releases.resolve(strict=True) == releases, 'Invalid Console releases directory')
    require(pointer.is_symlink(), 'Console current must be a relative release pointer')
    current = os.readlink(pointer)
    require(re.fullmatch(r'releases/[a-z0-9][a-z0-9._-]{0,63}', current), 'Invalid Console current pointer')
    initial = pointer.parent / current
    require(initial.is_dir() and not initial.is_symlink(), 'Console current must point at a real release')
    todo, inspected, visited_assets = [initial], set(), set()
    aliases, expected = {}, {}
    while todo:
        release = todo.pop()
        if release in inspected:
            continue
        inspected.add(release)
        manifest_file = release / 'manifest.json'
        require(manifest_file.is_file() and not manifest_file.is_symlink(), f'Missing release manifest: {release}')
        manifest_bytes = manifest_file.read_bytes()
        manifest = json.loads(manifest_bytes)
        expected[str(manifest_file)] = (len(manifest_bytes), hashlib.sha256(manifest_bytes).hexdigest())
        require(manifest.get('schema') == 1 and manifest.get('releaseId') == release.name, f'Invalid release manifest: {release}')
        files = manifest['files']
        required = {'host/index.html', 'runtime-config.js', 'version.json'}
        prefix = f'/releases/{release.name}/'
        for remote in manifest['remotes'].values():
            for url in remote.values():
                require(url.startswith(prefix), f'Remote resource is not pinned to {release.name}')
                required.add(url[len(prefix):])
        require(required <= files.keys(), f'Missing required release assets: {release}')
        entries, missing = members([release])
        require(not missing and {p.relative_to(release).as_posix() for p in entries if p.is_file()}
                == files.keys() | {'manifest.json'}, f'Release file list mismatch: {release}')
        for relative, record in files.items():
            file = release / relative
            require(file.stat().st_size == record['size'] and sha(file) == record['sha256'], f'Release integrity mismatch: {file}')
            expected[str(file)] = (record['size'], record['sha256'])
            if file.suffix.lower() not in ('.html', '.js', '.mjs', '.css'):
                continue
            for match in PINNED_ASSET.finditer(file.read_bytes()):
                reference = match.group()
                if reference in visited_assets:
                    continue
                visited_assets.add(reference)
                release_id, asset = (part.decode() for part in match.groups())
                requested = releases / release_id
                require(RELEASE_ID.fullmatch(release_id), f'Invalid pinned release: {release_id}')
                provider = requested.resolve(strict=True)
                require(provider.parent == releases and provider.is_dir() and RELEASE_ID.fullmatch(provider.name),
                        f'Invalid pinned release provider: {requested}')
                pinned = requested / asset
                require(pinned.is_file() and pinned.resolve(strict=True) == provider / asset
                        and (provider / asset).is_relative_to(provider), f'Missing or invalid pinned asset: {pinned}')
                if requested != provider:
                    aliases[requested.name] = provider.name
                if provider not in inspected:
                    todo.append(provider)
    return sorted(inspected), {'current': current, 'releases': sorted(p.name for p in inspected), 'aliases': aliases}, expected


def verify(folder, doc=None):
    doc = doc if doc is not None else json.loads((folder / 'manifest.json').read_text())
    require(doc['complete'] is True, 'Incomplete recovery')
    for name, record in doc['files'].items():
        p = folder / name
        require(p.is_file() and not p.is_symlink() and p.stat().st_size == record['size'] and sha(p) == record['sha256'], name)
    console_inventory = None
    if doc['project'] == 'console':
        require('console-layout.json' in doc['files'] and 'file-inventory.private.json' in doc['files'], 'Missing Console recovery inventory')
        layout = json.loads((folder / 'console-layout.json').read_text())
        console_inventory = {entry['path'].lstrip('/'): entry for entry in json.loads((folder / 'file-inventory.private.json').read_text())}
        require(layout['gateway_config'].lstrip('/') in console_inventory and all(
            f"{layout['release_store'].lstrip('/')}/{release}/manifest.json" in console_inventory for release in layout['releases']
        ), 'Missing Console release manifest or gateway configuration in archive inventory')
    with tarfile.open(folder / 'files.tar.gz') as t:
        for m in t:
            require(m.isfile() or m.isdir(), m.name)
            require(not m.name.startswith('/') and '..' not in Path(m.name).parts, m.name)
            if console_inventory is not None and m.isfile():
                record = console_inventory.pop(m.name, None)
                require(record is not None and record['size'] == m.size, f'Archive inventory mismatch: {m.name}')
                with t.extractfile(m) as content:
                    require(stream_sha(content) == record['sha256'], f'Archive content mismatch: {m.name}')
    require(not console_inventory, 'Archive is missing files from the verified Console inventory')
    return doc


def backup(name, apply):
    spec = SPECS[name]
    before = inventory(spec)
    require(all(c['State']['Running'] for c in before), 'Expected running containers before backup')
    paths = [Path(p) for p in spec['paths']]
    console_layout = None
    for volume in spec.get('volumes', []):
        v = json.loads(capture(['docker', 'volume', 'inspect', volume]))[0]
        paths.append(Path(v['Mountpoint']))
    if spec.get('static_release'):
        pointer = Path(spec['static_release'])
        gateway = console_config(before, paths)
        release_paths, console_layout, console_expected = console_release_sources(pointer)
        console_expected[str(gateway)] = (gateway.stat().st_size, sha(gateway))
        console_layout.update(gateway_config=str(gateway), release_store=str(pointer.parent / 'releases'))
        paths.extend(release_paths)
    entries, missing = members(paths)
    if console_layout:
        require(not missing, f'Console recovery paths missing: {missing}')
    # 配置和运行材料由固定白名单选取，不递归项目根，不读取Docker socket。
    plan = {'project': name, 'stop_applications': spec['apps'], 'stop_service': spec.get('service'), 'database': spec.get('kind'), 'file_count': sum(p.is_file() for p in entries), 'optional_missing': missing, 'volume_names': spec.get('volumes', []), 'apply': apply}
    print(json.dumps(plan, ensure_ascii=False), flush=True)
    if not apply:
        return
    stamp = dt.datetime.now(dt.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    out = ROOT / name / stamp
    out.mkdir(mode=0o700, parents=True, exist_ok=False)
    write_json(out / 'containers.private.json', before)
    if console_layout:
        write_json(out / 'console-layout.json', console_layout)
    stopped = []
    service_stopped = False
    try:
        for container in spec['apps']:
            run(['docker', 'stop', '--time', '40', container], stdout=sp.DEVNULL)
            stopped.append(container)
        if spec.get('service'):
            run(['systemctl', 'stop', spec['service']])
            service_stopped = True
        if spec.get('kind') == 'postgres':
            db = spec['database']
            with (out / 'database.dump').open('wb') as f:
                run(['docker', 'exec', db, 'sh', '-c', 'pg_dump -U "$POSTGRES_USER" -d "$POSTGRES_DB" -Fc'], stdout=f)
            with (out / 'database.dump').open('rb') as f, (out / 'database-toc.txt').open('wb') as toc:
                run(['docker', 'exec', '-i', db, 'pg_restore', '-l'], stdin=f, stdout=toc)
        elif spec.get('kind') == 'mongo':
            # 旧Mongo初始化env不代表旋转后的密码；使用活动应用实际URI，秘密只经stdin传递。
            web = next(c for c in before if c['Name'] == '/openstock-openstock-1')
            env = dict(x.split('=', 1) for x in web['Config']['Env'])
            uri = env['MONGODB_URI']
            assert '\n' not in uri
            with (out / 'mongo.archive.gz').open('wb') as f:
                run(['docker', 'exec', '-i', spec['database'], 'sh', '-c', 'IFS= read -r mongo_uri; exec mongodump --uri "$mongo_uri" --archive --gzip'], input=(uri + '\n').encode(), stdout=f)
            assert (out / 'mongo.archive.gz').stat().st_size > 0
            with (out / 'mongo.archive.gz').open('rb') as f:
                run(['docker', 'exec', '-i', spec['database'], 'mongorestore', '--archive', '--gzip', '--dryRun'], stdin=f, stdout=sp.DEVNULL)
        if spec.get('sqlite'):
            source = sqlite3.connect('file:' + spec['sqlite'] + '?mode=ro', uri=True)
            target = sqlite3.connect(out / 'database.sqlite')
            source.backup(target)
            assert target.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
            target.close(); source.close()
        # 服务停止后重新列举，确保包含最后写入的文件；归档仅包含常规文件/目录。
        entries, missing = members(paths)
        if console_layout:
            require(not missing and Path(console_layout['gateway_config']) in entries, 'Missing Console recovery material before archive')
        file_inventory = []
        with tarfile.open(out / 'files.tar.gz', 'w:gz') as t:
            for p in entries:
                t.add(p, arcname=str(p).lstrip('/'), recursive=False)
                if p.is_file():
                    file_inventory.append({'path': str(p), 'mode': oct(p.stat().st_mode & 0o777), 'size': p.stat().st_size, 'sha256': sha(p)})
        if console_layout:
            archived = {record['path']: (record['size'], record['sha256']) for record in file_inventory}
            release_store = Path(console_layout['release_store'])
            require({p for p in archived if Path(p).is_relative_to(release_store)}
                    == {p for p in console_expected if Path(p).is_relative_to(release_store)}
                    and all(archived.get(p) == value for p, value in console_expected.items()),
                    'Console release files or gateway configuration changed while creating the archive')
        write_json(out / 'file-inventory.private.json', file_inventory)
    finally:
        for container in stopped:
            run(['docker', 'start', container], stdout=sp.DEVNULL)
        if service_stopped:
            run(['systemctl', 'start', spec['service']])
    deadline = time.monotonic() + 180
    while True:
        after = inventory(spec)
        if all(c['State']['Running'] and c['State'].get('Health', {}).get('Status', 'healthy') == 'healthy' for c in after):
            break
        if time.monotonic() >= deadline:
            raise RuntimeError('Backup complete but application health did not recover: ' + name)
        time.sleep(2)
    for old in before:
        current = next(c for c in after if c['Name'] == old['Name'])
        require(current['Id'] == old['Id'] and current['Image'] == old['Image'], 'Container identity changed during backup')
        require(sorted(current['Mounts'], key=lambda m:m['Destination']) == sorted(old['Mounts'], key=lambda m:m['Destination']),
                'Container mounts changed during backup')
    if spec.get('service'):
        run(['systemctl', 'is-active', '--quiet', spec['service']])
    images = {c['Name']: {'image': c['Image'], 'reference': c['Config']['Image']} for c in before}
    write_json(out / 'images.json', images)
    (out / 'RESTORE.md').write_text('# '+name+'恢复点\n\n先核对manifest/镜像身份和归档清单，在隔离环境演练。files.tar.gz保存原绝对路径去掉前导/后的私有文件，不能直接全盘解压覆盖运行态。数据库恢复须单独授权并停写，不能在常规镜像回退时自动覆盖当前业务数据。PostgreSQL用pg_restore；Mongo用mongorestore；SQLite在应用停止后替换并保留原库/WAL。containers.private.json仅供核对env/挂载/服务定义。运行镜像由images.json标识，已安装镜像受保留策略保护，异机镜像导出与哈希另存。不得down -v。\n')
    if console_layout:
        with (out / 'RESTORE.md').open('a') as instructions:
            instructions.write('\nConsole：先在隔离部署根还原并校验 releases 中的全部归档文件；按 console-layout.json 恢复 releases 内的相对兼容别名，再恢复相对 current 指针。此恢复点不承诺包含无依赖的历史回滚版本。确认 gateway_config、镜像及实际 HTTP/资源后再评估正式切换。\n')
    manifest = {'schema': 1, 'project': name, 'timestamp': stamp, 'complete': True, 'kind': 'current-consistent-baseline', 'database_validation': 'pg_restore TOC' if spec.get('kind') == 'postgres' else 'mongorestore dryRun' if spec.get('kind') == 'mongo' else 'SQLite integrity_check' if spec.get('sqlite') else 'no database in this project', 'consistency': 'application writers stopped during data and configuration snapshot', 'optional_missing': missing, 'restore_drill': 'not performed; never restore over live data for verification', 'files': {p.name: {'size': p.stat().st_size, 'sha256': sha(p)} for p in out.iterdir() if p.is_file()}}
    if console_layout:
        manifest['consistency'] = 'Console deployment lock; release and gateway bytes verified against the archived inventory'
    for p in out.iterdir():
        p.chmod(0o600)
    verify(out, manifest)
    write_json(out / 'manifest.json', manifest)
    print(json.dumps({'project': name, 'verified_backup': str(out), 'bytes': sum(p.stat().st_size for p in out.iterdir()), 'services_healthy': True}), flush=True)


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('project', choices=sorted(SPECS))
    parser.add_argument('--apply', action='store_true', help='短暂停应用写入并生成备份；默认只读计划')
    args = parser.parse_args()
    os.umask(0o077)
    if args.apply:
        if os.geteuid() != 0:
            parser.error('--apply needs root on the authorized OCI host')
        with open('/run/lock/kreeper-oci-recovery.lock', 'w') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            if args.project == 'console':
                # Same cross-process lock as Console install/activate/rollback/retention.
                console_lock = Path('/srv/kreeper-console/.console-deploy.lock')
                console_lock.mkdir(mode=0o700)
                try:
                    backup(args.project, True)
                finally:
                    console_lock.rmdir()
            else:
                backup(args.project, True)
    else:
        backup(args.project, False)
