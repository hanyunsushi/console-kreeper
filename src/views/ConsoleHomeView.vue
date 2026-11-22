<template>
  <!-- 加载反馈：沿用Host字体/Shift5准备期，导航和顶栏保持常驻。 -->
  <Teleport to="body"><DotMatrixLoader v-if="pageLoading" class="page-loading-indicator" :style="loadingPosition" label="正在加载控制台首页" /></Teleport>
  <!-- 展示信息模块 / 多项目路由导航：可信构建生成SVG；标题链接承接原卡片入口，页签只控制讲解。 -->
  <div v-if="failed" class="console-remote-state console-remote-error" role="alert">
    <h2>首页暂时无法加载</h2>
    <button class="console-topbar-action" type="button" @click="prepareHome">重新加载</button>
  </div>
  <section v-show="!failed" ref="homeRoot" class="console-home console-anatomy iso" data-theme="dark" :class="{ 'qz-shift5-enter-pending': preparing }" aria-labelledby="console-home-title" v-html="pageHtml" />
</template>

<script setup lang="ts">
import { nextTick, onMounted, onBeforeUnmount, ref } from 'vue'
import { useRouter } from 'vue-router'
import { projects } from '@/apps/projects'
import DotMatrixLoader from '@/components/DotMatrixLoader.vue'
import inlinePageHtml from '@/features/console-anatomy/generated/page.html?raw'
import { loadHomeMarkup } from '@/features/console-anatomy/markup'
import anatomyData from '@/features/console-anatomy/generated/data.json'
import { mountAnatomy } from '@/features/console-anatomy/interaction.mjs'
import { mountHomeTopbarContrast } from '@/features/console-anatomy/topbar'
import '@/features/console-anatomy/generated/style.css'
import { beginPageLoad, cancelPageLoad, finishPageLoad, pageLoading, usePageLoadingPosition } from '@/utils/page-loading'
import { prepareShift5Route, resetShift5Transition, runShift5Enter } from '@/utils/shift5'

defineEmits(['presentation', 'ready', 'navigation'])
const router = useRouter()
let disposeAnatomy: (() => void) | undefined
let disposeTopbarContrast: (() => void) | undefined
// 多项目路由导航：原跳转卡片的目标仍取Host清单，图中页签只选择讲解。
const apps = anatomyData.apps.map(app => ({ ...app, route: projects.find(project => project.key === app.key)!.defaultPath }))
const homeRoot = ref<HTMLElement | null>(null)
const loadingPosition = usePageLoadingPosition(() => homeRoot.value?.closest<HTMLElement>('.layout-content') ?? null)
const preparing = ref(true)
const failed = ref(false)
const pageHtml = ref(import.meta.env.PROD ? '' : inlinePageHtml)
let loadToken = 0
let alive = true
async function prepareHome() {
  failed.value = false
  const target = homeRoot.value?.closest<HTMLElement>('.route-page-shell') ?? homeRoot.value
  loadToken = beginPageLoad(target)
  if (import.meta.env.PROD && !pageHtml.value) {
    try {
      const markup = await loadHomeMarkup()
      if (!alive) return
      pageHtml.value = markup
      await nextTick()
    } catch {
      if (alive) {
        failed.value = true
        finishPageLoad(loadToken)
      }
      return
    }
  }
  if (!alive) return
  if (homeRoot.value) disposeTopbarContrast = mountHomeTopbarContrast(homeRoot.value)
  if (homeRoot.value) disposeAnatomy = mountAnatomy(homeRoot.value, {
    ...anatomyData, apps, onNavigate: path => { void router.push(path) },
  })
  prepareShift5Route('content')
  void runShift5Enter(target)
  // 组件绘制动画：原流程已同步接管 route-page-shell 门控，移交首帧隐藏后再由它统一揭示。
  preparing.value = false
}
onMounted(() => { void prepareHome() })
onBeforeUnmount(() => {
  alive = false
  disposeAnatomy?.()
  disposeTopbarContrast?.()
  resetShift5Transition()
  cancelPageLoad(loadToken)
})
</script>
