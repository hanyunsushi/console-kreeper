<script setup lang="ts">
import { ref, watchPostEffect } from 'vue'
import { placeFloatingPanel } from '../utils/floating-placement'

const props = withDefaults(defineProps<{
  anchor: HTMLElement | null; owner: HTMLElement | null; open: boolean; kind?: 'menu' | 'popover' | 'tooltip'
  bridge?: boolean; matchWidth?: boolean; role?: string; id?: string; label?: string
}>(), { kind: 'menu' })
const emit = defineEmits<{ dismiss: []; escape: [event: KeyboardEvent]; focusout: [event: FocusEvent]; leave: [event: PointerEvent] }>()
const layer = ref<HTMLElement | null>(null)
const surface = ref<HTMLElement | null>(null)
const content = ref<HTMLElement | null>(null)
const style = ref<Record<string, string>>({})
const bridgeStyle = ref<Record<string, string>>({})
const placement = ref('bottom-center')
const ready = ref(false)
const openingSide = ref('bottom')
const native = typeof HTMLElement !== 'undefined' && typeof HTMLElement.prototype.showPopover === 'function'

watchPostEffect(onCleanup => {
  const anchor = props.anchor, owner = props.owner, el = layer.value, panel = surface.value, inner = content.value
  if (!props.open || !anchor || !owner || !el || !panel || !inner) return
  if (native && !el.matches(':popover-open')) el.showPopover()

  const visual = window.visualViewport
  const doc = anchor.ownerDocument
  let frame: number | null = null
  function position() {
    frame = null
    if (!anchor!.isConnected || !anchor!.getClientRects().length) { emit('dismiss'); return }
    const a = anchor!.getBoundingClientRect()
    const left = visual?.offsetLeft ?? 0, top = visual?.offsetTop ?? 0
    const width = Math.min(doc.documentElement.clientWidth, visual?.width ?? Infinity)
    const height = visual?.height ?? doc.documentElement.clientHeight
    const viewport = { left, top, right: left + width, bottom: top + height }
    if (a.bottom <= top || a.top >= viewport.bottom || a.right <= left || a.left >= viewport.right) {
      emit('dismiss')
      return
    }
    const maxWidth = Math.max(0, width - 16)
    // 先限制宽度，让长内容真实换行；用内部自然高度计算，不受上一次限高或入场动画影响。
    el!.style.maxWidth = maxWidth + 'px'
    el!.style.minWidth = (props.matchWidth ? Math.min(a.width, maxWidth) : 0) + 'px'
    const w = el!.getBoundingClientRect().width
    const h = inner!.getBoundingClientRect().height + panel!.offsetHeight - panel!.clientHeight
    const p = placeFloatingPanel(a, viewport, w, h)
    if (maxWidth === 0 || p.maxHeight < 2) { emit('dismiss'); return }
    if (!el!.classList.contains('is-ready')) openingSide.value = p.side
    placement.value = p.side + '-' + p.align
    style.value = {
      left: p.left + 'px', top: p.top + 'px', maxWidth: el!.style.maxWidth, minWidth: el!.style.minWidth,
      '--kf-panel-max-height': p.maxHeight + 'px',
    }
    if (props.bridge) {
      const bridgeLeft = Math.max(viewport.left, Math.min(a.left, p.left))
      const bridgeRight = Math.min(viewport.right, Math.max(a.right, p.left + w))
      bridgeStyle.value = { left: bridgeLeft - p.left + 'px', width: bridgeRight - bridgeLeft + 'px', height: p.gap + 'px' }
    }
    ready.value = true
  }
  function schedule() {
    if (frame === null) frame = requestAnimationFrame(position)
  }
  function outside(event: PointerEvent) {
    if (event.target instanceof Node && !owner!.contains(event.target) && !el!.contains(event.target)) emit('dismiss')
  }
  const observer = new ResizeObserver(schedule)
  observer.observe(anchor)
  observer.observe(inner)
  window.addEventListener('scroll', schedule, { capture: true, passive: true })
  window.addEventListener('resize', schedule)
  visual?.addEventListener('resize', schedule)
  visual?.addEventListener('scroll', schedule)
  doc.addEventListener('pointerdown', outside, true)
  // 绘制前定位，上方空间判断使用完整面板，不让动画中的短面板误判。
  position()
  onCleanup(() => {
    const closing = !props.open || !el.isConnected || !props.anchor
    if (closing) {
      ready.value = false
      if (native && el.matches(':popover-open')) el.hidePopover()
    }
    observer.disconnect()
    if (frame !== null) cancelAnimationFrame(frame)
    window.removeEventListener('scroll', schedule, true)
    window.removeEventListener('resize', schedule)
    visual?.removeEventListener('resize', schedule)
    visual?.removeEventListener('scroll', schedule)
    doc.removeEventListener('pointerdown', outside, true)
  })
})
function reveal(id: string) {
  const panel = surface.value, row = panel?.ownerDocument.getElementById(id)
  if (!panel || !row || !panel.contains(row)) return
  const r = row.getBoundingClientRect(), box = panel.getBoundingClientRect()
  if (r.bottom > box.bottom) panel.scrollTop += r.bottom - box.bottom + 1
  else if (r.top < box.top) panel.scrollTop -= box.top - r.top + 1
}
function escape(event: KeyboardEvent) {
  event.stopPropagation()
  emit('escape', event)
}
defineExpose({ contains: (node: Node | null) => !!node && !!layer.value?.contains(node), reveal })
</script>

