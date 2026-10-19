import test from 'node:test'
import assert from 'node:assert/strict'
import { childPathFromRoute, pageKeyFromRoute, hostPathFromChild } from '../src/apps/routes.ts'
import { enqueueRemoteOperation } from '../src/apps/remote-lifecycle.ts'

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
