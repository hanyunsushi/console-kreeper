import test from 'node:test'
import assert from 'node:assert/strict'
import { createHash } from 'node:crypto'
import data from '../src/features/console-anatomy/generated/data.json' with { type: 'json' }
import { circleRing, cylinder, prepareExtrusion } from '../src/features/console-anatomy/kit/iso-kit.mjs'
import { demonstration } from '../src/features/console-anatomy/motion.mjs'

test('stretching parts retain every face throughout the motion so their SVG nodes can be reused', () => {
  const topology = paths => Object.fromEntries(Object.entries(paths).map(([key, value]) =>
    [key, Array.isArray(value) ? value.map(Boolean) : Boolean(value)]))
  const parts = data.geometry.items.filter(item => item.stretch)
  assert.ok(parts.length > 0)
  for (const item of parts) {
    const r = item.stretch
    let initial
    for (let step = 0; step <= 20; step++) {
      const value = step / 20, height = r.h + r.travel * value
      assert.ok(height > 0, `part ${item.id} must keep a positive height`)
      const faces = topology(cylinder(r.x, r.y, r.r, r.down ? r.z - r.travel * value : r.z,
        height, data.geometry.P, 24, .2))
      initial ??= faces
      assert.deepEqual(faces, initial, `part ${item.id} changed its SVG face roles at ${value}`)
    }
  }
})

test('prepared stretching paths retain the original geometry bytes through the full phase', () => {
  const parts = data.geometry.items.filter(item => item.stretch).map(item => {
    const r = item.stretch
    return { ...item, render: prepareExtrusion(circleRing(r.x, r.y, r.r, 24), data.geometry.P,
      { convex: true, bevel: .2 }) }
  })
  const digest = createHash('sha256')
  for (let frame = 0; frame <= 240; frame++) {
    const state = demonstration(frame / 240).s
    for (const item of parts) {
      const r = item.stretch, value = state[item.ride] || 0
      digest.update(JSON.stringify(item.render(r.down ? r.z - r.travel * value : r.z,
        r.h + r.travel * value)))
    }
  }
  // Captured from the original uncached extrusion, including face order and decimal precision.
  assert.equal(digest.digest('hex'), 'e62d4c1e5288f55b0453908de9af0000b9c5fa92e5147ddd2ddb95ec81f85290')
})

test('prepared extrusion keeps original empty, reversed, concave and alternate-camera paths', () => {
  const digest = createHash('sha256')
  for (const projection of [{ origin: [0, 0], scale: 1 },
    { origin: [14, -9], scale: 2, azimuth: 35, elevation: 44 }]) {
    for (const ring of [circleRing(0, 0, 3, 24), [[0, 0], [0, 4], [2, 2], [4, 4], [4, 0]]]) {
      const renderers = [true, false].flatMap(convex => [0, .2]
        .map(bevel => prepareExtrusion(ring, projection, { convex, bevel })))
      for (const height of [-1, 0, 1, 12]) {
        for (const render of renderers) digest.update(JSON.stringify(render(3, height)))
      }
    }
  }
  assert.equal(digest.digest('hex'), 'ab1c4e519d6e5ee40f2e1a667fea09207d9f94dc42df87e42343ce78c742710d')
})
