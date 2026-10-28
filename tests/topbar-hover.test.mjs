import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('host topbar uses 300ms original color feedback without an inner-light overlay', async () => {
  const css = await readFile(new URL('../src/styles/topbar-hover.css', import.meta.url), 'utf8')
  const main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8')
  assert.match(main, /import '\.\/styles\/topbar-hover\.css'/)
  assert.match(css, /var\(--button-hover-duration\) var\(--button-hover-easing\)/)
  assert.match(css, /background: var\(--card-hover\)/)
  assert.match(css, /background: var\(--accent-button-hover\)/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.doesNotMatch(css, /::after|box-shadow:|inset 0 0|400ms|\.4s/)
})
