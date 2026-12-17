<script setup lang="ts">
import { computed, nextTick, ref, useId, watch } from 'vue'
import { NInput } from 'naive-ui'
import FloatingPanel from './FloatingPanel.vue'

const props = defineProps<{ value: string; options: readonly {label: string; value: string}[]; placeholder: string }>()
const emit = defineEmits<{ 'update:value': [value: string]; select: [value: string] }>()
const root = ref<HTMLElement | null>(null)
const panel = ref<InstanceType<typeof FloatingPanel> | null>(null)
const focused = ref(false), dismissed = ref(false), active = ref(0)
const open = computed(() => focused.value && !!props.value.trim() && !dismissed.value)
const id = useId()
function close() { dismissed.value = true }
function select(value: string) { close(); emit('select', value) }
watch(() => props.value, () => { active.value = 0; dismissed.value = false })
function keydown(event: KeyboardEvent) {
  if (event.isComposing || !props.value.trim()) return
  if (event.key === 'Escape' && open.value) {
    event.preventDefault(); event.stopPropagation(); close()
  } else if (props.options.length && (event.key === 'ArrowDown' || event.key === 'ArrowUp')) {
    event.preventDefault()
    if (dismissed.value) dismissed.value = false
    else active.value = Math.max(0, Math.min(props.options.length - 1, active.value + (event.key === 'ArrowDown' ? 1 : -1)))
    void nextTick(() => panel.value?.reveal(id + '-' + active.value))
  } else if (event.key === 'Enter' && open.value && props.options[active.value]) {
    event.preventDefault(); select(props.options[active.value].value)
  }
}
</script>

<template>
  <!-- 填写框 / 下拉选择菜单：保留输入框、过滤及无结果反馈，结果面板使用同一避让。 -->
  <div ref="root" @focusin="focused = true; dismissed = false" @focusout="focused = false" @keydown="keydown">
    <n-input :value="value" :placeholder="placeholder" @update:value="emit('update:value',$event)"
      :input-props="{ role: 'combobox', 'aria-label': placeholder, 'aria-autocomplete': 'list', 'aria-expanded': open,
        'aria-controls': open ? id : undefined, 'aria-activedescendant': open && options[active] ? id + '-' + active : undefined }" />
    <FloatingPanel ref="panel" :anchor="root" :owner="root" :open="open" :id="id" role="listbox" :label="placeholder" match-width @dismiss="close" @escape="close">
      <button v-for="(option, i) in options" :id="id + '-' + i" :key="id + '-' + i" type="button" role="option" tabindex="-1"
        class="topbar-hover-menu-option kf-search-option" :aria-selected="i === active"
        @pointermove="active = i" @pointerdown.prevent @click="select(option.value)">{{ option.label }}</button>
      <span v-if="!options.length" class="kf-search-empty" role="status">无结果</span>
    </FloatingPanel>
  </div>
</template>

<style scoped>
.kf-search-option { justify-content: flex-start; text-align: start; }
.kf-search-option[aria-selected="true"] { background: var(--card-hover); }
.kf-search-empty { padding: 8px 12px; text-align: center; color: var(--text-3); font: 400 13px/20px var(--ff-body); }
</style>
