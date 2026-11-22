import hashlib
import importlib.util
import json
from pathlib import Path
import tarfile
import tempfile
import unittest
from unittest.mock import patch


spec = importlib.util.spec_from_file_location('recovery', Path(__file__).parents[1] / 'scripts/oci-recovery.py')
recovery = importlib.util.module_from_spec(spec)
spec.loader.exec_module(recovery)


class ConsoleRecoveryTests(unittest.TestCase):
    def setUp(self):
        directory = tempfile.TemporaryDirectory()
        self.addCleanup(directory.cleanup)
        root = Path(directory.name).resolve()
        self.store = root / 'deploy/releases'
        self.store.mkdir(parents=True)
        self.pointer = self.store.parent / 'current'
        self.pointer.symlink_to('releases/live')
        self.config = root / 'config/console.conf'
        self.config.parent.mkdir()
        self.config.write_text('server {}')
        self.backups = root / 'backups'
        self.release('live', 'import "/releases/compat/host/main.js"')
        self.release('provider', 'import "/releases/earlier/host/main.js"')
        self.release('earlier')
        self.release('unneeded')
        (self.store / 'compat').symlink_to('provider')
        inspection = [{'Id': 'fixture', 'Image': 'test-image', 'Name': '/test',
                       'State': {'Running': True}, 'Config': {'Image': 'test-image:tag'},
                       'Mounts': [{'Source': str(self.config), 'Destination': '/etc/nginx/conf.d/default.conf'}]}]
        parameters = {'console': {'apps': [], 'paths': [str(self.config.parent)], 'static_release': str(self.pointer)}}
        for context in (patch.object(recovery, 'ROOT', self.backups),
                        patch.object(recovery, 'SPECS', parameters),
                        patch.object(recovery, 'inventory', return_value=inspection),
                        patch.object(recovery, 'run', side_effect=AssertionError('No external commands in this test'))):
            context.start()
            self.addCleanup(context.stop)

    def release(self, name, main='export {}'):
        root = self.store / name
        data = {'host/index.html': f'<script type="module" src="/releases/{name}/host/main.js"></script>',
                'host/main.js': main, 'runtime-config.js': 'window.fixture=true', 'version.json': '{}'}
        files = {}
        for path, content in data.items():
            file = root / path
            file.parent.mkdir(parents=True, exist_ok=True)
            binary = content.encode()
            file.write_bytes(binary)
            files[path] = {'size': len(binary), 'sha256': hashlib.sha256(binary).hexdigest()}
        (root / 'manifest.json').write_text(json.dumps({'schema': 1, 'releaseId': name, 'files': files, 'remotes': {}}))

    def test_backup_is_verified_with_transitive_release_dependencies_and_aliases(self):
        recovery.backup('console', True)
        folder, = (self.backups / 'console').iterdir()
        self.assertTrue(recovery.verify(folder)['complete'])
        layout = json.loads((folder / 'console-layout.json').read_text())
        self.assertEqual(layout['current'], 'releases/live')
        self.assertEqual(layout['releases'], ['earlier', 'live', 'provider'])
        self.assertEqual(layout['aliases'], {'compat': 'provider'})
        self.assertEqual(layout['gateway_config'], str(self.config))
        staging = self.backups / 'restore-fixture'
        with tarfile.open(folder / 'files.tar.gz') as archive:
            files = set(archive.getnames())
            self.assertIn(str(self.config).lstrip('/'), files)
            self.assertIn(str(self.store / 'earlier/host/main.js').lstrip('/'), files)
            self.assertNotIn(str(self.store / 'unneeded/host/main.js').lstrip('/'), files)
            archive.extractall(staging, filter='data')
        store = staging / layout['release_store'].lstrip('/')
        for alias, provider in layout['aliases'].items():
            (store / alias).symlink_to(provider)
        (store.parent / 'current').symlink_to(layout['current'])
        releases, restored, _ = recovery.console_release_sources(store.parent / 'current')
        self.assertEqual(restored['aliases'], layout['aliases'])
        self.assertEqual([release.name for release in releases], layout['releases'])

    def test_missing_config_or_invalid_provider_prevents_complete_snapshot(self):
        self.config.unlink()
        with self.assertRaisesRegex(ValueError, 'Missing required Console gateway'):
            recovery.backup('console', True)
        self.config.write_text('server {}')
        (self.store / 'earlier/host/main.js').write_text('invalid')
        with self.assertRaisesRegex(ValueError, 'Release integrity mismatch'):
            recovery.backup('console', True)
        self.assertEqual(list(self.backups.rglob('manifest.json')), [])

    def test_snapshot_does_not_accept_archive_drift(self):
        original_members = recovery.members
        def mutate_after_release_verification(paths):
            if self.config.parent in paths:
                self.config.write_text('server { changed; }')
            return original_members(paths)
        with patch.object(recovery, 'members', side_effect=mutate_after_release_verification):
            with self.assertRaisesRegex(ValueError, 'changed while creating the archive'):
                recovery.backup('console', True)
        self.assertEqual(list(self.backups.rglob('manifest.json')), [])


if __name__ == '__main__':
    unittest.main()
