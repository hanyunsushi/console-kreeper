import hashlib
import importlib.util
import json
from pathlib import Path
import tempfile
from types import SimpleNamespace
import unittest
from unittest.mock import patch


spec = importlib.util.spec_from_file_location('retention', Path(__file__).parents[1] / 'scripts/oci-retention.py')
retention = importlib.util.module_from_spec(spec)
spec.loader.exec_module(retention)


class ConsoleRetentionTests(unittest.TestCase):
    def setUp(self):
        self.directory = tempfile.TemporaryDirectory()
        self.addCleanup(self.directory.cleanup)
        self.root = Path(self.directory.name).resolve()
        self.releases = self.root / 'releases'
        self.releases.mkdir()

    def release(self, name, data=b'export {}'):
        release = self.releases / name
        (release / 'host').mkdir(parents=True)
        (release / 'host/main.js').write_bytes(data)
        (release / 'manifest.json').write_text(json.dumps({
            'releaseId': name, 'files': {'host/main.js': {'size': len(data), 'sha256': hashlib.sha256(data).hexdigest()}},
        }))
        return release

    def test_current_previous_and_shared_lock(self):
        current = self.release('current-build')
        previous = self.release('previous-build')
        (self.root / 'current').symlink_to('releases/current-build')
        (self.root / 'previous').symlink_to('releases/previous-build')
        self.assertEqual(retention.console_pointer(self.root, 'current'), str(current))
        self.assertEqual(retention.console_pointer(self.root, 'previous', optional=True), str(previous))
        with retention.console_deployment_lock(self.root):
            with self.assertRaises(FileExistsError):
                with retention.console_deployment_lock(self.root):
                    self.fail('nested acquisition succeeded')
        self.assertFalse((self.root / '.console-deploy.lock').exists())

    def test_a_retained_release_protects_a_pinned_alias_and_its_provider(self):
        provider = self.release('provider')
        self.release('live', b'export const dep = "/releases/alias/host/main.js"')
        alias = self.releases / 'alias'
        alias.symlink_to('provider')
        old = self.release('retired')
        retention.protect_console_dependencies(self.root, [old])
        with self.assertRaisesRegex(ValueError, 'still references'):
            retention.protect_console_dependencies(self.root, [alias])
        with self.assertRaisesRegex(ValueError, 'protected set'):
            retention.protect_console_dependencies(self.root, [provider])
        with self.assertRaisesRegex(ValueError, 'Only whole'):
            retention.protect_console_dependencies(self.root, [old / 'host/main.js'])

    def test_a_sealed_plan_cannot_add_cache_cleanup_or_change_protections(self):
        plan_path = self.root / 'plan.json'
        plan = {'remove_paths': [], 'remove_images': [], 'prune_build_cache': False,
                'recovery_baselines': ['test-baseline']}
        plan_path.write_text(json.dumps(plan))
        with patch.object(retention, 'check', return_value={'console': 'fixture'}):
            retention.evaluate(SimpleNamespace(plan=plan_path, apply=False, seal=True))
        sealed = json.loads(plan_path.read_text())
        self.assertEqual(sealed['sealed']['plan_sha256'], retention.plan_sha256(sealed))
        for invalid in ({**sealed, 'prune_build_cache': True}, {**sealed, 'recovery_baselines': []},
                        {**sealed, 'sealed': {'runtime': {'console': 'fixture'}}}):
            plan_path.write_text(json.dumps(invalid))
            with patch.object(retention, 'check') as check, patch.object(retention.sp, 'run') as run:
                with self.assertRaisesRegex(ValueError, 'review and seal again'):
                    retention.evaluate(SimpleNamespace(plan=plan_path, apply=True, seal=False))
                check.assert_not_called()
                run.assert_not_called()


if __name__ == '__main__':
    unittest.main()
