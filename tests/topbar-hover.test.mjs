import test from 'node:test'
import assert from 'node:assert/strict'
import { readFile } from 'node:fs/promises'

test('host topbar reuses 400ms full-edge inner-light hover without changing text or geometry', async () => {
  const css = await readFile(new URL('../src/styles/topbar-hover.css', import.meta.url), 'utf8')
  const entry = await readFile(new URL('../src/styles/kreeper.css', import.meta.url), 'utf8')
  const main = await readFile(new URL('../src/main.ts', import.meta.url), 'utf8')
  assert.match(main, /import '\.\/styles\/topbar-hover\.css'/)
  assert.match(css, /inset: -1px/)
  assert.match(css, /transition: box-shadow \.4s ease/)
  assert.match(css, /inset 0 0 32px rgb\(0 7 7 \/ \.12\)/)
  assert.match(css, /inset 0 0 32px rgb\(255 255 255 \/ \.32\)/)
  assert.match(css, /color: var\(--text-2\) !important/)
  assert.match(css, /pointer-events: none/)
  assert.match(css, /prefers-reduced-motion: reduce/)
  assert.doesNotMatch(css, /\b(?:width|height|padding|transform):/)
})
