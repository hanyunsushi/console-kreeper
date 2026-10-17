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
  assert.match(projects, /\/kreeproxy\//)
  assert.match(projects, /\/kreepai\//)
})

test('shell receives contextual topbar actions without replacing its visual contract', () => {
  const shell = read('src/components/KreeperShell.vue')
  const app = read('src/App.vue')
  assert.match(shell, /topbarActions\?: TopbarAction\[\]/)
  assert.match(shell, /console-topbar-action/)
  assert.match(app, /:topbar-actions="page\.actions"/)
  assert.match(app, /@topbar-action="handleTopbarAction"/)
})

test('the host keeps Kreeproxy and Kreepai visual boundaries explicit', () => {
  const placeholder = read('src/apps/MicroAppPlaceholder.vue')
  assert.match(placeholder, /保留 Kreeproxy 现有视觉/)
  assert.match(placeholder, /逐步迁移到第一设计系统/)
})
