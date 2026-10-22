<script setup lang="ts">
// 品牌标识 / 数字展示 / 浮层和反馈：独立版本触发器，只展示原应用核验的版本与更新状态。
import { NPopover } from 'naive-ui'
import RefreshButton from './RefreshButton.vue'
import type { ConsoleVersionStatus } from '@/contracts/microfrontend'
defineProps<{ version: string; label?: string; status?: ConsoleVersionStatus; updateAvailable?: boolean; canCheck?: boolean }>()
const emit = defineEmits<{ check: [] }>()
</script>
<template>
 <n-popover trigger="click" placement="bottom-start" :show-arrow="false" @update:show="value => value && canCheck && emit('check')">
  <template #trigger><button type="button" class="project-version-trigger" aria-label="项目版本与更新提示">{{ version || '—' }}<span v-if="updateAvailable || status?.state === 'available'" class="version-update-dot" aria-label="有新版本" /></button></template>
  <section class="project-version-panel" aria-label="版本信息">
   <div class="project-version-heading"><strong>{{ label || 'Console' }}</strong><RefreshButton v-if="canCheck" label="检查更新" :loading="status?.state === 'checking'" @refresh="emit('check')" /></div>
   <p>当前版本 <span>{{ version || '—' }}</span></p>
   <p v-if="status?.latest">最新版本 <span>{{ status.latest }}</span></p>
   <p role="status">{{ status?.state === 'checking' ? '正在检查更新' : status?.state === 'available' ? '有新版本可用，请前往原项目的更新管理页面查看。' : status?.state === 'current' ? '当前已是最新版本' : status?.state === 'error' ? '暂时无法检查更新，可稍后重试。' : canCheck ? '点击刷新检查更新' : '更新信息由项目管理员查看' }}</p>
  </section>
 </n-popover>
</template>
<style scoped>
/* 普通按钮 / 品牌标识：右下独立命中区，不包含在首页链接中。 */
.project-version-trigger { display:inline-flex; align-items:center; gap:4px; padding:0; border:0; border-radius:0; color:var(--text-3); background:transparent; font:400 10px/12px var(--ff-body); letter-spacing:0; cursor:pointer; max-width:100%; white-space:nowrap; overflow:hidden; text-overflow:ellipsis; }
.project-version-trigger:hover { color:var(--text); background:transparent; }
.project-version-trigger:focus-visible { outline:2px solid var(--accent); outline-offset:1px; }
.version-update-dot { width:6px; height:6px; border-radius:50%; background:var(--warn); }
.project-version-panel { width:min(270px,calc(100vw - 48px)); color:var(--text-2); }
.project-version-heading { display:flex; justify-content:space-between; align-items:center; gap:12px; }
.project-version-heading strong { font-size:13px; font-weight:500; }
.project-version-panel p { margin:10px 0 0; font-size:12px; line-height:1.6; overflow-wrap:anywhere; }
.project-version-panel p span { color:var(--text); }
@media(pointer:coarse) { .project-version-trigger { min-height:44px; padding-inline:8px; } }
</style>
