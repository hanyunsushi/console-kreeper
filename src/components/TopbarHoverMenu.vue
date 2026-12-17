<template>
  <div
    ref="rootRef"
    class="topbar-hover-menu"
    @pointerenter="handleTriggerEnter"
    @pointerleave="handlePointerLeave"
    @focusin="handleTriggerEnter"
    @click.capture="handleTriggerClick"
    @focusout="handleFocusOut"
    @keydown.esc="closeMenu"
  >
    <!-- 下拉选择菜单 / 悬浮下拉菜单：文字区悬浮、箭头区点击，分别提供不同选项的菜单，始终互斥。 -->
    <div v-if="props.splitLabel" class="topbar-split-trigger" role="group" :aria-label="props.splitLabel">
      <button
        type="button"
        class="topbar-split-label"
        aria-haspopup="menu"
        :aria-expanded="props.open && splitMode === 'hover'"
        @pointerenter="openSplitHover"
        @focus="openSplitHover"
        @click="openSplitHover"
      >{{ props.splitLabel }}</button>
      <span class="topbar-trigger-divider" aria-hidden="true" />
      <button
        type="button"
        class="topbar-split-toggle"
        :aria-label="`${props.splitLabel}菜单`"
        aria-haspopup="menu"
        :aria-expanded="props.open && splitMode === 'click'"
        @click="toggleSplitClick"
      >
        <span class="topbar-trigger-chevron" :class="{ 'is-open': props.open && splitMode === 'click' }" aria-hidden="true" />
      </button>
    </div>
    <slot v-else name="trigger" :open="props.open" :filled="props.open && triggerActivated" />
    <FloatingPanel ref="panelRef" :open="props.open" :owner="rootRef" :anchor="anchor"
      :bridge="splitMode !== 'click' && props.trigger !== 'click'" role="menu"
      :label="props.splitLabel ? `${props.splitLabel} · ${splitMode === 'hover' ? '悬浮菜单' : '点击菜单'}` : undefined"
      @dismiss="closeMenu" @escape="handleMenuEscape" @focusout="handleFocusOut" @leave="handlePointerLeave">
      <template v-for="option in menuOptions" :key="String(option.key)">
        <div v-if="option.type === 'divider'" class="topbar-hover-menu-divider" role="separator" />
        <button v-else type="button" class="topbar-hover-menu-option" role="menuitem" @click="selectOption(String(option.key))">
          <component :is="option.icon" v-if="option.icon" class="topbar-hover-menu-option-icon" aria-hidden="true" />
          <span>{{ option.label }}</span>
        </button>
      </template>
    </FloatingPanel>
  </div>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue'
import FloatingPanel from './FloatingPanel.vue'

export interface TopbarHoverMenuOption {
  label?: string
  key: string
  type?: string
  icon?: unknown
}

const props = withDefaults(defineProps<{
  options: TopbarHoverMenuOption[]
  open: boolean
  splitLabel?: string
  hoverOptions?: TopbarHoverMenuOption[]
  trigger?: 'hover' | 'click'
}>(), {})
const emit = defineEmits<{ open: []; close: []; select: [key: string] }>()

const rootRef = ref<HTMLElement | null>(null)
const panelRef = ref<InstanceType<typeof FloatingPanel> | null>(null)
const splitMode = ref<'hover' | 'click' | null>(null)
const triggerActivated = ref(false)
const menuOptions = computed(() => props.splitLabel && splitMode.value === 'hover'
  ? props.hoverOptions ?? []
  : props.options)
const anchor = computed(() => props.splitLabel
  ? rootRef.value?.querySelector<HTMLElement>(splitMode.value === 'hover' ? '.topbar-split-label' : '.topbar-split-toggle') ?? null
  : rootRef.value)

function inside(node: Node | null) {
  return !!node && (rootRef.value?.contains(node) || panelRef.value?.contains(node))
}
function openMenu() {
  emit('open')
}

function closeMenu() {
  splitMode.value = null
  emit('close')
}

function handleTriggerEnter() {
  if (!props.splitLabel && props.trigger !== 'click') openMenu()
}

// 悬浮下拉菜单 / 卡片SVG：点击（含原生键盘激活）才填充；面板选项不重开触发器。
function handleTriggerClick(event: MouseEvent) {
  if (props.splitLabel || panelRef.value?.contains(event.target as Node)) return
  if (!(event.target instanceof Element) || !event.target.closest('button, [role="button"]')) return
  if (props.trigger === 'click' && props.open) { closeMenu(); return }
  triggerActivated.value = true
  openMenu()
}

function openSplitHover(event?: PointerEvent | FocusEvent | MouseEvent) {
  if (event && 'pointerType' in event && event.pointerType === 'touch') return
  splitMode.value = 'hover'
  openMenu()
}

function toggleSplitClick() {
  if (props.open && splitMode.value === 'click') {
    closeMenu()
    return
  }
  splitMode.value = 'click'
  openMenu()
}

function handlePointerLeave(event: PointerEvent) {
  if (splitMode.value !== 'click' && props.trigger !== 'click' && !inside(event.relatedTarget as Node | null)) closeMenu()
}

function handleMenuEscape() {
  const target = props.splitLabel ? anchor.value : rootRef.value?.querySelector<HTMLElement>('button, [tabindex]')
  target?.focus()
  closeMenu()
}

function handleFocusOut(event: FocusEvent) {
  if (props.open && !inside(event.relatedTarget as Node | null)) closeMenu()
}

function selectOption(key: string) {
  emit('select', key)
}

watch(() => props.open, open => {
  if (!open) {
    triggerActivated.value = false
    splitMode.value = null
  }
})
</script>
