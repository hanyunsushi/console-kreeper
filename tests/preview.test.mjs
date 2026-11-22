import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
import { createServer, resolveConfig } from 'vite'
import { apiHandler } from '../scripts/preview/server.mjs'
import { previewPlugin, demoStartHtml, demoToken } from '../scripts/preview/plugin.mjs'
import { previewConfiguration } from '../scripts/preview/config.mjs'

test('real backend preview has a separate origin and requires explicit loopback backends without demo identity', () => {
  assert.equal(previewConfiguration(false).port, 4311)
  assert.throws(() => previewConfiguration(true, {}), /显式设置/)
  for (const value of ['https://ai.kreeper.cc', 'http://user:pass@127.0.0.1:8080', 'http://127.0.0.1:8080/api', 'http://127.0.0.1:8080?token=x']) {
    assert.throws(() => previewConfiguration(true, { CONSOLE_KREEPROXY_API_ORIGIN: value }), /本机后端origin/)
  }
  assert.deepEqual(previewConfiguration(true, { CONSOLE_KREEPROXY_API_ORIGIN: 'http://127.0.0.1:18081', CONSOLE_KREEPAI_API_ORIGIN: 'http://127.0.0.1:18082' }), {
    port: 4321, fixture: false, proxyAPI: 'http://127.0.0.1:18081', aiAPI: 'http://127.0.0.1:18082',
  })
})

async function serverFor(t, handler) {
  const server = http.createServer(handler).listen(0, '127.0.0.1')
  await once(server, 'listening')
  t.after(() => { server.closeAllConnections(); server.close() })
  return `http://127.0.0.1:${server.address().port}`
}
test('demo provides explicitly synthetic populated accounts, nodes and dashboard data', async t => {
  const base = await serverFor(t, apiHandler)
  const accounts = (await (await fetch(base+'/api/v1/admin/accounts')).json()).data.items
  assert.equal(accounts.length, 4)
  assert.ok(accounts.every(item=>item.name.startsWith('【演示】')))
  assert.ok(accounts.some(item=>item.status==='error'))
  const nodes = (await (await fetch(base+'/api/admin/nodes')).json()).data
  assert.ok(nodes.every(item=>item.outbound.server.endsWith('.invalid')))
  const snapshot = (await (await fetch(base+'/api/v1/admin/dashboard/snapshot-v2')).json()).data
  assert.ok(snapshot.trend.length && snapshot.models.length)
  assert.ok(snapshot.trend.every(d=>Number.isFinite(d.input_tokens)))
  assert.equal(snapshot.trend.reduce((s,d)=>s+d.requests,0),snapshot.stats.today_requests)
  assert.equal(snapshot.trend.reduce((s,d)=>s+d.total_tokens,0),snapshot.stats.today_tokens)
  assert.ok(Math.abs(snapshot.trend.reduce((s,d)=>s+d.actual_cost,0)-snapshot.stats.today_actual_cost)<0.000001)
  const filtered=(await (await fetch(base+'/api/v1/admin/accounts?status=inactive')).json()).data
  assert.equal(filtered.items.length,1)
  assert.equal(filtered.items[0].status,'inactive')
})
test('demo rejects all mutations and auth writes; only the allowlisted POST query reads fixture statistics', async t => {
  const base=await serverFor(t, apiHandler)
  for(const [method,path] of [['POST','/api/v1/auth/login'],['POST','/api/v1/admin/accounts'],['PUT','/api/admin/nodes/1'],['DELETE','/api/v1/admin/accounts/101'],['PATCH','/api/v1/admin/settings'],['POST','/api/v1/admin/accounts/101/test']]) {
    assert.equal((await fetch(base+path,{method})).status,405,`${method} ${path}`)
  }
  const response=await fetch(base+'/api/v1/admin/accounts/today-stats/batch',{method:'POST',body:'{"account_ids":[101]}'})
  assert.equal(response.status,200)
  assert.equal((await response.json()).data.stats['101'].requests,939)
})
test('demo bootstrap is serve-only and explicit opt-in, with internal destinations and no shared real login', () => {
  const registered=[]
  previewPlugin(false).configureServer({middlewares:{use:handler=>registered.push(handler)}})
  assert.equal(registered.length,0)
  const plugin=previewPlugin(true)
  assert.equal(plugin.apply,'serve')
  plugin.configureServer({middlewares:{use:handler=>registered.push(handler)}})
  assert.equal(registered.length,1)
  assert.match(demoStartHtml('kreeproxy'), /\/kreeproxy\/admin\/nodes/)
  assert.match(demoStartHtml('https://evil.test'), /\/kreepai\/admin\/accounts/)
  assert.ok(!demoStartHtml().includes('<iframe'))
  assert.match(demoStartHtml(), /existing && !existing.startsWith\('console-'\)/)
  assert.match(demoToken,/not-a-production-token/)
})

