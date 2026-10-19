import test from 'node:test'
import assert from 'node:assert/strict'
import { createServer, request } from 'node:http'
import { once } from 'node:events'
import { createServer as createViteServer } from 'vite'
import { consoleAuthProxyOptions } from '../scripts/oidc-proxy.mjs'

test('Console proxy preserves Host and proof cookies and scopes AI authentication cookies', async t => {
  const upstream = createServer((req, res) => {
    assert.equal(req.headers.host, 'console.kreeper.cc')
    const cookies = req.url.startsWith('/api/auth/')
      ? ['__Host-qz_oauth_synthetic=proof; Path=/; Secure; HttpOnly; SameSite=Lax', 'qz_token=session; Path=/api/kreeproxy/; Secure; HttpOnly']
      : ['oidc_oauth_state=state; Path=/api/v1/auth/oauth/oidc; Secure; HttpOnly', 'oauth_pending_session=pending; Path=/api/v1/auth/oauth; Secure; HttpOnly', 'refresh_token=; Path=/api/v1/auth; Max-Age=0; Secure; HttpOnly']
    res.writeHead(200, { 'Set-Cookie': cookies, 'Content-Type': 'application/json' }).end('{}')
  })
  upstream.listen(0, '127.0.0.1')
  await once(upstream, 'listening')
  t.after(() => new Promise(resolve => upstream.close(resolve)))
  const origin = `http://127.0.0.1:${upstream.address().port}`
  const vite = await createViteServer({
      configFile: false,
      logLevel: 'silent',
      optimizeDeps: { noDiscovery: true, include: [] },
      server: {
        middlewareMode: true, allowedHosts: ['console.kreeper.cc'],
        proxy: Object.fromEntries(['kreeproxy', 'kreepai'].map(project => [`/api/${project}`, {
          target: origin, ...consoleAuthProxyOptions(project), rewrite: path => path.replace(`/api/${project}`, ''),
        }])),
      },
    })
  t.after(() => vite.close())
  const host = createServer(vite.middlewares)
  host.listen(0, '127.0.0.1')
  await once(host, 'listening')
  t.after(() => new Promise(resolve => host.close(resolve)))
  const fetchCookies = path => new Promise((resolve, reject) => {
    request({ host: '127.0.0.1', port: host.address().port, path, headers: { Host: 'console.kreeper.cc' }, agent: false }, res => {
      res.resume()
      res.on('end', () => resolve(res.headers['set-cookie']))
    }).on('error', reject).end()
  })
  const qz = await fetchCookies('/api/kreeproxy/api/auth/oauth2/start')
  assert.match(qz[0], /^__Host-.*; Path=\/; Secure; HttpOnly/)
  assert.match(qz[1], /; Path=\/api\/kreeproxy\//)
  const ai = await fetchCookies('/api/kreepai/api/v1/auth/oauth/oidc/start')
  assert.match(ai[0], /; Path=\/api\/kreepai\/api\/v1\/auth\/oauth\/oidc;/)
  assert.match(ai[1], /; Path=\/api\/kreepai\/api\/v1\/auth\/oauth;/)
  assert.match(ai[2], /; Path=\/api\/kreepai\/api\/v1\/auth; Max-Age=0;/)
})
