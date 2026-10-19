import test from 'node:test'
import assert from 'node:assert/strict'
import { once } from 'node:events'
import http from 'node:http'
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