test('fixture mode resolves only the isolated proxy allowlist irrespective of ambient API origins', async t => {
  const saved = { CONSOLE_READONLY_PREVIEW: process.env.CONSOLE_READONLY_PREVIEW, CONSOLE_OPENSTOCK_API_ORIGIN: process.env.CONSOLE_OPENSTOCK_API_ORIGIN, CONSOLE_KREEPAI_API_ORIGIN: process.env.CONSOLE_KREEPAI_API_ORIGIN }
  t.after(() => { for (const [key, value] of Object.entries(saved)) if (value === undefined) delete process.env[key]; else process.env[key] = value })
  process.env.CONSOLE_READONLY_PREVIEW = '1'
  process.env.CONSOLE_OPENSTOCK_API_ORIGIN = 'http://127.0.0.1:5500'
  process.env.CONSOLE_KREEPAI_API_ORIGIN = 'http://127.0.0.1:5500'
  const { server: { proxy } } = await resolveConfig({}, 'serve')
  assert.equal(Object.keys(proxy).length, 4)
  assert.equal(proxy['^/api/(kreeproxy|kreepai)/'].target, 'http://127.0.0.1:4314')
  assert.ok(Object.keys(proxy).every(pattern => !RegExp(pattern).test('/api/openstock/example')))

  let middleware
  previewPlugin(true).configureServer({ middlewares: { use: handler => { middleware = handler } } })
  for (const url of ['/api/openstock/example', '/api/marketing/example', '/api/authentik/example', '/apps/openstock/microfrontend/demo.js']) {
    let status, completed = false
    middleware({ url, method: 'GET' }, { writeHead(code) { status = code; return this }, end() { completed = true } }, () => assert.fail('unexpected next()'))
    assert.equal(status, 404)
    assert.equal(completed, true)
  }
})

test('two-backend mode passes only its known routes and retains the QingZhou callback without demo login', async t => {
  const proxy = await serverFor(t, (req, res) => res.end('proxy:' + req.url))
  const ai = await serverFor(t, (req, res) => res.end('ai:' + req.url))
  const env = {
    CONSOLE_READONLY_PREVIEW: '0', CONSOLE_BACKENDS_PREVIEW: '1', CONSOLE_KREEPROXY_API_ORIGIN: proxy,
    CONSOLE_KREEPAI_API_ORIGIN: ai, CONSOLE_OPENSTOCK_API_ORIGIN: proxy,
    VITE_OPENSTOCK_REMOTE_ENTRY: proxy + '/unexpected.js', VITE_CONSOLE_RELEASE_ID: 'unused',
  }
  const saved = Object.fromEntries(Object.keys(env).map(key => [key, process.env[key]]))
  t.after(() => { for (const [key, value] of Object.entries(saved)) if (value === undefined) delete process.env[key]; else process.env[key] = value })
  Object.assign(process.env, env)
  const vite = await createServer({ appType: 'custom', server: { middlewareMode: true, watch: null, ws: false } })
  t.after(() => vite.close())
  const base = await serverFor(t, vite.middlewares)
  assert.equal(Object.keys(vite.config.server.proxy).length, 5)
  assert.equal(vite.config.env.VITE_OPENSTOCK_REMOTE_ENTRY, undefined)
  assert.equal(vite.config.env.VITE_CONSOLE_RELEASE_ID, undefined)
  for (const path of ['/__preview__/start', '/api/openstock/example', '/apps/authentik/microfrontend/fixture.js', '/api/marketing/example']) {
    assert.equal((await fetch(base + path)).status, 404, path)
  }
  assert.equal(await (await fetch(base + '/api/kreeproxy/api/nodes')).text(), 'proxy:/api/nodes')
  assert.equal(await (await fetch(base + '/api/kreepai/api/v1/status')).text(), 'ai:/api/v1/status')
  assert.equal(await (await fetch(base + '/v1/models')).text(), 'ai:/v1/models')
  const callback = await fetch(base + '/api/auth/oauth2/callback?state=synthetic', { redirect: 'manual' })
  assert.equal(callback.status, 307)
  assert.equal(callback.headers.get('location'), '/api/kreeproxy/api/auth/oauth2/callback?state=synthetic')
})
