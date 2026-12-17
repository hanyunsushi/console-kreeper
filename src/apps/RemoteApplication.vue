<template>
  <!-- 外壳 / 宿主页面：业务应用挂载边界；统一导航不进入子应用。 -->
  <section class="console-remote-application" :data-remote-project="project.key">
    <!-- 加载反馈：远端模块及样式的真实等待状态。 -->
    <Teleport to="body">
      <DotMatrixLoader v-if="showLoader" class="page-loading-indicator" :style="loadingPosition" :label="`正在加载 ${project.label}`" />
    </Teleport>
    <!-- 提示信息 / 普通按钮：远端故障可重试，不销毁统一顶栏和侧栏。 -->
    <div v-if="visibleError" class="console-remote-state console-remote-error" role="alert">
      <h2>{{ project.label }}暂时无法加载</h2><p>{{ visibleError }}</p>
      <button class="text-button text-button--hover-surface" type="button" @click="retry">重新加载</button>
    </div>
    <div ref="mountNode" v-show="!loading && !visibleError" class="console-remote-mount" :data-remote-project="project.key" />
  </section>
</template>

<script lang="ts">
// Resource requests can be shared even while two component generations overlap.
const stylesheetRequests = new WeakMap<HTMLLinkElement, Promise<void>>()
const modulePreloads = new Map<string, Promise<void>>()
</script>

<script setup lang="ts">
import { computed, h, nextTick, onBeforeUnmount, onMounted, reactive, ref, watch } from 'vue'
import DotMatrixLoader from '@/components/DotMatrixLoader.vue'
import { beginPageLoad, finishPageLoad, cancelPageLoad, usePageLoadingPosition } from '@/utils/page-loading'
import type { ConsoleProject, ProjectKey, TopbarAction, ConsoleSession, ConsoleNavigationItem, ConsolePresentation, ConsoleVersionPublication } from '@/contracts/microfrontend'
import { childPathFromRoute, hostPathFromChild } from './projects'
import { beginPageWait, enqueueRemoteOperation, waitForRemoteAssets } from './remote-lifecycle'
import { resolveRemoteConfig, type RemoteConfig } from './remote-config'
import { prepareContentFonts } from '@/utils/content-fonts'
import { normalizeNavigationSvg } from './navigation-icon'
import { publicNavigation } from './navigation'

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
    beginPageLoading?: () => () => void
    onPageLayout?: (layout: 'page' | 'content') => void
    initialPath: string
    iconFromSvg?: (svg: string) => unknown
    onNavigate: (path: string) => void
    onTopbarActions: (actions: TopbarAction[]) => void
  }) => Promise<RemoteHandle>
}
type RuntimeWindow = Window & {
  __CONSOLE_MICROFRONTENDS__?: Partial<Record<ProjectKey, Partial<RemoteConfig>>>
  __CONSOLE_RELEASE_ID__?: string
}
const props = defineProps<{ project: ConsoleProject; hostPath: string }>()
const emit = defineEmits<{ navigate: [path: string, replace: boolean]; presentation: [project: ProjectKey, value: ConsolePresentation]; ready: [value: boolean, project: ProjectKey]; navigation: [project: ProjectKey, items: ConsoleNavigationItem[]] }>()
const mountNode = ref<HTMLElement | null>(null)
const loading = ref(true)
const loadingPosition = usePageLoadingPosition()
const error = ref('')
const navigationError = ref('')
const visibleError = computed(() => error.value || navigationError.value)
let handle: RemoteHandle | null = null
let generation = 0
let loggingOut = false
let synchronizingHostPath = false
let preparation: AbortController | undefined
let requireReload = false
let suppressAuthenticatedSession = false
let clearPendingNavigation: (() => void) | undefined
let syncRevision = 0
let replayRevision = 0
let loadingToken = 0
// 加载反馈：模块下载与子页面准备共用一个节点，局部表单和按钮仍由子应用绘制。
const pageWaits = reactive(new Set<symbol>())
const showLoader = computed(() => !visibleError.value && (loading.value || pageWaits.size > 0))

function beginChildLoading(current: number) {
  if (current !== generation || requireReload) return () => {}
  return beginPageWait(pageWaits)
}

async function navigateFromHost(path: string) {
  synchronizingHostPath = true
  replayRevision = syncRevision
  try { await handle?.navigate(path) }
  finally { synchronizingHostPath = false }
}

async function syncHostRoute(path: string, current: number, revision: number) {
  try {
    await navigateFromHost(path)
    if (current === generation && revision === syncRevision) navigationError.value = ''
  } catch (cause) {
    if (current === generation && revision === syncRevision && !requireReload) {
      navigationError.value = cause instanceof Error ? cause.message : String(cause)
    }
  }
}

