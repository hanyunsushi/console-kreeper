#!/usr/bin/env python3
"""审核明确的OCI清理清单；默认只读，--seal绑定现状，--apply才执行。"""
import argparse
from contextlib import contextmanager
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess as sp
import urllib.request

CONSOLE_ROOT = Path('/srv/kreeper-console')
RELEASE_ID = re.compile(r'[a-z0-9][a-z0-9._-]{0,63}')
PINNED_ASSET = re.compile(
    rb'/releases/([a-z0-9][a-z0-9._-]{0,63})/((?:host|apps)/[a-z0-9_@.+/-]+\.(?:m?js|css|woff2?|ttf|otf|svg|png|webp|jpe?g|gif|ico|json|html|wasm))(?=[^a-z0-9_./-]|$)',
    re.I,
)
ROOTS = tuple(Path(p) for p in (
    '/home/ubuntu/authentik-oci/releases', '/home/ubuntu/authentik-oci/backups',
    '/home/ubuntu/sub2api-oci', '/home/ubuntu/openstock-backups',
    '/home/ubuntu/website-backups', '/home/ubuntu/oci-recovery',
    '/home/ubuntu/kreeper-website/patch-backups', '/opt/qingzhou/backups',
    '/srv/kreeper-console/releases',
))
STRAY_FILES = {Path('/home/ubuntu') / name for name in ('qingzhou.db', 'qingzhou.db-wal', 'qingzhou.db-shm')}


def capture(args):
    return sp.check_output(args, text=True)


def require(condition, message):
    if not condition:
        raise ValueError(str(message))


def plan_sha256(plan):
    # Bind action switches, protected sets and verification inputs, not the seal itself.
    payload = {key: value for key, value in plan.items() if key != 'sealed'}
    return hashlib.sha256(json.dumps(payload, sort_keys=True, separators=(',', ':'), allow_nan=False).encode()).hexdigest()


def console_pointer(root, name, optional=False):
    p = root / name
    if optional and not p.exists() and not p.is_symlink():
        return None
    require(p.is_symlink(), f'Expected a Console {name} symlink')
    target = Path(os.readlink(p))
    require(len(target.parts) == 2 and target.parts[0] == 'releases' and RELEASE_ID.fullmatch(target.name), f'Invalid Console {name} pointer')
    directory = root / target
    require(directory.is_dir() and not directory.is_symlink(), f'Console {name} must point to a real release')
    return str(directory)


@contextmanager
def console_deployment_lock(root):
    lock = root / '.console-deploy.lock'
    lock.mkdir(mode=0o700)
    try:
        yield
    finally:
        lock.rmdir()


def protect_console_dependencies(root, removals):
    releases = root / 'releases'
    targets = {p for p in removals if p.is_relative_to(releases)}
    if not targets:
        return
    require(releases.is_dir() and not releases.is_symlink(), 'Invalid Console release store')
    for p in targets:
        require(p.parent == releases and RELEASE_ID.fullmatch(p.name), f'Only whole Console releases or aliases may be removed: {p}')
    protected = set()
    for kept in sorted(releases.iterdir()):
        if kept in targets or not RELEASE_ID.fullmatch(kept.name):
            continue
        if kept.is_symlink():
            protected.add(kept.resolve(strict=True))
            continue
        manifest = json.loads((kept / 'manifest.json').read_text())
        require(manifest.get('releaseId') == kept.name, f'Invalid retained release: {kept}')
        for name, record in manifest['files'].items():
            file = kept / name
            if file.suffix.lower() not in ('.html', '.js', '.mjs', '.css'):
                continue
            require(file.resolve(strict=True) == file and file.is_relative_to(kept), f'Invalid retained asset: {file}')
            data = file.read_bytes()
            require(len(data) == record['size'] and hashlib.sha256(data).hexdigest() == record['sha256'], f'Retained asset failed verification: {file}')
            for match in PINNED_ASSET.finditer(data):
                dependency = releases / match[1].decode()
                if dependency != kept:
                    require(dependency not in targets, f'Release {kept.name} still references {dependency.name}')
                    resolved = dependency.resolve(strict=True)
                    require(resolved.parent == releases and resolved not in targets, f'Retained dependency points outside the protected set: {dependency}')
                    asset = dependency / match[2].decode()
                    require(asset.is_file() and asset.resolve(strict=True).is_relative_to(resolved), f'Missing retained dependency: {asset}')
                    protected.add(resolved)
    require(not (protected & targets), 'A retained Console alias or asset points to a removal candidate')


