import test from 'node:test'
import assert from 'node:assert/strict'
import { authEntryPath } from '../src/apps/auth-entry.ts'
import { qingzhouCallbackHandoff } from '../scripts/auth-callback.mjs'

test('original authentication callbacks preserve query and token fragments within the correct application', () => {
  assert.equal(authEntryPath(new URL('https://console.test/#/oauth2/callback?bound=1')), '/kreeproxy/oauth2/callback?bound=1')
  assert.equal(authEntryPath(new URL('https://console.test/auth/oidc/callback?state=synthetic%2Fvalue#token=synthetic')), '/kreepai/auth/oidc/callback?state=synthetic%2Fvalue#token=synthetic')
  assert.equal(authEntryPath(new URL('https://console.test/reset-password?token=synthetic')), '/kreepai/reset-password?token=synthetic')
  for (const path of ['/kreepai/admin', '/auth/arbitrary', '/#//evil.test', '/#/oauth2/callback-other']) {
    assert.equal(authEntryPath(new URL('https://console.test'+path)), null)
  }
})

test('Qingzhou callback reaches its Cookie namespace without consuming or redirecting externally supplied state', () => {
  let status, headers, next = false
  const res = { writeHead(s, h) { status=s;headers=h;return this }, end() {} }
  qingzhouCallbackHandoff({ method:'GET', url:'/api/auth/oauth2/callback?state=synthetic%2Fx&code=synthetic&next=https://evil.test' }, res, () => { next=true })
  assert.equal(status,307)
  assert.equal(headers.Location,'/api/kreeproxy/api/auth/oauth2/callback?state=synthetic%2Fx&code=synthetic&next=https://evil.test')
  assert.equal(headers['Cache-Control'],'no-store')
  assert.equal(headers['Referrer-Policy'],'no-referrer')
  assert.equal(next,false)
  qingzhouCallbackHandoff({ method:'GET', url:'/api/auth/other' }, res, () => { next=true })
  assert.equal(next,true)
  qingzhouCallbackHandoff({ method:'POST', url:'/api/auth/oauth2/callback' }, res, () => {})
  assert.equal(status,405)
})
