import test from 'node:test'
import assert from 'node:assert/strict'
import fs from 'node:fs'
import path from 'node:path'

const root = path.resolve(import.meta.dirname, '..')
const read = (file) => fs.readFileSync(path.join(root, file), 'utf8')

test('host keeps the two product namespaces', () => {
  const router = read('src/router/index.ts')
  const projects = read('src/apps/projects.ts')
  assert.match(router, /kreeproxy\|kreepai/)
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

test('touch landscape keeps the visible desktop rail and stable shell viewport contract', () => {
  const shell = read('src/components/KreeperShell.vue')
  const base = read('src/styles/base.css')
  const scrollbar = read('src/components/PageScrollbar.vue')
  assert.match(shell, /touchLandscapeQuery='\(pointer: coarse\) and \(hover: none\) and \(orientation: landscape\)'/)
  assert.match(shell, /app-shell\.touch-landscape \.app-sider \{ position: fixed/)
  assert.match(shell, /app-shell\.touch-landscape \.app-main \{ margin-inline-start: 16\.5rem/)
  assert.match(shell, /--app-viewport-block-size/)
  assert.match(shell, /height: var\(--app-viewport-block-size\)/)
  assert.match(base, /@media \(display-mode: standalone\)/)
  assert.match(base, /safe-area-inset-right/)
  assert.match(base, /@media \(max-width: 768px\), \(pointer: coarse\) and \(hover: none\)/)
  assert.match(scrollbar, /@media \(max-width: 768px\), \(pointer: coarse\) and \(hover: none\)/)
})
