import test from 'node:test'
import assert from 'node:assert/strict'
import { navigationForHost, navigationTitle, publicNavigation, sidebarMenuOptions } from '../src/apps/navigation.ts'

test('application menu retains nested disclosure and only prefixes actual routes', () => {
  const menu = navigationForHost('kreepai', [{ key: 'admin', label: '管理', group: true, children: [{ key: 'orders', label: '订单', children: [{ key: 'plans', label: '套餐', path: '/admin/orders/plans' }] }] }])
  assert.equal(menu[0].group, true)
  assert.equal(menu[0].children[0].path, undefined)
  assert.equal(menu[0].children[0].children[0].path, '/kreepai/admin/orders/plans')
  assert.equal(navigationTitle(menu, '/kreepai/admin/orders/plans?tab=1'), '套餐')
})
test('host does not invent admin menus or accept external navigation descriptors', () => {
  assert.deepEqual(navigationForHost('kreeproxy', []), [])
  assert.deepEqual(navigationForHost('kreeproxy', [{ key:'bad', label:'bad', path:'//evil.test' }, { key:'bad2', label:'bad2', path:'/\\evil.test' }]), [])
  const user = navigationForHost('kreeproxy', [{ key:'home', label:'控制台', path:'/dashboard' }])
  assert.equal(user[0].path, '/kreeproxy/dashboard')
  assert.equal(navigationTitle(user, '/kreeproxy/admin/users'), undefined)
})

test('Host uses only current application session, not a hardcoded administrator', async () => {
  const fs = await import('node:fs/promises')
  const app = await fs.readFile(new URL('../src/App.vue', import.meta.url), 'utf8')
  assert.match(app, /:is-admin="session\?\.isAdmin \?\? false"/)
  assert.doesNotMatch(app, /:is-admin="true"/)
  assert.match(app, /navigationForHost\(key, items, sessions.value\[key\]\?\.authenticated === true\)/)
})

test('anonymous navigation and logout retain public pages without accepting trailing admin menus', () => {
  const items = [
    { key: 'home', label: '首页', path: '/home', public: true },
    { key: 'group', label: '分组', public: true, children: [
      { key: 'usage', label: '用量查询', path: '/key-usage', public: true },
      { key: 'users', label: '用户', path: '/admin/users' },
    ] },
    { key: 'admin', label: '后台', path: '/admin/dashboard' },
  ]
  const active = navigationForHost('kreepai', items, true)
  const anonymous = navigationForHost('kreepai', items, false)
  assert.deepEqual(publicNavigation(active), anonymous)
  assert.equal(anonymous.length, 2)
  assert.equal(anonymous[0].path, '/kreepai/home')
  assert.deepEqual(anonymous[1].children.map(item => item.path), ['/kreepai/key-usage'])
  assert.deepEqual(navigationForHost('kreepai', [items[2]], false), [])
})

test('sidebar restores the real signed-in menu tree while anonymous sessions retain only home', () => {
  const home = '/kreeproxy/'
  const source = [
    { key: 'monitor', label: '服务器监控', path: '/', public: true },
    { key: 'dashboard', label: '控制台', path: '/dashboard' },
    { key: 'admin', label: '管理后台', group: true, children: [
      { key: 'ops', label: '运营', children: [{ key: 'users', label: '用户管理', path: '/admin/users' }] },
    ] },
  ]
  const published = navigationForHost('kreeproxy', source, true)
  const before = structuredClone(published)
  const signedIn = sidebarMenuOptions(published, home, true)
  assert.deepEqual(signedIn.map(item => item.key), [home, 'kreeproxy:dashboard', 'kreeproxy:admin'])
  assert.equal(signedIn[2].type, 'group')
  assert.equal(signedIn[2].children[0].children[0].sidebarRouteKey, '/kreeproxy/admin/users')
  assert.deepEqual(sidebarMenuOptions(published, home, false), [{ key: home, label: '首页' }])
  assert.deepEqual(sidebarMenuOptions([], home, true), [{ key: home, label: '首页' }])
  assert.deepEqual(published, before)
})

test('sidebar never manufactures admin pages for a regular user or another project', () => {
  const menu = navigationForHost('kreepai', [
    { key: 'home', label: '首页', path: '/home', public: true },
    { key: 'dashboard', label: '仪表盘', path: '/dashboard' },
    { key: 'keys', label: 'API 密钥', path: '/keys' },
  ])
  const signedIn = sidebarMenuOptions(menu, '/kreepai/home', true)
  assert.deepEqual(signedIn.map(item => item.key), ['/kreepai/home', 'kreepai:dashboard', 'kreepai:keys'])
  assert.deepEqual(sidebarMenuOptions(menu, '/kreepai/home', false), [{ key: '/kreepai/home', label: '首页' }])
  assert.ok(!JSON.stringify(signedIn).includes('/admin'))
})

