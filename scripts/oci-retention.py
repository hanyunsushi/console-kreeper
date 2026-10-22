#!/usr/bin/env python3
"""审核明确的OCI清理清单；默认只读，--seal绑定现状，--apply才执行。"""
import argparse
import fcntl
import hashlib
import json
import os
from pathlib import Path
import re
import shutil
import subprocess as sp
import urllib.request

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


def runtime():
    names = capture(['docker', 'ps', '-aq']).split()
    containers = json.loads(capture(['docker', 'inspect', *names]))
    assert all(c['State']['Running'] and c['State'].get('Health', {}).get('Status', 'healthy') == 'healthy' for c in containers)
    return {
        'containers': {c['Name']: {k: c[k] for k in ('Id', 'Image')} | {'Mounts': sorted(c['Mounts'], key=lambda m: m['Destination']), 'started': c['State']['StartedAt']} for c in containers},
        'services': {name: capture(['systemctl', 'show', name, '-p', 'MainPID', '-p', 'ActiveState']).strip() for name in ('qingzhou', 'qingzhou-sing-box', 'cloudflared')},
        'console': str(Path('/srv/kreeper-console/current').resolve(strict=True)),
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
            assert response.status == 200, item['url']
    # 此处只检查连通，不导出或恢复生产数据库。
    for name in ('authentik-oci-postgresql-1', 'sub2api-postgres'):
        sp.run(['docker', 'exec', name, 'sh', '-c', 'pg_isready -U "$POSTGRES_USER" -d "$POSTGRES_DB"'], check=True, stdout=sp.DEVNULL)
    sp.run(['docker', 'exec', 'openstock-mongodb', 'mongosh', '--quiet', '--eval', 'if(db.adminCommand({ping:1}).ok!==1)quit(1)'], check=True, stdout=sp.DEVNULL)


def check(plan):
    current = runtime()
    protected = [Path(p) for p in plan['protected_paths']]
    protected.append(Path(current['console']))
    for container in current['containers'].values():
        # Nginx挂载整个静态发布仓；只允许清理其releases子目录，活动/保留版本另行保护。
        protected.extend(Path(m['Source']) for m in container['Mounts'] if m['Source'] != '/srv/kreeper-console')
    for name in plan['recovery_baselines']:
        folder = Path(name)
        document = json.loads((folder / 'manifest.json').read_text())
        assert document['complete'] is True
        for filename, record in document['files'].items():
            p = folder / filename
            assert p.is_file() and not p.is_symlink() and p.stat().st_size == record['size']
            assert hashlib.sha256(p.read_bytes()).hexdigest() == record['sha256']
        protected.append(folder)
    for raw in plan['remove_paths']:
        p = Path(raw)
        assert p.is_absolute() and '..' not in p.parts and str(p) == raw
        stage = p.parent == Path('/home/ubuntu') and re.fullmatch(r'(?:authentik|console|marketing|qingzhou)-closeout-[a-zA-Z0-9._-]+|console-20261022-closeout-a\.tar\.gz(?:\.sha256)?|oci-recovery-candidate\.py', p.name)
        assert stage or p in STRAY_FILES or any(p.is_relative_to(root) and p != root for root in ROOTS), raw
        assert p.exists() or p.is_symlink(), raw
        assert not p.parent.is_symlink() and p.parent.resolve() == p.parent, raw
        assert all(p != keep and not keep.is_relative_to(p) and not p.is_relative_to(keep) for keep in protected), raw
    references = capture(['docker', 'inspect', *capture(['docker', 'ps', '-aq']).split(), '--format', '{{.Config.Image}}']).splitlines()
    for ref in plan['remove_images']:
        assert ':' in ref and ref not in references and ref not in plan['protected_images'], ref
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
    plan = json.loads(args.plan.read_text())
    current = check(plan)
    paths = {p: signature(Path(p)) for p in plan['remove_paths']}
    images = {ref: json.loads(capture(['docker', 'image', 'inspect', ref]))[0]['Id'] for ref in plan['remove_images']}
    state = {'runtime': current, 'paths': paths, 'images': images}
    if args.seal:
        plan['sealed'] = state
        args.plan.write_text(json.dumps(plan, ensure_ascii=False, indent=2) + '\n')
        args.plan.chmod(0o600)
    elif args.apply:
        assert os.geteuid() == 0 and plan['sealed'] == state, 'Plan is stale; review and seal again'
        with open('/run/lock/kreeper-oci-retention.lock', 'w') as lock:
            fcntl.flock(lock, fcntl.LOCK_EX | fcntl.LOCK_NB)
            for ref in plan['remove_images']:
                sp.run(['docker', 'image', 'rm', ref], check=True, stdout=sp.DEVNULL)
            for raw in plan['remove_paths']:
                p = Path(raw)
                if p.is_symlink() or p.is_file(): p.unlink()
                else: shutil.rmtree(p)
            if plan.get('prune_build_cache'):
                sp.run(['docker', 'builder', 'prune', '-af'], check=True, stdout=sp.DEVNULL)
            assert runtime() == current, 'Runtime identity changed during cleanup'
            check_routes(plan)
        receipt = {'applied': True, 'removed_paths': plan['remove_paths'], 'removed_images': images, 'runtime_unchanged': True, 'recovery_baselines_verified': len(plan['recovery_baselines']), 'disk': capture(['df', '-h', '/'])}
        args.plan.with_suffix('.receipt.json').write_text(json.dumps(receipt, ensure_ascii=False, indent=2) + '\n')
    print(json.dumps({'apply': args.apply, 'sealed': args.seal, 'paths': len(paths), 'image_tags': len(images), 'runtime_healthy': True}, ensure_ascii=False))


if __name__ == '__main__':
    main()