<template>
  <!-- 浮层和反馈：浏览器顶层只负责摆脱裁切；触发、样式与避让均由共享组件负责。 -->
  <Teleport to="body" :disabled="native">
    <div v-if="open" ref="layer" class="kf-floating-layer" :popover="native ? 'manual' : undefined"
      :class="{ 'is-ready': ready }" :style="style" :data-placement="placement" :data-opening-side="openingSide"
      @pointerleave="emit('leave', $event)" @focusout="emit('focusout', $event)" @keydown.esc="escape">
      <span v-if="bridge" class="kf-floating-bridge" :style="bridgeStyle" aria-hidden="true" />
      <div :id="id" ref="surface" class="kf-floating-surface" :class="'kf-floating-' + kind" :role="role" :aria-label="label">
        <div ref="content" class="kf-floating-content"><slot /></div>
      </div>
    </div>
  </Teleport>
</template>

<style scoped>
/* 下拉选择菜单 / 悬浮下拉菜单 / 浮层和反馈：固定定位、尺寸封顶，只有面板滚动。 */
.kf-floating-layer {
  position: fixed; inset: auto; z-index: 3100; width: max-content; margin: 0; padding: 0;
  overflow: visible; border: 0; background: transparent; color: var(--text);
  text-align: start; visibility: hidden;
}
.kf-floating-layer.is-ready { visibility: visible; }
.kf-floating-bridge { position: absolute; bottom: 100%; display: block; }
.kf-floating-layer[data-placement^="top-"] .kf-floating-bridge { bottom: auto; top: 100%; }
.kf-floating-surface {
  box-sizing: border-box; max-height: var(--kf-panel-max-height);
  overflow: auto; overscroll-behavior: contain; overflow-wrap: anywhere;
  background: var(--card); border: 1px solid var(--border); border-radius: 18px;
  box-shadow: var(--shadow-flyout);
}
.kf-floating-menu { border-radius: 16px; box-shadow: 0 4px 24px rgba(0,0,0,.05); background: var(--bg); }
.kf-floating-content { display: flow-root; padding: 12px; }
.kf-floating-menu > .kf-floating-content { display: grid; gap: 2px; }
.kf-floating-tooltip { background: var(--text); color: white; border: 0; }
.kf-floating-tooltip > .kf-floating-content { padding: 8px 12px; }
@media (prefers-reduced-motion: no-preference) {
  .is-ready > .kf-floating-surface { animation: kf-floating-fade 300ms cubic-bezier(.77,0,.175,1) both; }
  .is-ready > .kf-floating-menu > .kf-floating-content { animation: kf-floating-reveal-down 200ms cubic-bezier(.77,0,.175,1) backwards; }
  .is-ready[data-opening-side="top"] > .kf-floating-menu > .kf-floating-content { animation-name: kf-floating-reveal-up; }
}
@keyframes kf-floating-fade { from { opacity: 0; } to { opacity: 1; } }
@keyframes kf-floating-reveal-down { from { clip-path: inset(0 0 100%); } to { clip-path: inset(0); } }
@keyframes kf-floating-reveal-up { from { clip-path: inset(100% 0 0); } to { clip-path: inset(0); } }
</style>
