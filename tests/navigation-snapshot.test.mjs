import test from 'node:test'
import assert from 'node:assert/strict'
import { saveNavigationSnapshot, restoreNavigationSnapshot } from '../src/apps/navigation-snapshot.ts'
import { navigationForHost, publicNavigation, sidebarMenuOptions } from '../src/apps/navigation.ts'

const storage = () => {
  const values = new Map()
  return { getItem: key => values.get(key) ?? null, setItem: (key, value) => values.set(key, value) }
}
const source = [
  { key: 'home', label: '首页', path: '/home', public: true },
  { key: 'admin', label: '管理后台', group: true, children: [{ key: 'groups', label: '分组管理', path: '/admin/groups' }] },
]

test('reload restores the original menu and isolates each application without persisting credentials', () => {
  const saved = storage()
  const items = navigationForHost('kreepai', source)
  items[1].token = 'must-not-persist'
  saveNavigationSnapshot(saved, 'kreepai', { authenticated: true, items })
  const restored = restoreNavigationSnapshot(saved, 'kreepai')
  const menu = sidebarMenuOptions(restored.items, '/kreepai/home', restored.authenticated)
  assert.equal(menu[1].children[0].sidebarRouteKey, '/kreepai/admin/groups')
  assert.equal(menu[1].type, 'group')
  assert.ok(!saved.getItem('console-navigation:kreepai:1').includes('must-not-persist'))
  assert.equal(restoreNavigationSnapshot(saved, 'kreeproxy'), undefined)

  saveNavigationSnapshot(saved, 'kreepai', { authenticated: false, items: publicNavigation(items) })
  const loggedOut = restoreNavigationSnapshot(saved, 'kreepai')
  assert.equal(loggedOut.authenticated, false)
  assert.deepEqual(sidebarMenuOptions(loggedOut.items, '/kreepai/home', false).map(item => item.key), ['/kreepai/home'])
  assert.ok(!JSON.stringify(loggedOut).includes('/admin/groups'))
})

test('the authentik SVG descriptor survives host path translation', () => {
  const svg = '<svg viewBox="0 0 24 24"><path d="M1 2h3"/></svg>'
  const items = navigationForHost('authentik', [{ key: 'users', label: 'Users', path: '/if/admin/users', iconSvg: svg }])
  assert.equal(items[0].iconSvg, svg)
  assert.equal(items[0].path, '/authentik/if/admin/users')
})

test('unavailable storage and malformed snapshots do not interrupt original application navigation', () => {
  const blocked = { getItem() { throw Error('blocked') }, setItem() { throw Error('quota') } }
  assert.doesNotThrow(() => saveNavigationSnapshot(blocked, 'kreepai', { authenticated: true, items: source }))
  assert.equal(restoreNavigationSnapshot(blocked, 'kreepai'), undefined)
  const saved = storage()
  for (const value of ['{', '{}', '{"authenticated":true,"items":null}']) {
    saved.setItem('console-navigation:kreepai:1', value)
    assert.equal(restoreNavigationSnapshot(saved, 'kreepai'), undefined)
  }
})

test('a stored menu cannot introduce external, foreign-project or anonymous protected routes', () => {
  const saved = storage()
  saved.setItem('console-navigation:kreepai:1', JSON.stringify({ authenticated: false, items: [
    { key: 'external', label: 'external', path: 'https://example.test', public: true },
    { key: 'foreign', label: 'foreign', path: '/kreeproxy/dashboard', public: true },
    { key: 'private', label: 'private', path: '/kreepai/admin/groups' },
    { key: 'home', label: '首页', path: '/kreepai/home', public: true },
  ] }))
  assert.deepEqual(restoreNavigationSnapshot(saved, 'kreepai').items.map(item => item.path), ['/kreepai/home'])
})

test('detail selection survives a safe snapshot and rejects foreign ownership', () => {
  const saved = storage()
  const items = navigationForHost('authentik', [{key:'users',label:'Users',path:'/if/admin/identity/users',activePath:'/if/admin/identity/users/42'}])
  saveNavigationSnapshot(saved, 'authentik', {authenticated:true, items})
  assert.equal(restoreNavigationSnapshot(saved, 'authentik').items[0].activePath, items[0].activePath)
  items[0].activePath = '/kreepai/admin/users'
  saveNavigationSnapshot(saved, 'authentik', {authenticated:true, items})
  assert.equal(restoreNavigationSnapshot(saved, 'authentik').items[0].activePath, undefined)
  saveNavigationSnapshot(saved, 'authentik', {authenticated:false, items:[{...items[0], public:true, activePath:'/authentik/if/admin/identity/users/42'}]})
  assert.equal(restoreNavigationSnapshot(saved, 'authentik').items[0].activePath, undefined)
})

test('repeated sidebar SVGs reuse a bounded, sanitized result without sharing different inputs', async t => {
  const { normalizeNavigationSvg } = await import('../src/apps/navigation-icon.ts')
  let parses = 0
  const original = globalThis.DOMParser
  t.after(() => {
    if (original) globalThis.DOMParser = original
    else delete globalThis.DOMParser
  })
  globalThis.DOMParser = class {
    parseFromString() {
      parses++
      const attributes = [{ name: 'onclick', value: 'unsafe' }]
      return { documentElement: {
        localName: 'svg', namespaceURI: 'http://www.w3.org/2000/svg', attributes,
        querySelectorAll: () => [], removeAttribute: () => attributes.pop(), setAttribute() {},
        get outerHTML() { return attributes.length ? 'unsafe' : '<svg/>' },
      } }
    }
  }
  const first = '<svg onclick="unsafe"/>'
  assert.equal(normalizeNavigationSvg(first), '<svg/>')
  assert.equal(normalizeNavigationSvg(first), '<svg/>')
  assert.equal(parses, 1)
  for (let i = 0; i < 128; i++) normalizeNavigationSvg('<svg width="' + i + '"/>')
  normalizeNavigationSvg(first)
  assert.equal(parses, 130)
})
