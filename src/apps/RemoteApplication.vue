<template>
  <!-- 外壳 / 宿主页面：业务应用挂载边界；统一导航不进入子应用。 -->
  <section class="console-remote-application" :data-remote-project="project.key">
    <!-- 加载反馈：远端模块及样式的真实等待状态。 -->
    <DotMatrixLoader v-if="loading" class="page-loading-indicator" :style="loadingPosition" :label="`正在加载 ${project.label}`" />
    <!-- 提示信息 / 普通按钮：远端故障可重试，不销毁统一顶栏和侧栏。 -->
    <div v-else-if="error" class="console-remote-state console-remote-error" role="alert">
      <h2>{{ project.label }}暂时无法加载</h2><p>{{ error }}</p>
      <button class="console-topbar-action" type="button" @click="mountRemote">重新加载</button>
    </div>
    <div ref="mountNode" v-show="!loading && !error" class="console-remote-mount" :data-remote-project="project.key" />
  </section>
</template>

<script setup lang="ts">
import { h, nextTick, onBeforeUnmount, onMounted, ref, watch } from 'vue'
import DotMatrixLoader from '@/components/DotMatrixLoader.vue'
import { beginPageLoad, finishPageLoad, cancelPageLoad, usePageLoadingPosition } from '@/utils/page-loading'
import type { ConsoleProject, ProjectKey, TopbarAction, ConsoleSession, ConsoleNavigationItem, ConsolePresentation, ConsoleVersionPublication } from '@/contracts/microfrontend'
import { childPathFromRoute, hostPathFromChild } from './projects'
import { enqueueRemoteOperation } from './remote-lifecycle'
import { resolveRemoteConfig, type RemoteConfig } from './remote-config'
import { prepareContentFonts } from '@/utils/content-fonts'

interface RemoteHandle {
  unmount: () => void
  navigate: (path: string) => Promise<unknown>
  checkVersion?: () => Promise<unknown>
  logout?: () => Promise<void>
  dispatchTopbarAction?: (key: string) => void
}
interface RemoteModule {
  mount: (container: HTMLElement, context: ConsoleVersionPublication & {
    topbarTarget?: HTMLElement
    onHeader?: (header: { mounted: boolean; title: string; ready?: boolean }) => void
    onSession?: (session: ConsoleSession) => void
    onNavigation?: (items: ConsoleNavigationItem[]) => void
    onPageLayout?: (layout: 'page' | 'content') => void
    initialPath: string
    iconFromSvg?: (svg: string) => unknown
    onNavigate: (path: string) => void
    onTopbarActions: (actions: TopbarAction[]) => void
  }) => Promise<RemoteHandle>
}
declare global {
  interface Window {
    __CONSOLE_MICROFRONTENDS__?: Partial<Record<ProjectKey, Partial<RemoteConfig>>>
    __CONSOLE_RELEASE_ID__?: string
  }
}
const props = defineProps<{ project: ConsoleProject; hostPath: string }>()
const emit = defineEmits<{ navigate: [path: string, replace: boolean]; presentation: [project: ProjectKey, value: ConsolePresentation]; ready: [value: boolean, project: ProjectKey]; navigation: [project: ProjectKey, items: ConsoleNavigationItem[]] }>()
const mountNode = ref<HTMLElement | null>(null)
const loading = ref(true)
const loadingPosition = usePageLoadingPosition()
const error = ref('')
let handle: RemoteHandle | null = null
let generation = 0
let loggingOut = false
let synchronizingHostPath = false
let fontPreparation: AbortController | undefined

async function navigateFromHost(path: string) {
  synchronizingHostPath = true
  try { await handle?.navigate(path) }
  finally { synchronizingHostPath = false }
}

function remoteConfig(key: ProjectKey): RemoteConfig {
  const configured = window.__CONSOLE_MICROFRONTENDS__?.[key] ?? {}
  return resolveRemoteConfig(key, configured, import.meta.env, window.__CONSOLE_RELEASE_ID__)
}

async function loadStylesheet(key: string, url: string) {
  const id = `console-remote-style-${key}`
  const existing = document.getElementById(id) as HTMLLinkElement | null
  if (existing?.sheet && existing.href === new URL(url, document.baseURI).href) return
  existing?.remove()
  await new Promise<void>((resolve, reject) => {
    const link = document.createElement('link')
    const timer = window.setTimeout(() => fail(), 15000)
    const fail = () => { clearTimeout(timer); link.remove(); reject(new Error(`样式资源加载失败：${url}`)) }
    link.id = id; link.rel = 'stylesheet'; link.href = url
    link.onload = () => { clearTimeout(timer); resolve() }
    link.onerror = fail
    document.head.appendChild(link)
  })
}
function dispose() { handle?.unmount(); handle = null }

