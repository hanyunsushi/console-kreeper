#!/usr/bin/env python3
"""OCI项目一致性备份。默认只读计划；--apply才短暂停写，绝不恢复数据库。"""
import argparse
import datetime as dt
import fcntl
import hashlib
import json
import os
from pathlib import Path
import sqlite3
import stat
import subprocess as sp
import tarfile
import time

ROOT = Path('/home/ubuntu/oci-recovery')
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


def sha(p):
    h = hashlib.sha256()
    with p.open('rb') as f:
        for b in iter(lambda: f.read(1024 * 1024), b''):
            h.update(b)
    return h.hexdigest()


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


def verify(folder):
    doc = json.loads((folder / 'manifest.json').read_text())
    assert doc['complete'] is True
    for name, record in doc['files'].items():
        p = folder / name
        assert p.is_file() and not p.is_symlink() and p.stat().st_size == record['size'] and sha(p) == record['sha256'], name
    with tarfile.open(folder / 'files.tar.gz') as t:
        for m in t:
            assert m.isfile() or m.isdir(), m.name
            assert not m.name.startswith('/') and '..' not in Path(m.name).parts, m.name
    return doc


def backup(name, apply):
    spec = SPECS[name]
    before = inventory(spec)
    assert all(c['State']['Running'] for c in before)
    paths = [Path(p) for p in spec['paths']]
    for volume in spec.get('volumes', []):
        v = json.loads(capture(['docker', 'volume', 'inspect', volume]))[0]
        paths.append(Path(v['Mountpoint']))
    if spec.get('static_release'):
        release = Path(spec['static_release']).resolve(strict=True)
        assert release.parent == Path('/srv/kreeper-console/releases')
        paths.append(release)
    entries, missing = members(paths)
    # 配置和运行材料由固定白名单选取，不递归项目根，不读取Docker socket。
    plan = {'project': name, 'stop_applications': spec['apps'], 'stop_service': spec.get('service'), 'database': spec.get('kind'), 'file_count': sum(p.is_file() for p in entries), 'optional_missing': missing, 'volume_names': spec.get('volumes', []), 'apply': apply}
    print(json.dumps(plan, ensure_ascii=False), flush=True)
    if not apply:
        return
    stamp = dt.datetime.now(dt.timezone.utc).strftime('%Y%m%dT%H%M%SZ')
    out = ROOT / name / stamp
    out.mkdir(mode=0o700, parents=True, exist_ok=False)
    write_json(out / 'containers.private.json', before)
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
        file_inventory = []
        with tarfile.open(out / 'files.tar.gz', 'w:gz') as t:
            for p in entries:
                t.add(p, arcname=str(p).lstrip('/'), recursive=False)
                if p.is_file():
                    file_inventory.append({'path': str(p), 'mode': oct(p.stat().st_mode & 0o777), 'size': p.stat().st_size, 'sha256': sha(p)})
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
        assert current['Id'] == old['Id'] and current['Image'] == old['Image']
        assert sorted(current['Mounts'], key=lambda m:m['Destination']) == sorted(old['Mounts'], key=lambda m:m['Destination'])
    if spec.get('service'):
        run(['systemctl', 'is-active', '--quiet', spec['service']])
    images = {c['Name']: {'image': c['Image'], 'reference': c['Config']['Image']} for c in before}
    write_json(out / 'images.json', images)
    (out / 'RESTORE.md').write_text('# '+name+'恢复点\n\n先核对manifest/镜像身份和归档清单，在隔离环境演练。files.tar.gz保存原绝对路径去掉前导/后的私有文件，不能直接全盘解压覆盖运行态。数据库恢复须单独授权并停写，不能在常规镜像回退时自动覆盖当前业务数据。PostgreSQL用pg_restore；Mongo用mongorestore；SQLite在应用停止后替换并保留原库/WAL。containers.private.json仅供核对env/挂载/服务定义。运行镜像由images.json标识，已安装镜像受保留策略保护，异机镜像导出与哈希另存。不得down -v。\n')
    manifest = {'schema': 1, 'project': name, 'timestamp': stamp, 'complete': True, 'kind': 'current-consistent-baseline', 'database_validation': 'pg_restore TOC' if spec.get('kind') == 'postgres' else 'mongorestore dryRun' if spec.get('kind') == 'mongo' else 'SQLite integrity_check' if spec.get('sqlite') else 'no database in this project', 'consistency': 'application writers stopped during data and configuration snapshot', 'optional_missing': missing, 'restore_drill': 'not performed; never restore over live data for verification', 'files': {p.name: {'size': p.stat().st_size, 'sha256': sha(p)} for p in out.iterdir() if p.is_file()}}
    for p in out.iterdir():
        p.chmod(0o600)
    write_json(out / 'manifest.json', manifest)
    verify(out)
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
            backup(args.project, True)
    else:
        backup(args.project, False)
