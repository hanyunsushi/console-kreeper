import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'
import { createMemoryHistory, createRouter } from 'vue-router'
import { projectRoutePattern } from '../src/apps/routes.ts'

const root = path.resolve(import.meta.dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')

test('host keeps the two product namespaces', () => {
  const router = read('src/router/index.ts')
  const projects = read('src/apps/projects.ts')
  assert.match(router, /path: projectRoutePattern/)
  const matcher = createRouter({ history: createMemoryHistory(), routes: [{ path: projectRoutePattern, name: 'micro-app' }] })
  assert.equal(matcher.resolve('/kreeproxy/admin/nodes').params.project, 'kreeproxy')
  assert.equal(matcher.resolve('/kreepai/admin/accounts').params.project, 'kreepai')
  assert.match(projects, /key: 'kreeproxy'/)
  assert.match(projects, /key: 'kreepai'/)
  assert.match(projects, /defaultPath: '\/kreeproxy\/'/)
  assert.match(projects, /defaultPath: '\/kreepai\/home'/)
})

test('shell receives contextual topbar actions without replacing its visual contract', () => {
  const shell = read('src/components/KreeperShell.vue')
  const app = read('src/App.vue')
  assert.match(shell, /topbarActions\?: TopbarAction\[\]/)
  assert.match(shell, /console-topbar-action/)
  assert.match(app, /:topbar-actions="remoteActions"/)
  assert.match(app, /@topbar-action="handleTopbarAction"/)
  assert.match(app, /@presentation="setPresentation"/)
  assert.match(app, /:topbar-ready="topbarReady && remoteHeader.ready !== false"/)
})

test('the host keeps Kreeproxy and Kreepai visual boundaries explicit', () => {
  const projects = read('src/apps/projects.ts')
  const authority = fs.readFileSync(path.join(root, 'agent.md'), 'utf8')
  assert.match(projects, /青舟现有控制台页面。Kreeproxy 在统一外壳中保留自己的视觉/)
  assert.match(projects, /内容视觉逐步迁移到第一设计系统/)
  assert.match(authority, /Kreeproxy 不做视觉迁移/)
})

test('host maps external project routes to each application route and supports configurable remote artifacts', () => {
  const projects = read('src/apps/projects.ts')
  const remote = read('src/apps/RemoteApplication.vue') + read('src/apps/remote-config.ts')
  const hostBuild = read('vite.config.ts')
  assert.match(projects, /childPathFromRoute/)
  assert.match(projects, /hostPathFromChild/)
  assert.match(remote, /VITE_KREEPROXY_REMOTE_/)
  assert.match(remote, /VITE_KREEPAI_REMOTE_/)
  assert.match(hostBuild, /\/apps\/kreeproxy/)
  assert.match(hostBuild, /\/apps\/kreepai/)
})

test('topbar loading retains its label geometry and uses the shared dot matrix with touch targets', () => {
  const shell = read('src/components/KreeperShell.vue')
  const css = read('src/styles/console.css')
  assert.match(shell, /console-topbar-action-loading dot-matrix-loader/)
  assert.match(css, /console-topbar-action-label.is-loading \{ visibility: hidden; \}/)
  assert.match(css, /@media \(pointer: coarse\) \{[\s\S]*?min-height: 44px/)
  assert.doesNotMatch(css, /console-spin/)
})

test('touch landscape keeps the visible desktop rail and standalone also handles a fine pointer', () => {
  const shell = read('src/components/KreeperShell.vue')
  const base = read('src/styles/base.css')
  const scrollbar = read('src/components/PageScrollbar.vue')
  assert.match(shell, /mobileViewportQuery='\(max-width: 768px\)'/)
  assert.match(shell, /'touch-desktop': \(isTouchDevice \|\| touchStandalone\) && !isMobile/)
  assert.match(shell, /app-shell\.touch-desktop \.app-sider \{ position: fixed/)
  assert.match(shell, /app-shell\.touch-desktop \.app-main \{ margin-inline-start: var\(--touch-rail-width\)/)
  assert.match(shell, /--app-viewport-block-size/)
  assert.match(shell, /height: var\(--app-viewport-block-size\)/)
  assert.match(base, /@media \(display-mode: standalone\)/)
  assert.match(base, /safe-area-inset-right/)
  assert.match(base, /@media \(max-width: 768px\), \(pointer: coarse\) and \(hover: none\)/)
  assert.match(scrollbar, /@media \(max-width: 768px\), \(pointer: coarse\) and \(hover: none\)/)
})

test('touch sidebar reserves a real right gutter and the fixed footer follows the viewport', () => {
  const shell = read('src/components/KreeperShell.vue')
  assert.match(shell, /--touch-rail-width: 16\.5rem/)
  assert.match(shell, /--sidebar-inline-inset: 16px/)
  assert.match(shell, /--sidebar-native-gutter: max\(0px, calc\(100cqi - 100%\)\)/)
  assert.match(shell, /padding-inline-start: max\(var\(--sidebar-inline-inset\), var\(--sidebar-native-gutter\)\)/)
  assert.match(shell, /padding-inline-end: max\(0px, calc\(var\(--sidebar-inline-inset\) - var\(--sidebar-native-gutter\)\)\)/)
  assert.match(shell, /\.app-sider\.is-collapsed \.sidebar-menu-track \{ padding-inline: 0/)
  assert.match(shell, /touch-desktop \.app-sider \{ position: fixed; inset-block: var\(--shell-visual-top, 0px\) 0;[^}]*height: var\(--shell-visual-height, auto\)/)
  assert.match(shell, /mobile-sidebar-drawer-root\) \{[^}]*height: var\(--shell-visual-height, auto\) !important;[^}]*top: var\(--shell-visual-top, 0px\) !important;[^}]*bottom: 0 !important/)
  assert.match(shell, /--footer-clearance: max\(12px, var\(--shell-safe-bottom\)\)/)
  assert.doesNotMatch(shell, /64px \+ var\(--shell-safe-bottom\)/)
})

test('mobile drawer reuses the rail text reveal without changing desktop rail motion', () => {
  const shell = read('src/components/KreeperShell.vue')
  const bridge = read('src/components/KreeperSidebarMenu.vue')
  const motion = read('src/components/sidebar-motion-react.tsx')
  assert.match(shell, /:animate-on-mount="true"/)
  assert.match(bridge, /animateOnMount\?:boolean/)
  assert.match(bridge, /animateOnMount:props\.animateOnMount/)
  assert.match(motion, /useState\(!props\.animateOnMount\)/)
  assert.match(motion, /animate=\{props\.collapsed\?'closed':mountRevealOpen\?'open':'closed'\}/)
  assert.match(motion, /Drawer每次挂载时也从closed进入open/)
})

test('only the OpenStock portal root opts out of its separate topbar surface', () => {
  const shell = read('src/components/KreeperShell.vue')
  assert.match(shell, /#console-application-topbar > :deep\(\.openstock-topbar-actions\)\s*\{\s*background: transparent/)
  assert.doesNotMatch(shell, /:deep\(\.openstock-topbar-actions\s+[^)]/)
})

test('the desktop scrollbar observes late content resizes even when the body is fixed', () => {
  const scrollbar = read('src/components/PageScrollbar.vue')
  assert.match(scrollbar, /const content = document\.querySelector\('\.layout-content'\) \?\? document\.body/)
  assert.match(scrollbar, /resizeObserver\.observe\(content\)/)
  assert.match(scrollbar, /mutationObserver\.observe\(content, \{ childList: true, subtree: true \}\)/)
  assert.match(scrollbar, /resizeObserver\?\.disconnect\(\)/)
})