function remoteConfig(key: ProjectKey): RemoteConfig {
  const runtime = window as RuntimeWindow
  const configured = runtime.__CONSOLE_MICROFRONTENDS__?.[key] ?? {}
  return resolveRemoteConfig(key, configured, import.meta.env, runtime.__CONSOLE_RELEASE_ID__)
}

async function loadStylesheet(key: string, url: string) {
  const id = `console-remote-style-${key}`
  const existing = document.getElementById(id) as HTMLLinkElement | null
  if (existing?.sheet && existing.href === new URL(url, document.baseURI).href) return
  const pending = existing && existing.href === new URL(url, document.baseURI).href && stylesheetRequests.get(existing)
  if (pending) return pending
  existing?.remove()
  const link = document.createElement('link')
  const request = new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => fail(), 15000)
    const fail = () => { clearTimeout(timer); link.remove(); reject(new Error(`样式资源加载失败：${url}`)) }
    link.id = id; link.rel = 'stylesheet'; link.href = url
    link.onload = () => { clearTimeout(timer); resolve() }
    link.onerror = fail
    document.head.appendChild(link)
  })
  stylesheetRequests.set(link, request)
  try { await request } finally { stylesheetRequests.delete(link) }
}
function preloadModule(url: string) {
  const existing = modulePreloads.get(url)
  if (existing) return existing
  const link = document.createElement('link')
  if (!link.relList.supports('modulepreload')) return Promise.resolve()
  link.rel = 'modulepreload'
  link.href = url
  const preload = new Promise<void>((resolve, reject) => {
    const timer = window.setTimeout(() => fail(), 30000)
    const fail = () => { clearTimeout(timer); link.remove(); reject(new Error('项目模块加载失败，请重试。')) }
    link.onload = () => { clearTimeout(timer); resolve() }
    link.onerror = fail
    document.head.appendChild(link)
  }).catch(error => { modulePreloads.delete(url); throw error })
  modulePreloads.set(url, preload)
  return preload
}
function dispose() {
  const previous = handle
  handle = null
  clearPendingNavigation = undefined
  previous?.unmount()
}
function retry() {
  if (requireReload) window.location.reload()
  else void mountRemote()
}
function sharedOperationTimedOut(current: number) {
  if (current !== generation) return
  requireReload = true
  error.value = '项目操作等待超时，请重新加载页面。'
  loading.value = false
  emit('ready', false, props.project.key)
}