def runtime():
    names = capture(['docker', 'ps', '-aq']).split()
    containers = json.loads(capture(['docker', 'inspect', *names]))
    require(all(c['State']['Running'] and c['State'].get('Health', {}).get('Status', 'healthy') == 'healthy' for c in containers), 'Container state is not healthy')
    return {
        'containers': {c['Name']: {k: c[k] for k in ('Id', 'Image')} | {'Mounts': sorted(c['Mounts'], key=lambda m: m['Destination']), 'started': c['State']['StartedAt']} for c in containers},
        'services': {name: capture(['systemctl', 'show', name, '-p', 'MainPID', '-p', 'ActiveState']).strip() for name in ('qingzhou', 'qingzhou-sing-box', 'cloudflared')},
        'console': console_pointer(CONSOLE_ROOT, 'current'),
        'console_previous': console_pointer(CONSOLE_ROOT, 'previous', optional=True),
    }


def signature(path):
    # 删除前核对完整树的路径和元数据，防止计划生成后目录被复用或写入。
    rows = []
    for p in [path, *sorted(path.rglob('*'))] if path.is_dir() and not path.is_symlink() else [path]:
        st = p.lstat()
        rows.append([str(p), st.st_dev, st.st_ino, st.st_mode, st.st_size, st.st_mtime_ns, os.readlink(p) if p.is_symlink() else ''])
    return hashlib.sha256(json.dumps(rows).encode()).hexdigest()


