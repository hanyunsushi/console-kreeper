import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveRemoteConfig } from '../src/apps/remote-config.ts'

test('development remote URLs remain configurable without a release bootstrap', () => {
  assert.equal(resolveRemoteConfig('kreeproxy', {}, {}).entry, '/apps/kreeproxy/microfrontend/kreeproxy-microfrontend.js')
  assert.equal(resolveRemoteConfig('kreepai', {}, { VITE_KREEPAI_REMOTE_ENTRY: '/custom/entry.js' }).entry, '/custom/entry.js')
})
test('a release cannot mix another version, fallback entry, external URL or mismatched CSS', () => {
  const config = { entry: '/releases/a/apps/kreepai/microfrontend/kreepai-microfrontend.js', stylesheet: '/releases/a/apps/kreepai/microfrontend/style.css' }
  assert.deepEqual(resolveRemoteConfig('kreepai', config, { VITE_CONSOLE_RELEASE_ID: 'a' }, 'a'), config)
  for (const [overrides, loaded] of [[config, 'b'], [{}, 'a'], [{ ...config, stylesheet: '/releases/b/apps/kreepai/microfrontend/style.css' }, 'a'], [{ ...config, entry: 'https://other.test/app.js' }, 'a']]) {
    assert.throws(() => resolveRemoteConfig('kreepai', overrides, { VITE_CONSOLE_RELEASE_ID: 'a' }, loaded), /版本资源未就绪/)
  }
})