async function mountRemote() {
  preparation?.abort()
  const attempt = preparation = new AbortController()
  const current = ++generation
  const project = props.project.key
  loading.value = true; error.value = ''; navigationError.value = ''; emit('ready', false, project)
  pageWaits.clear()
  let watchdog: ReturnType<typeof setTimeout> | undefined
  try {
    if (!('CSSScopeRule' in window)) throw new Error('当前浏览器不支持 CSS @scope，请使用新版 Chrome、Edge、Safari 或 Firefox。')
    const config = remoteConfig(project)
    await waitForRemoteAssets(Promise.all([
      loadStylesheet(project, config.stylesheet),
      preloadModule(config.entry),
    ]), attempt.signal)
    if (current !== generation) return
    // 旧子应用没有取消协议；超时给出整页恢复入口，但不允许两代应用并行写共享状态。
    watchdog = setTimeout(() => sharedOperationTimedOut(current), 30000)
    await enqueueRemoteOperation(async () => {
      if (current !== generation || !mountNode.value || requireReload) return
      dispose()
      // 只并行下载字节；模块求值和原应用共享桥仍按原顺序执行。
      const remote = await import(/* @vite-ignore */ config.entry) as RemoteModule
      if (current !== generation || !mountNode.value || requireReload) return
      suppressAuthenticatedSession = false
      const initialPath = childPathFromRoute(project, props.hostPath)
      let receiving = false
      let reportedPath = initialPath
      let presentation: ConsolePresentation = { actions: [], layout: 'page' }
      let navigation: ConsoleNavigationItem[] | undefined
      let navigationAuth: boolean | undefined
      const clearNavigation = () => { navigation = undefined; navigationAuth = undefined }
      clearPendingNavigation = clearNavigation
      const canPublish = () => receiving && current === generation && !requireReload
      const publish = () => {
        if (!canPublish()) return
        const session = suppressAuthenticatedSession
          ? { authenticated: false, isAdmin: false, username: '' }
          : presentation.session
        emit('presentation', project, { ...presentation, session })
      }
      // 空树与未发布不同。保留本代原始树，等真实身份确认后再重新投影。
      const publishNavigation = (updated = false) => {
        const session = presentation.session
        if (!canPublish() || !session || navigation === undefined) return
        const authenticated = session.authenticated && !suppressAuthenticatedSession
        if (!updated && authenticated === navigationAuth) return
        navigationAuth = authenticated
        emit('navigation', project, authenticated ? navigation : publicNavigation(navigation))
      }
      const mounted = await remote.mount(mountNode.value, {
        // 卡片SVG：实时桥与导航快照使用同一静态图形白名单。
        iconFromSvg: value => {
          const svg = normalizeNavigationSvg(value)
          return () => h('span', { class: 'console-navigation-snapshot-icon', innerHTML: svg })
        },
        topbarTarget: document.getElementById('console-application-topbar') ?? undefined,
        onHeader: header => { presentation = { ...presentation, header }; publish() },
        onVersionStatus: versionStatus => { presentation = { ...presentation, versionStatus }; publish() },
        onVersion: version => { presentation = { ...presentation, version }; publish() },
        initialPath,
        onSession: session => {
          if ((loggingOut || suppressAuthenticatedSession) && session.authenticated) return
          const previous = presentation.session
          if (previous?.authenticated && (!session.authenticated || session.username !== previous.username)) clearNavigation()
          if (!session.authenticated) suppressAuthenticatedSession = false
          presentation = { ...presentation, session }
          publish()
          publishNavigation()
        },
        onNavigation: items => {
          navigation = loggingOut || suppressAuthenticatedSession ? publicNavigation(items) : items
          publishNavigation(true)
        },
        beginPageLoading: () => beginChildLoading(current),
        onPageLayout: layout => { presentation = { ...presentation, layout }; publish() },
        onNavigate: path => {
          reportedPath = path
          if (canPublish() && (!synchronizingHostPath || replayRevision === syncRevision)) {
            emit('navigate', hostPathFromChild(project, path), synchronizingHostPath)
          }
        },
        onTopbarActions: actions => { presentation = { ...presentation, actions }; publish() },
      })
      await nextTick()
      if (current !== generation) mounted.unmount()
      else {
        handle = mounted
        if (requireReload) { dispose(); return }
        receiving = true
        const latestPath = childPathFromRoute(project, props.hostPath)
        if (latestPath !== initialPath) await syncHostRoute(latestPath, current, syncRevision)
        else emit('navigate', hostPathFromChild(project, reportedPath), true)
        // 路由切屏：navigate()等待期间可能已回Console首页或切项目，不再发布旧外观/就绪。
        if (current !== generation || requireReload) return
        publish()
        publishNavigation()
      }
    })
    clearTimeout(watchdog)
    if (current !== generation || requireReload) return
    await nextTick()
    if (current !== generation) return
    // 字体等待不占全局挂载队列，离开页面可立即取消。
    await prepareContentFonts([mountNode.value!, document.getElementById('console-application-topbar')!].filter(Boolean), attempt.signal)
    if (current === generation) emit('ready', true, project)
  } catch (cause) {
    if (current === generation && !requireReload) error.value = cause instanceof Error ? cause.message : String(cause)
  } finally {
    clearTimeout(watchdog)
    if (current === generation) loading.value = false
  }
}
watch(() => props.hostPath, path => {
  const current = generation
  const project = props.project.key
  const revision = ++syncRevision
  if (handle) void enqueueRemoteOperation(() => {
    if (current !== generation || revision !== syncRevision || requireReload) return
    const watchdog = setTimeout(() => sharedOperationTimedOut(current), 30000)
    return syncHostRoute(childPathFromRoute(project, path), current, revision).finally(() => clearTimeout(watchdog))
  })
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
  suppressAuthenticatedSession = true
  clearPendingNavigation?.()
  const current = generation
  const watchdog = setTimeout(() => sharedOperationTimedOut(current), 30000)
  // 顶栏：退出与挂载串行，先等待原应用撤销会话，再允许切走/卸载取消请求。
  void enqueueRemoteOperation(() => handle?.logout?.())
    .catch(cause => { error.value = cause instanceof Error ? cause.message : String(cause) })
    .finally(() => { clearTimeout(watchdog); loggingOut = false })
}
onMounted(() => {
  watch(showLoader, active => {
    if (active) loadingToken = beginPageLoad(mountNode.value?.closest<HTMLElement>('.layout-content') ?? null)
    else finishPageLoad(loadingToken)
  }, { immediate: true })
  window.addEventListener('console-version-check', handleVersionCheck)
  window.addEventListener('console-topbar-action', handleTopbarAction)
  window.addEventListener('console-session-action', handleSessionAction)
  void mountRemote()
})
onBeforeUnmount(() => {
  generation += 1
  preparation?.abort()
  cancelPageLoad(loadingToken)
  window.removeEventListener('console-version-check', handleVersionCheck)
  window.removeEventListener('console-topbar-action', handleTopbarAction)
  window.removeEventListener('console-session-action', handleSessionAction)
  void enqueueRemoteOperation(dispose)
})
</script>
