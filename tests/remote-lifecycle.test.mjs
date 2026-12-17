import test from 'node:test'
import assert from 'node:assert/strict'
import { childPathFromRoute, pageKeyFromRoute, hostPathFromChild, canonicalProjectPath } from '../src/apps/routes.ts'
import { beginPageWait, enqueueRemoteOperation, waitForRemoteAssets } from '../src/apps/remote-lifecycle.ts'
import { waitForFontLoads } from '../src/utils/content-fonts.ts'

test('both namespaces retain nested paths, query strings, fragments and correct default pages', () => {
  for (const [project, child] of [['kreeproxy', '/admin/nodes'], ['kreepai', '/admin/accounts']]) {
    const path = `${child}?page=2&search=a%2Fb#details`
    assert.equal(childPathFromRoute(project, hostPathFromChild(project, path)), path)
    assert.equal(pageKeyFromRoute(project, hostPathFromChild(project, path)), child.slice(1))
  }
  assert.equal(childPathFromRoute('kreepai', '/kreepai'), '/home')
  assert.equal(childPathFromRoute('kreeproxy', '/kreeproxy?tab=1'), '/?tab=1')
  assert.throws(() => childPathFromRoute('kreepai', '/kreeproxy/admin'))
  assert.throws(() => hostPathFromChild('kreepai', '//example.com'))
})

test('rapid switches serialize teardown and remain usable after failed mounts', async () => {
  const events = []
  const one = enqueueRemoteOperation(async () => { events.push('mount A'); await new Promise(resolve => setTimeout(resolve, 5)); events.push('dispose A') })
  const two = enqueueRemoteOperation(() => { events.push('mount B'); throw new Error('offline') })
  const three = enqueueRemoteOperation(() => events.push('mount C'))
  await one
  await assert.rejects(two, /offline/)
  await three
  assert.deepEqual(events, ['mount A', 'dispose A', 'mount B', 'mount C'])
})

test('only the project segment is normalized, preserving the child URL', () => {
  const suffix = '/Audit/Resource?next=a%2Fb#Details'
  assert.equal(canonicalProjectPath('/OpenStock' + suffix), '/openstock' + suffix)
  assert.equal(canonicalProjectPath('/openstock' + suffix), '/openstock' + suffix)
  assert.equal(canonicalProjectPath('/OpenStockElsewhere' + suffix), '/OpenStockElsewhere' + suffix)
})

test('font readiness finishes normally, on navigation abort, or on the fallback timeout', async () => {
  let finish
  const fonts = new Promise(resolve => { finish = resolve })
  let revealed = false
  const reveal = waitForFontLoads(fonts).then(() => { revealed = true })
  await Promise.resolve()
  assert.equal(revealed, false)
  finish()
  await reveal
  assert.equal(revealed, true)
  const pending = new Promise(() => {})
  const navigation = new AbortController()
  const cancelled = waitForFontLoads(pending, navigation.signal)
  navigation.abort()
  await cancelled
  await waitForFontLoads(pending, navigation.signal)
  await waitForFontLoads(pending, undefined, 5)
})

test('abandoning or timing out on asset loading does not block another mount', async () => {
  const abandoned = new AbortController()
  const pending = new Promise(() => {})
  const waiter = waitForRemoteAssets(pending, abandoned.signal)
  const mount = enqueueRemoteOperation(() => 'next project')
  abandoned.abort()
  await assert.rejects(waiter, /已取消/)
  assert.equal(await mount, 'next project')
  await assert.rejects(waitForRemoteAssets(pending, new AbortController().signal, 5), /超时/)
})

test('one route loader survives overlapping waits, duplicate release and stale retry cleanup', () => {
  const pending = new Set()
  const first = beginPageWait(pending)
  const second = beginPageWait(pending)
  first()
  first()
  assert.equal(pending.size, 1)
  pending.clear()
  const retry = beginPageWait(pending)
  second()
  assert.equal(pending.size, 1)
  retry()
  assert.equal(pending.size, 0)
})
