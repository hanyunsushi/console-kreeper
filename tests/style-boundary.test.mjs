import test from 'node:test'
import assert from 'node:assert/strict'
import postcss from 'postcss'
import { readFile } from 'node:fs/promises'
import config from '../postcss.config.mjs'

test('Host variables explicitly match the native scope root and business styles are excluded', async () => {
  const result = await postcss(config.plugins).process(':root{--app-header-height:64px}.layout-header{height:var(--app-header-height)}', {from:'/src/styles/kreeper.css'})
  assert.match(result.css, /@scope \(:root\) to \(\.console-kreeproxy-surface, \.console-kreepai-surface, \.console-marketing-surface, \.console-openstock-surface, \.console-authentik-surface\)/)
  assert.match(result.css, /:scope\s*\{--app-header-height:64px/)
  assert.doesNotMatch(result.css, /:root\s*\{/)
})


test('Host native scrollbar selectors match the actual document scroller inside the scope', async () => {
  const result = await postcss(config.plugins).process('html{scrollbar-width:none}html::-webkit-scrollbar{display:none}body{margin:0}', {from:'/src/styles/kreeper.css'})
  assert.match(result.css, /:scope\s*\{scrollbar-width:none/)
  assert.match(result.css, /:scope::-webkit-scrollbar/)
  assert.match(result.css, /body\s*\{margin:0/)
})

// Host专用覆盖也必须经过边界插件，不能只隔离公开CSS入口。
test('every host stylesheet excludes all five business surfaces, including teleported wrappers', async () => {
  for (const file of ['kreeper', 'console', 'sidebar-motion', 'buttons', 'components', 'tokens']) {
    const result = await postcss(config.plugins).process('.n-button{color:red}.topbar-language-reference-trigger{background:blue}', {from:`/src/styles/${file}.css`})
    for (const name of ['kreeproxy', 'kreepai', 'marketing', 'openstock', 'authentik']) assert.ok(result.css.includes(`.console-${name}-surface`), `${file}: ${name}`)
    assert.match(result.css, /@scope/)
  }
})

test('teleported trigger styles are the sole exception and use the exact topbar mount as the scope', async () => {
  const css = await readFile(new URL('../src/styles/application-topbar.css', import.meta.url), 'utf8')
  const result = await postcss(config.plugins).process(css, { from: '/src/styles/application-topbar.css' })
  const [scope] = result.root.nodes.filter(node => node.type !== 'comment')
  assert.equal(result.root.nodes.filter(node => node.type !== 'comment').length, 1)
  assert.equal(scope.name, 'scope')
  assert.equal(scope.params, '(#console-application-topbar)')
  for (const rule of scope.nodes.filter(node => node.type === 'rule')) {
    assert.match(rule.selector, /^:scope(?:$|#console-application-topbar )/)
    assert.doesNotMatch(rule.selector, /menuitem|dropdown-item|menu-option/)
  }
})
