import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

const source = (file) => readFile(new URL('../src/' + file, import.meta.url), 'utf8')

test('topbar buttons are transparent, only changing ink on press or genuine hover', async () => {
  const shared = await source('styles/components.css')
  const main = await source('main.ts')
  const host = await source('components/KreeperShell.vue')
  const css = shared.slice(shared.indexOf('/* 顶栏 / 纯文本按钮：'), shared.indexOf('/* 悬浮菜单按钮：保留原触发器尺寸'))
  assert.match(main, /import '\.\/styles\/application-topbar\.css'/)
  assert.match(host, /class="console-topbar-action topbar-button"/)
  assert.match(host, /app-header-menu-toggle topbar-button/)
  assert.match(css, /background: transparent !important;[\s\S]*?border-color: transparent !important;[\s\S]*?color: #000 !important;/)
  assert.match(css, /transition: color var\(--button-hover-duration\) var\(--button-hover-easing\)/)
  assert.match(css, /:active\s*\{\s*color: var\(--text-2\)/)
  assert.match(css, /@media \(hover: hover\) \{[\s\S]*?:hover\s*\{\s*color: var\(--text-2\)/)
  assert.match(css, /:focus-visible \{\s*outline: 2px solid var\(--accent\)/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.doesNotMatch(css, /var\(--card-hover\)|var\(--accent-button-hover\)/)
})

test('Authentik decoration is attached only to the active topbar and disposed alongside it', async () => {
  const shell = await source('components/KreeperShell.vue')
  const bridge = await source('utils/authentik-topbar-style.ts')
  const css = await source('utils/authentik-topbar-style.css')
  assert.match(shell, /target && key === 'authentik'\) onCleanup\(styleAuthentikTopbar\(target\)\)/)
  assert.match(bridge, /target\.querySelector\(':scope > ak-console-header'\)/)
  assert.match(bridge, /return \(\) => \{\s*observer\.disconnect\(\)\s*for .*style\.remove\(\)/)
  assert.match(css, /:host\(ak-user-switcher\) #user-switcher-toggle/)
  assert.doesNotMatch(css, /menu-item/)
})

test('only real Fill glyphs in topbar triggers use the accent color', async () => {
  const shared = await source('styles/components.css')
  const embedded = await source('styles/application-topbar.css')
  assert.match(shared, /:is\(\.topbar-button, \.n-button\.topbar-language-reference-trigger\) svg\[data-icon-variant="filled"\]\s*\{\s*color: var\(--accent\);/)
  assert.match(embedded, /color: inherit !important;[\s\S]*?&:is\(\[data-icon-variant="filled"\], \[data-icon-variant="fill"\]\)\s*\{\s*color: var\(--console-topbar-accent\) !important;/)
})
