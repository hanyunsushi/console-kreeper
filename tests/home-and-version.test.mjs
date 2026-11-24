import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer } from 'vite'
import { createSSRApp, h } from 'vue'
import { renderToString } from 'vue/server-renderer'
import { createMemoryHistory, createRouter, RouterView } from 'vue-router'
import anatomyData from '../src/features/console-anatomy/generated/data.json' with { type: 'json' }
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { brandVersion, publishedVersion, mergeProjectVersion, restoreProjectVersion, saveProjectVersion } from '../src/apps/version.ts'

test('confirmed updates survive remount/retry per project and clear only on current or changed product version', () => {
  const values = new Map()
  const storage = { getItem: key => values.get(key), setItem: (key, value) => values.set(key, value) }
  let ai = mergeProjectVersion(undefined, '0.2.16', { state: 'available', latest: '0.2.17' })
  saveProjectVersion(storage, 'kreepai', ai)
  saveProjectVersion(storage, 'kreeproxy', mergeProjectVersion(undefined, 'v0.2.80', { state: 'current' }))
  ai = restoreProjectVersion(storage, 'kreepai')
  assert.equal(ai.available, true)
  assert.equal(ai.status.latest, '0.2.17')
  assert.equal(restoreProjectVersion(storage, 'kreeproxy').available, false)
  for (const status of [undefined, { state: 'idle' }, { state: 'checking' }, { state: 'error' }]) {
    ai = mergeProjectVersion(ai, undefined, status)
    assert.equal(ai.available, true)
    assert.equal(ai.version, '0.2.16')
  }
  assert.equal(mergeProjectVersion(ai, '0.2.16', { state: 'current' }).available, false)
  assert.equal(mergeProjectVersion(ai, '0.2.17').available, false)
  assert.equal(mergeProjectVersion(ai, '0.2.17', { state: 'available', latest: '0.2.18' }).available, true)
  assert.equal(restoreProjectVersion({ getItem: () => '{' }, 'kreepai'), undefined)
  assert.doesNotThrow(() => saveProjectVersion({ setItem: () => { throw Error('unavailable') } }, 'kreepai', ai))
})

test('equivalent version publications reuse the snapshot; real changes remain visible', () => {
  const snapshot = mergeProjectVersion(undefined, '0.2.16', { state: 'checking', latest: '0.2.17' })
  assert.strictEqual(mergeProjectVersion(snapshot, ' 0.2.16 ', { state: 'checking', latest: '0.2.17' }), snapshot)
  assert.strictEqual(mergeProjectVersion(snapshot), snapshot)
  assert.notStrictEqual(mergeProjectVersion(snapshot, undefined, { state: 'checking', latest: '0.2.18' }), snapshot)
  assert.notStrictEqual(mergeProjectVersion(snapshot, undefined, { state: 'available', latest: '0.2.17' }), snapshot)
})

test('the active project only displays its published version, never a host release or another project', () => {
  assert.deepEqual(brandVersion('Kreepai', ' v0.2.16-custom ', 'console-release'), { label: 'Kreepai', version: 'v0.2.16-custom' })
  assert.deepEqual(brandVersion('Kreeproxy', undefined, 'console-release'), { label: 'Kreeproxy', version: undefined })
  assert.deepEqual(brandVersion('Kreepai', '', 'console-release'), { label: 'Kreepai', version: undefined })
  assert.deepEqual(brandVersion(undefined, 'old-child-version', 'v0.1.0'), { label: 'Console', version: 'v0.1.0' })
  assert.deepEqual(brandVersion(undefined, 'old-child-version', undefined), { label: 'Console', version: undefined })
  for (const missing of ['', '  ', undefined, null, 123, {}]) assert.equal(publishedVersion(missing), undefined)
  assert.equal(publishedVersion('dev'), 'dev') // A real reported value is not replaced with a fabricated release.
})

test('the real home and brand version render project links, an escaped actual version, and an honest missing state', async t => {
  const server = await createServer({ server: { middlewareMode: true }, appType: 'custom' })
  t.after(() => server.close())
  const [{ default: Home }, { default: Shell }, { projects, sidebarSymbolsForProject }, { SidebarMotion }] = await Promise.all([
    server.ssrLoadModule('/src/views/ConsoleHomeView.vue'),
    server.ssrLoadModule('/src/components/KreeperShell.vue'),
    server.ssrLoadModule('/src/apps/projects.ts'),
    server.ssrLoadModule('/src/components/sidebar-motion-react.tsx'),
  ])
  const router = createRouter({ history: createMemoryHistory(), routes: [{ path: '/', component: Home }, { path: '/:project(kreeproxy|kreepai|marketing|authentik|openstock)/:pathMatch(.*)*', component: { render: () => null } }] })
  await router.push('/')
  const home = await renderToString(createSSRApp({ render: () => h(RouterView) }).use(router))
  assert.match(home, /id="console-home-title"[^>]*>Console精妙架构，<br>直面日常痛点/)
  assert.match(home, /id="detail-name"[^>]*href="\/openstock\/dashboard"/)
  assert.match(home, /<section(?=[^>]*\bdata-theme="light")[^>]*\bclass="[^"]*\bconsole-home\b/)
  assert.match(home, /class="iso-plate"[\s\S]*?class="iso-stage"[\s\S]*?class="iso-svg"/)
  assert.doesNotMatch(home, /id="theme"|data-app="all"|console-home-projects|<iframe/)
  assert.equal(router.currentRoute.value.fullPath, '/')
  assert.doesNotMatch(home, /服务器监控|正在加载/)
  // 多项目路由导航：五个讲解页签保留原卡片的真实defaultPath；讲解不挂载业务应用。
  for (const project of projects) {
    assert.match(home, new RegExp(`data-app="${project.key}"`))
    assert.equal(anatomyData.apps.find(app => app.key === project.key)?.route, project.defaultPath)
  }
  // 侧栏图形和真实选中Fill沿用原有Shell合同。
  for (const project of projects.filter(item => item.key !== 'authentik')) {
    const pair = sidebarSymbolsForProject(project.key)
    const sidebar = renderToStaticMarkup(React.createElement(SidebarMotion, {
      host: { closest: () => null }, options: [{ key: project.key, label: project.label, sidebarProject: true, ...pair }],
      collapsed: false, expandedKeys: [project.key], select() {}, toggle() {},
    }))
    assert.ok(sidebar.includes(`data-icon-export="sf${pair.sidebarSelectedSymbol}"`))
  }
  const shell = version => renderToString(createSSRApp({ render: () => h(Shell, {
    brandName: 'Kreeper Console', brandIcon: '/kreeper-logo.png', username: '', currentTitle: 'Console 首页', activeKey: '/',
    options: [], headerSearch: false, applicationHeader: true, brandVersion: version, brandVersionLabel: 'Kreepai',
  }) }).use(router))
  const standalone = await shell(undefined)
  assert.doesNotMatch(standalone, /class="shell-brand-footer"|has-brand-footer/)
  assert.match(standalone, /href="\/"[^>]*class="sidebar-brand"/)
  assert.match(await shell(''), /class="sidebar-brand-version"[\s\S]*?aria-label="项目版本"[^>]*>—/)
  const withVersion = await shell('v1.2.3-<build>')
  assert.match(withVersion, /v1.2.3-&lt;build&gt;/)
  assert.doesNotMatch(withVersion, /版本未提供/)
  assert.match(withVersion, /href="\/"/)
})
