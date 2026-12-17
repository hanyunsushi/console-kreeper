<script setup lang="ts">
import { computed, ref, useId } from 'vue'
import FloatingPanel from './FloatingPanel.vue'

const props = withDefaults(defineProps<{ show?: boolean; kind?: 'popover' | 'tooltip'; label?: string }>(), { show: undefined })
const emit = defineEmits<{ 'update:show': [show: boolean] }>()
const local = ref(false), root = ref<HTMLElement | null>(null)
const panel = ref<InstanceType<typeof FloatingPanel> | null>(null)
const id = useId()
const open = computed(() => props.show ?? local.value)
function setOpen(value: boolean) {
  if (open.value === value) return
  local.value = value
  emit('update:show', value)
}
function leave(event: FocusEvent | PointerEvent) {
  const to = event.relatedTarget as Node | null
  if (!to || (!root.value?.contains(to) && !panel.value?.contains(to))) setOpen(false)
}
function esc(event: KeyboardEvent) {
  if (!open.value) return
  event.stopPropagation()
  if (panel.value?.contains(root.value?.ownerDocument.activeElement ?? null)) {
    root.value?.querySelector<HTMLElement>('button,[tabindex]')?.focus()
  }
  setOpen(false)
}
const triggerAttrs = computed(() => props.kind === 'tooltip'
  ? { 'aria-describedby': open.value ? id : undefined }
  : { 'aria-controls': open.value ? id : undefined, 'aria-expanded': open.value })
</script>

<template>
  <!-- 浮层和反馈：普通 Popover 内容和非交互 Tooltip 使用同一套定位，不绘制箭头。 -->
  <span ref="root" class="kf-popover-anchor"
    @click="!panel?.contains($event.target as Node) && setOpen(kind === 'tooltip' || !open)"
    @pointerenter="kind === 'tooltip' && $event.pointerType !== 'touch' && setOpen(true)"
    @pointerleave="kind === 'tooltip' && leave($event)"
    @focusin="kind === 'tooltip' && setOpen(true)" @focusout="leave"
    @keydown.esc="esc">
    <slot name="trigger" :attributes="triggerAttrs" />
    <FloatingPanel ref="panel" :anchor="root" :owner="root" :open="open" :id="id" :kind="kind || 'popover'"
      :role="kind === 'tooltip' ? 'tooltip' : 'region'" :label="label" :bridge="kind === 'tooltip'"
      @dismiss="setOpen(false)" @escape="esc" @focusout="leave" @leave="kind === 'tooltip' && leave($event)">
      <slot />
    </FloatingPanel>
  </span>
</template>

<style scoped>
.kf-popover-anchor { display: inline-flex; align-items: center; max-width: 100%; }
</style>
