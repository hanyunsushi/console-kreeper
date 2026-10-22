import test from 'node:test'
import assert from 'node:assert/strict'
import { resolveRemoteConfig } from '../src/apps/remote-config.ts'

test('development remote URLs remain configurable without a release bootstrap', () => {
  assert.equal(resolveRemoteConfig('kreeproxy', {}, {}).entry, '/apps/kreeproxy/microfrontend/kreeproxy-microfrontend.js')
  assert.equal(resolveRemoteConfig('kreepai', {}, { VITE_KREEPAI_REMOTE_ENTRY: '/custom/entry.js' }).entry, '/custom/entry.js')
  assert.equal(resolveRemoteConfig('openstock', {}, {}).entry, '/apps/openstock/microfrontend/openstock-microfrontend.js')
})
test('a retained Host build accepts runtime-pinned remotes but rejects incomplete or mismatched URLs', () => {
  const config = { entry: '/releases/a/apps/kreepai/microfrontend/kreepai-microfrontend.js', stylesheet: '/releases/a/apps/kreepai/microfrontend/style.css' }
  assert.deepEqual(resolveRemoteConfig('kreepai', config, { VITE_CONSOLE_RELEASE_ID: 'a' }, 'a'), config)
  const retainedHost = {
    entry: '/releases/b/apps/kreepai/microfrontend/kreepai-microfrontend.js',
    stylesheet: '/releases/b/apps/kreepai/microfrontend/style.css',
  }
  assert.deepEqual(resolveRemoteConfig('kreepai', retainedHost, { VITE_CONSOLE_RELEASE_ID: 'a' }, 'b'), retainedHost)
  for (const [overrides, env, loaded] of [
    [config, { VITE_CONSOLE_RELEASE_ID: 'a' }, undefined],
    [config, { VITE_CONSOLE_RELEASE_ID: 'a' }, 'b'],
    [{}, { VITE_CONSOLE_RELEASE_ID: 'a' }, 'a'],
    [{ ...config, stylesheet: '/releases/b/apps/kreepai/microfrontend/style.css' }, { VITE_CONSOLE_RELEASE_ID: 'a' }, 'a'],
    [{ ...config, entry: 'https://other.test/app.js' }, { VITE_CONSOLE_RELEASE_ID: 'a' }, 'a'],
  ]) {
    assert.throws(() => resolveRemoteConfig('kreepai', overrides, env, loaded), /版本资源未就绪/)
  }
})
