<template>
  <!-- 加载反馈：点阵放在正文门控之外，慢字体准备期间保持可见。 -->
  <Teleport to="body"><DotMatrixLoader v-if="pageLoading" class="page-loading-indicator" :style="loadingPosition" label="正在加载控制台首页" /></Teleport>
  <!-- 展示信息模块：Console 自有首页，项目入口不读取或改变子应用身份。 -->
  <!-- 组件绘制动画：首次渲染先门控正文，字体就绪后按原 Shift5 时序揭示；不影响常驻导航。 -->
  <section ref="homeRoot" class="console-home" :class="{ 'qz-shift5-enter-pending': preparing }" aria-labelledby="console-home-title">
    <h1 id="console-home-title" data-shift5-block data-shift5-title>Kreeper Console</h1>
    <p class="console-home-intro" data-shift5-block data-shift5-title>选择项目，开始使用。</p>
    <div class="console-home-projects">
      <!-- 可跳转展示卡片：页面中的一级浅灰模块，与侧栏共用项目图形选型。 -->
      <RouterLink v-for="project in projects" :key="project.key" :to="project.defaultPath" class="console-home-project" data-shift5-block>
        <!-- 卡片SVG：常态中性，悬浮/键盘焦点与侧栏使用同一高亮色。 -->
        <span class="console-home-project-icon" aria-hidden="true"><component :is="project.icon" /></span>
        <h2>{{ project.label }}</h2>
        <p>{{ project.caption }}</p>
        <span class="console-home-project-open">打开项目 <span aria-hidden="true">→</span></span>
      </RouterLink>
    </div>
  </section>
</template>

<script setup lang="ts">
import { onMounted, onBeforeUnmount, ref } from 'vue'
import { RouterLink } from 'vue-router'
import { projects } from '@/apps/projects'
import DotMatrixLoader from '@/components/DotMatrixLoader.vue'
import { beginPageLoad, cancelPageLoad, pageLoading, usePageLoadingPosition } from '@/utils/page-loading'
import { prepareShift5Route, resetShift5Transition, runShift5Enter } from '@/utils/shift5'

const homeRoot = ref<HTMLElement | null>(null)
const loadingPosition = usePageLoadingPosition(() => homeRoot.value?.closest<HTMLElement>('.layout-content') ?? null)
const preparing = ref(true)
let loadToken = 0
onMounted(() => {
  const target = homeRoot.value?.closest<HTMLElement>('.route-page-shell') ?? homeRoot.value
  loadToken = beginPageLoad(target)
  prepareShift5Route('content')
  void runShift5Enter(target)
  // 组件绘制动画：原流程已同步接管 route-page-shell 门控，移交首帧隐藏后再由它统一揭示。
  preparing.value = false
})
onBeforeUnmount(() => {
  resetShift5Transition()
  cancelPageLoad(loadToken)
})
</script>

<style scoped>
/* 展示信息模块：页面白底、透明布局，标题使用既有页面刻度与品牌字体。 */
.console-home { min-width: 0; container: console-home / inline-size; }
.console-home h1 { margin: 0 0 5px; font: 650 24px/30px var(--ff-heading); }
.console-home-intro { margin: 0 0 20px; color: var(--text-2); font: 400 14px/20px var(--ff-body); }
.console-home-projects { display: grid; grid-template-columns: repeat(2, minmax(0, 1fr)); gap: 12px; }
/* 可跳转展示卡片 / 悬浮效果：窄横卡保留一级250浅灰及原阴影，图标/两行说明/箭头共用一行。 */
.console-home-project { display: grid; grid-template-columns: 24px minmax(0, 1fr) auto; column-gap: 12px; row-gap: 4px; align-content: center; align-items: center; min-width: 0; min-height: 84px; padding: 16px; border: 0; border-radius: 18px; background: var(--card); color: var(--text); text-decoration: none; overflow-wrap: anywhere; box-shadow: none; transition: box-shadow var(--button-hover-duration) var(--button-hover-easing); }
.console-home-project:hover, .console-home-project:focus-visible { background: var(--card); color: var(--text); box-shadow: var(--shadow-card-hover); }
.console-home-project:focus-visible { outline: 2px solid var(--accent); outline-offset: 2px; }
.console-home-project:active { background: var(--card); }
.console-home-project h2 { grid-column: 2; margin: 0; font: 500 16px/20px var(--ff-heading); }
.console-home-project p { grid-column: 2; margin: 0; color: var(--text-2); font: 400 12px/16px var(--ff-body); }
.console-home-project-open { grid-column: 3; grid-row: 1 / 3; color: var(--text-2); font: 400 12px/16px var(--ff-body); white-space: nowrap; transition: color var(--button-hover-duration) var(--button-hover-easing); }
.console-home-project:hover .console-home-project-open, .console-home-project:focus-visible .console-home-project-open { color: var(--accent); }
/* 卡片SVG：中性前景、透明背景，直接使用已有图标渲染函数。 */
.console-home-project-icon { grid-row: 1 / 3; display: grid; place-items: center; width: 24px; height: 24px; color: var(--text-2); font-size: 24px; transition: color var(--button-hover-duration) var(--button-hover-easing); }
.console-home-project:hover .console-home-project-icon, .console-home-project:focus-visible .console-home-project-icon { color: var(--accent); }
@media (max-width: 768px) { .console-home h1 { font-size: 20px; line-height: 24px; } }
@container console-home (max-width: 640px) { .console-home-projects { grid-template-columns: 1fr; } }
@media (max-width: 640px) { .console-home-projects { gap: 10px; } .console-home-project { padding: 14px; } }
/* 悬浮效果 / 组件绘制动画：低动态直接到有效终态，不以整体禁用影响其他应用。 */
@media (prefers-reduced-motion: reduce) { .console-home-project, .console-home-project-open, .console-home-project-icon { transition: none; } }
</style>