test('original menu icons, disabled state and initial expansion survive the Host bridge', () => {
  const icon = () => 'original-icon'
  const menu = sidebarMenuOptions(navigationForHost('kreepai', [
    { key: 'group', label: '原站分组', expanded: true, icon, children: [
      { key: 'keys', label: '密钥', path: '/keys', icon, disabled: true },
    ] },
    { key: 'public-search', label: '原公共页入口', path: '/key-usage', public: true, sidebar: false },
  ]), '/kreepai/home', true)
  assert.equal(menu.length, 2)
  assert.equal(menu[1].icon, icon)
  assert.equal(menu[1].sidebarExpanded, true)
  assert.equal(menu[1].children[0].icon, icon)
  assert.equal(menu[1].children[0].disabled, true)
  assert.equal(menu[1].children[0].sidebarRouteKey, '/kreepai/keys')
})

test('serialized child SVG survives path prefixing and logout filtering', () => {
  const iconSvg = '<svg viewBox="0 0 24 24"><path d="M3 3h18v18H3z"/></svg>'
  const published = navigationForHost('authentik', [
    { key: 'home', label: '首页', path: '/', public: true },
    { key: 'applications', label: '应用程序', path: '/if/admin/core/applications', iconSvg },
  ], true)
  assert.equal(published[1].iconSvg, iconSvg)
  assert.equal(publicNavigation(published)[0].iconSvg, undefined)
  assert.equal(published[1].path, '/authentik/if/admin/core/applications')
})


test('distinct application entries retain unique identity when they share a license destination', () => {
  const menu = sidebarMenuOptions(navigationForHost('authentik', [
    {key:'requests',label:'Requests',path:'/if/admin/enterprise/licenses'},
    {key:'licenses',label:'Licenses',path:'/if/admin/enterprise/licenses'},
  ]), '/authentik/', true)
  assert.equal(new Set(menu.map(item=>item.key)).size, 3)
  assert.equal(menu[1].sidebarRouteKey, '/authentik/if/admin/enterprise/licenses')
})


test('OpenStock can align its authenticated overview while anonymous and other projects retain home', () => {
  const items = navigationForHost('openstock', [
    {key:'dashboard',label:'总览',path:'/dashboard',public:true},
    {key:'watchlist',label:'自选股',path:'/watchlist',expanded:true,children:[{key:'aapl',label:'Apple',path:'/stocks/AAPL'}]},
    {key:'help',label:'帮助',path:'/help',public:true,sidebar:false},
  ])
  const menu = sidebarMenuOptions(items, '/openstock/dashboard', true, true)
  assert.equal(menu[0].label, '总览')
  assert.equal(menu[1].children[0].sidebarRouteKey, '/openstock/stocks/AAPL')
  assert.equal(menu.length, 2)
  assert.equal(sidebarMenuOptions(items, '/openstock/dashboard', false, true)[0].label, '首页')
  assert.equal(sidebarMenuOptions(items, '/openstock/dashboard', true)[0].label, '首页')
})


test('asset logo bridge only accepts bounded PNG data and preserves the stock route', async () => {
  const {normalizeNavigationImage} = await import('../src/apps/navigation-icon.ts')
  const png='data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAAB'
  assert.equal(normalizeNavigationImage(png), png)
  for(const bad of ['https://example.test/logo.png','data:image/svg+xml;base64,PHN2Zz4=','data:image/png;base64,notpng',png+'A'.repeat(32768)]) assert.equal(normalizeNavigationImage(bad), undefined)
  const items=navigationForHost('openstock',[{key:'aapl',label:'Apple',path:'/stocks/AAPL',iconImage:png}])
  assert.equal(items[0].iconImage,png)
  assert.equal(typeof sidebarMenuOptions(items,'/openstock/dashboard',true)[1].icon,'function')
})

// 侧边栏：详情归属只影响选中面，不把列表入口改成当前详情页。
test('native detail ownership preserves the list destination and stays authenticated', () => {
  const source = [{ key: 'users', label: 'Users', path: '/if/admin/identity/users', activePath: '/if/admin/identity/users/42' }]
  const published = navigationForHost('authentik', source)
  assert.equal(published[0].path, '/authentik/if/admin/identity/users')
  assert.equal(published[0].activePath, '/authentik/if/admin/identity/users/42')
  const row = sidebarMenuOptions(published, '/authentik/', true)[1]
  assert.equal(row.sidebarRouteKey, published[0].path)
  assert.equal(row.sidebarActivePath, published[0].activePath)
  assert.deepEqual(navigationForHost('authentik', source, false), [])
  assert.equal(publicNavigation([{...published[0], public:true}])[0].activePath, undefined)
  for (const activePath of ['//example.test', 'https://example.test', '/bad\\path', '/bad\u0001path']) {
    assert.equal(navigationForHost('authentik', [{...source[0], activePath}])[0].activePath, undefined)
  }
})