function mountRemote() {
  fontPreparation?.abort()
  const fonts = fontPreparation = new AbortController()
  const current = ++generation
  const project = props.project.key
  loading.value = true; error.value = ''; emit('ready', false, project)
  const loadingToken = beginPageLoad(mountNode.value?.closest<HTMLElement>('.layout-content') ?? null)
  return enqueueRemoteOperation(async () => {
    if (current !== generation) return
    dispose()
    try {
      if (!('CSSScopeRule' in window)) throw new Error('当前浏览器不支持 CSS @scope，请使用新版 Chrome、Edge、Safari 或 Firefox。')
      const config = remoteConfig(project)
      await loadStylesheet(project, config.stylesheet)
      if (current !== generation) return
      const remote = await import(/* @vite-ignore */ config.entry) as RemoteModule
      if (current !== generation || !mountNode.value) return
      const initialPath = childPathFromRoute(project, props.hostPath)
      let receiving = false
      let reportedPath = initialPath
      let presentation: ConsolePresentation = { actions: [], session: { authenticated: false, isAdmin: false, username: '' }, layout: 'page' }
      let navigation: ConsoleNavigationItem[] = []
      const publish = () => { if (receiving && current === generation) emit('presentation', project, presentation) }
      const mounted = await remote.mount(mountNode.value, {
        // 卡片SVG：可信同源应用发布自己的既有图标，Host只转换为Vue渲染槽。
        iconFromSvg: svg => () => h('span', { class: 'console-navigation-snapshot-icon', innerHTML: svg }),
        topbarTarget: document.getElementById('console-application-topbar') ?? undefined,
        onHeader: header => { presentation = { ...presentation, header }; publish() },
        onVersionStatus: versionStatus => { presentation = { ...presentation, versionStatus }; publish() },
        onVersion: version => { presentation = { ...presentation, version }; publish() },
        initialPath,
        onSession: session => { presentation = { ...presentation, session }; publish() },
        onNavigation: items => { navigation = items; if (receiving && current === generation) emit('navigation', project, items) },
        onPageLayout: layout => { presentation = { ...presentation, layout }; publish() },
        onNavigate: path => {
          reportedPath = path
          if (receiving && current === generation) emit('navigate', hostPathFromChild(project, path), synchronizingHostPath)
        },
        onTopbarActions: actions => { presentation = { ...presentation, actions }; publish() },
      })
      await nextTick()
      if (current !== generation) mounted.unmount()
      else {
        handle = mounted
        receiving = true
        const latestPath = childPathFromRoute(project, props.hostPath)
        if (latestPath !== initialPath) await navigateFromHost(latestPath)
        else emit('navigate', hostPathFromChild(project, reportedPath), true)
        // 路由切屏：navigate()等待期间可能已回Console首页或切项目，不再发布旧外观/就绪。
        if (current !== generation) return
        publish()
        emit('navigation', project, navigation)
        await nextTick()
        if (current !== generation) return
        // 加载反馈：原菜单立即发布；正文与顶栏等各自实际字形终态后一起揭示。
        await prepareContentFonts([mountNode.value!, document.getElementById('console-application-topbar')!].filter(Boolean), fonts.signal)
        if (current !== generation) return
        emit('ready', true, project)
      }
    } catch (cause) {
      if (current === generation) error.value = cause instanceof Error ? cause.message : String(cause)
    } finally {
      if (current === generation) { loading.value = false; finishPageLoad(loadingToken) }
    }
  })
}
watch(() => props.hostPath, path => {
  const current = generation
  const project = props.project.key
  if (handle) void enqueueRemoteOperation(() => {
    if (current === generation) return navigateFromHost(childPathFromRoute(project, path))
  }).catch(cause => { if (current === generation) error.value = cause instanceof Error ? cause.message : String(cause) })
})
function handleTopbarAction(event: Event) {
  const detail = (event as CustomEvent<{ project?: string; key?: string }>).detail
  if (detail?.project === props.project.key && detail.key) handle?.dispatchTopbarAction?.(detail.key)
}
function handleVersionCheck(event: Event) {
  if ((event as CustomEvent<{project?:string}>).detail?.project === props.project.key) void handle?.checkVersion?.()
}
function handleSessionAction(event: Event) {
  const detail = (event as CustomEvent<{ project?: string; key?: string }>).detail
  if (detail?.project !== props.project.key || detail.key !== 'logout' || loggingOut) return
  loggingOut = true
  // 顶栏：退出与挂载串行，先等待原应用撤销会话，再允许切走/卸载取消请求。
  void enqueueRemoteOperation(() => handle?.logout?.())
    .catch(cause => { error.value = cause instanceof Error ? cause.message : String(cause) })
    .finally(() => { loggingOut = false })
}
onMounted(() => {
  window.addEventListener('console-version-check', handleVersionCheck)
  window.addEventListener('console-topbar-action', handleTopbarAction)
  window.addEventListener('console-session-action', handleSessionAction)
  void mountRemote()
})
onBeforeUnmount(() => {
  generation += 1
  fontPreparation?.abort()
  cancelPageLoad()
  window.removeEventListener('console-version-check', handleVersionCheck)
  window.removeEventListener('console-topbar-action', handleTopbarAction)
  window.removeEventListener('console-session-action', handleSessionAction)
  void enqueueRemoteOperation(dispose)
})
</script>
