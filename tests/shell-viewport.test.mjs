import test from 'node:test'
import assert from 'node:assert/strict'
import { shellVisualViewport } from '../src/utils/shell-viewport.ts'

test('standalone chrome uses visual top and bottom, not the document scroll offset', () => {
  const viewport = { offsetTop: 18, width: 844, height: 350, scale: 1, pageTop: 428 }
  assert.deepEqual(shellVisualViewport(viewport, 844, 390), { top: 18, height: 350, bottomGap: 22 })
  assert.deepEqual(shellVisualViewport({ ...viewport, pageTop: 698 }, 844, 390), {
    top: 18, height: 350, bottomGap: 22,
  })
  assert.deepEqual(shellVisualViewport({ ...viewport, offsetTop: 22 }, 844, 390), {
    top: 22, height: 350, bottomGap: 18,
  })
})

test('a delayed orientation sample and pinch zoom cannot change the fixed layout', () => {
  const portrait = { offsetTop: 0, width: 390, height: 844, scale: 1 }
  assert.equal(shellVisualViewport(portrait, 844, 390), null)
  assert.equal(shellVisualViewport({ ...portrait, scale: 2 }, 390, 844), null)
  assert.equal(shellVisualViewport({ ...portrait, height: 0 }, 390, 844), null)
  assert.deepEqual(shellVisualViewport({ ...portrait, offsetTop: -4 }, 390, 844), {
    top: 0, height: 844, bottomGap: 0,
  })
})
