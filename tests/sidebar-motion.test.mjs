import test from 'node:test'
import assert from 'node:assert/strict'
import React from 'react'
import { renderToStaticMarkup } from 'react-dom/server'
import { createServer } from 'vite'

test('a host home entry keeps adjacent projects in one shared hover list', async t => {
  const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom' })
  t.after(() => server.close())
  const { SidebarMotion } = await server.ssrLoadModule('/src/components/sidebar-motion-react.tsx')
  const projects = ['stocks', 'proxy', 'ai'].map(key => ({ key, label: key, sidebarProject: true, sidebarProjectKey: key, children: [] }))
  const markup = renderToStaticMarkup(React.createElement(SidebarMotion, {
    host: { closest: () => null },
    options: [{ key: '/', label: 'Home' }, ...projects, { key: 'hidden', sidebarProject: true, show: false }],
    collapsed: false, expandedKeys: [], select() {}, toggle() {},
  }))
  const lists = [...markup.matchAll(/<ul\b[^>]*class="[^"]*sidebar-motion-list[^"]*"[^>]*>([\s\S]*?)<\/ul>/g)]
  assert.equal(lists.length, 2, 'home and adjacent projects have one list each')
  assert.match(lists[0][1], /data-console-route="\/"/)
  assert.equal((lists[1][1].match(/class="relative sidebar-project-section sidebar-motion-item"/g) ?? []).length, projects.length)
  for (const { label } of projects) assert.ok(lists[1][1].includes(`aria-label="${label}"`))
  assert.doesNotMatch(markup, /aria-label="hidden"/)
})

// 真正渲染Host入口，验证只有选中才Fill且保留宿主路由元数据。
test('host SF home entry keeps route metadata and switches only on selection', async t => {
  const server = await createServer({ server: { middlewareMode: true, ws: false }, appType: 'custom' })
  t.after(() => server.close())
  const { SidebarMotion } = await server.ssrLoadModule('/src/components/sidebar-motion-react.tsx')
  const render = value => renderToStaticMarkup(React.createElement(SidebarMotion, {
    host: { closest: () => null }, options: [{ key: '/', label: '控制台首页', sidebarSymbol: 'House', sidebarSelectedSymbol: 'HouseFill' }],
    value, collapsed: false, expandedKeys: [], select() {}, toggle() {},
  }))
  assert.match(render('/'), /data-export="sfHouseFill"/)
  assert.match(render('/other'), /data-export="sfHouse"/)
  assert.doesNotMatch(render('/other'), /data-export="sfHouseFill"/)
  assert.match(render('/'), /data-console-route="\/"/)
})
