import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import { brandVersion, publishedVersion } from '../src/apps/version.ts'

test('the active project only displays its published version, never a host release or another project', () => {
  assert.deepEqual(brandVersion('Kreepai', ' v0.2.16-custom ', 'console-release'), { label: 'Kreepai', version: 'v0.2.16-custom' })
  assert.deepEqual(brandVersion('Kreeproxy', undefined, 'console-release'), { label: 'Kreeproxy', version: undefined })
  assert.deepEqual(brandVersion('Kreepai', '', 'console-release'), { label: 'Kreepai', version: undefined })
  assert.deepEqual(brandVersion(undefined, 'old-child-version', 'console-release'), { label: 'Console', version: 'console-release' })
  assert.deepEqual(brandVersion(undefined, 'old-child-version', undefined), { label: 'Console', version: undefined })
  for (const missing of ['', '  ', undefined, null, 123, {}]) assert.equal(publishedVersion(missing), undefined)
  assert.equal(publishedVersion('dev'), 'dev') // A real reported value is not replaced with a fabricated release.
})

test('the real home and footer render project links, an escaped actual version, and an honest missing state', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  t.after(() => server.close())
  const [{ default: Home }, { default: Shell }] = await Promise.all([
    server.ssrLoadModule('/src/views/ConsoleHomeView.vue'),
    server.ssrLoadModule('/src/components/KreeperShell.vue'),
  ])
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: Home }, { path: '/:project(kreeproxy|kreepai)/:pathMatch(.*)*', component: { render: () => null } }] })
  await router.push('/')
  const home = await renderToString(createSSRApp({ render: () => h(RouterView) }).use(router))
  assert.match(home, /id="console-home-title"[^>]*>Kreeper Console/)
  assert.match(home, /href="\/kreeproxy\/"/)
  assert.match(home, /href="\/kreepai\/home"/)
  assert.equal(router.currentRoute.value.fullPath, '/')
  assert.doesNotMatch(home, /服务器监控|正在加载/)
  const shell = version => renderToString(createSSRApp({ render: () => h(Shell, {
    brandName: 'Kreeper Console', brandIcon: '/kreeper-logo.png', username: '', currentTitle: 'Console 首页', activeKey: '/',
    options: [], headerSearch: false, applicationHeader: true, brandVersion: version, brandVersionLabel: 'Kreepai',
  }) }).use(router))
  const standalone = await shell(undefined)
  assert.doesNotMatch(standalone, /class="shell-brand-footer"|has-brand-footer/)
  assert.match(standalone, /href="\/"[^>]*class="sidebar-brand"/)
  assert.match(await shell(''), /Kreepai[\s\S]*版本未提供/)
  const withVersion = await shell('v1.2.3-<build>')
  assert.match(withVersion, /v1.2.3-&lt;build&gt;/)
  assert.doesNotMatch(withVersion, /版本未提供/)
  assert.match(withVersion, /href="\/"/)
})