def check_routes(plan):
    for item in plan['routes']:
        request = urllib.request.Request(item['url'], headers={'Host': item['host'], 'X-Forwarded-Proto': 'https'})
        with urllib.request.urlopen(request, timeout=30) as response:
            require(response.status == 200, item['url'])
    # 此处只检查连通，不导出或恢复生产数据库。
    for name in ('authentik-oci-postgresql-1', 'sub2api-postgres'):
        sp.run(['docker', 'exec', name, 'sh', '-c', 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'], check=True, stdout=sp.DEVNULL)
    sp.run(['docker', 'exec', 'openstock-mongodb', 'mongosh', '--quiet', '--eval', 'if(db.adminCommand({ping:1}).ok!==1)quit(1)'], check=True, stdout=sp.DEVNULL)


def check(plan):
    current = runtime()
    protected = [Path(p) for p in plan['protected_paths']]
    protected.append(Path(current['console']))
    if current['console_previous']:
        protected.append(Path(current['console_previous']))
    for container in current['containers'].values():
        # Nginx挂载整个静态发布仓；只允许清理其releases子目录，活动/保留版本另行保护。
        protected.extend(Path(m['Source']) for m in container['Mounts'] if m['Source'] != '/srv/kreeper-console')
    for name in plan['recovery_baselines']:
        folder = Path(name)
        document = json.loads((folder / 'manifest.json').read_text())
        require(document['complete'] is True, f'Incomplete recovery baseline: {folder}')
        for filename, record in document['files'].items():
            p = folder / filename
            require(p.is_file() and not p.is_symlink() and p.stat().st_size == record['size'], f'Invalid recovery file: {p}')
            digest = hashlib.sha256()
            with p.open('rb') as f:
                for block in iter(lambda: f.read(1024 * 1024), b''):
                    digest.update(block)
            require(digest.hexdigest() == record['sha256'], f'Invalid recovery digest: {p}')
        protected.append(folder)
    for raw in plan['remove_paths']:
        p = Path(raw)
        require(p.is_absolute() and '..' not in p.parts and str(p) == raw, raw)
        stage = p.parent == Path('/home/ubuntu') and re.fullmatch(r'(?:authentik|console|marketing|qingzhou)-closeout-[a-zA-Z0-9._-]+|console-20261022-closeout-a\.tar\.gz(?:\.sha256)?|oci-recovery-candidate\.py', p.name)
        require(stage or p in STRAY_FILES or any(p.is_relative_to(root) and p != root for root in ROOTS), raw)
        require(p.exists() or p.is_symlink(), raw)
        require(not p.parent.is_symlink() and p.parent.resolve() == p.parent, raw)
        require(all(p != keep and not keep.is_relative_to(p) and not p.is_relative_to(keep) for keep in protected), f'Protected path: {raw}')
    protect_console_dependencies(CONSOLE_ROOT, [Path(p) for p in plan['remove_paths']])
    references = capture(['docker', 'inspect', *capture(['docker', 'ps', '-aq']).split(), '--format', '{{.Config.Image}}']).splitlines()
    for ref in plan['remove_images']:
        require(':' in ref and ref not in references and ref not in plan['protected_images'], ref)
    for ref in plan['protected_images']:
        sp.run(['docker', 'image', 'inspect', ref], check=True, stdout=sp.DEVNULL)
    check_routes(plan)
    return current


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('plan', type=Path)
    group = parser.add_mutually_exclusive_group()
    group.add_argument('--seal', action='store_true', help='只读核对后将运行身份/候选签名写入计划')
    group.add_argument('--apply', action='store_true')
    args = parser.parse_args()
    os.umask(0o077)
    if args.seal or args.apply:
        require(os.geteuid() == 0, 'Seal/apply must run as the authorized OCI operator (root)')
        with open('/run/lock/kreeper-oci-retention.lock', 'w') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            with console_deployment_lock(CONSOLE_ROOT):
                evaluate(args)
    else:
        evaluate(args)


def evaluate(args):
    plan = json.loads(args.plan.read_text())
    require(isinstance(plan.get('prune_build_cache', False), bool), 'prune_build_cache must be a boolean')
    approved_plan = plan_sha256(plan)
    if args.apply:
        require(isinstance(plan.get('sealed'), dict) and plan['sealed'].get('plan_sha256') == approved_plan,
                'Plan changed after sealing or uses an old seal; review and seal again')
    current = check(plan)
    paths = {p: signature(Path(p)) for p in plan['remove_paths']}
    images = {ref: json.loads(capture(['docker', 'image', 'inspect', ref]))[0]['Id'] for ref in plan['remove_images']}
    state = {'plan_sha256': approved_plan, 'runtime': current, 'paths': paths, 'images': images}
    if args.seal:
        plan['sealed'] = state
        args.plan.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + '\n')
        args.plan.chmod(0o600)
    elif args.apply:
        require(plan.get('sealed') == state, 'Plan is stale; review and seal again')
        for ref in plan['remove_images']:
            sp.run(['docker', 'image', 'rm', ref], check=True, stdout=sp.DEVNULL)
        for raw in plan['remove_paths']:
            p = Path(raw)
            if p.is_symlink() or p.is_file(): p.unlink()
            else: shutil.rmtree(p)
        if plan.get('prune_build_cache'):
            sp.run(['docker', 'builder', 'prune', '-af'], check=True, stdout=sp.DEVNULL)
        require(runtime() == current, 'Runtime identity changed during cleanup')
        check_routes(plan)
        receipt = {'applied': True, 'plan_sha256': approved_plan, 'removed_paths': plan['remove_paths'], 'removed_images': images, 'pruned_build_cache': plan.get('prune_build_cache', False), 'runtime_unchanged': True, 'recovery_baselines_verified': len(plan['recovery_baselines']), 'disk': capture(['df', '-h', '/'])}
        args.plan.with_suffix('.receipt.json').write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'apply': args.apply, 'sealed': args.seal, 'paths': len(paths), 'image_tags': len(images), 'runtime_healthy': True}, ensure_ascii=False))


if __name__ == '__main__':
    main()
