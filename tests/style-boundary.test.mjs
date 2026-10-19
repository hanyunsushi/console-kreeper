import test from 'node:test'
import assert from 'node:assert/strict'
import postcss from 'postcss'
import config from '../postcss.config.mjs'

test('Host variables explicitly match the native scope root and business styles are excluded', async () => {
  const result = await postcss(config.plugins).process(':root{--app-header-height:64px}.layout-header{height:var(--app-header-height)}', {from:'/src/styles/kreeper.css'})
  assert.match(result.css, /@scope \(:root\) to \(\.console-kreeproxy-surface, \.console-kreepai-surface\)/)
  assert.match(result.css, /:scope\s*\{--app-header-height:64px/)
  assert.doesNotMatch(result.css, /:root\s*\{/)
})


test('Host native scrollbar selectors match the actual document scroller inside the scope', async () => {
  const result = await postcss(config.plugins).process('html{scrollbar-width:none}html::-webkit-scrollbar{display:none}body{margin:0}', {from:'/src/styles/kreeper.css'})
  assert.match(result.css, /:scope\s*\{scrollbar-width:none/)
  assert.match(result.css, /:scope::-webkit-scrollbar/)
  assert.match(result.css, /body\s*\{margin:0/)
})
