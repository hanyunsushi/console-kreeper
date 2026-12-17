<template>
  <n-config-provider :theme-overrides="themeOverrides" :locale="zhCN" :date-locale="dateZhCN">
    <n-message-provider>
      <n-dialog-provider>
        <KreeperShell
          brand-name="Kreeper Console"
          :brand-icon="brandIcon"
          brand-home="/"
          :brand-version="footerVersion.version ?? ''"
          :brand-version-label="project?.label"
          :username="username"
          :current-title="page.title"
          :active-key="route.path"
          :is-admin="session?.isAdmin ?? false"
          :projects="shellProjects"
          :project-key="project?.key ?? ''"
          :application-key="project?.key ?? ''"
          :options="activeOptions"
          :home-option="consoleHomeOptions"
          :search-items="searchItems"
          :header-search="project?.key === 'kreeproxy'"
          :user-menu="userMenu"
          :admin-quick-menu="adminQuickMenu"
          :topbar-actions="remoteActions"
          :topbar-ready="topbarReady && remoteHeader.ready !== false"
          :application-header="remoteHeader.mounted"
          :content-layout="!project || contentLayout === 'page' ? 'page' : project?.key === 'kreepai' || project?.key === 'marketing' ? 'application' : 'content'"
          @navigate="navigate"
          @project-select="selectProject"
          @account-select="handleAccountSelect"
          @topbar-action="handleTopbarAction"
        >
          <template #brand-version><ProjectVersion :key="project?.key ?? 'console'" :version="footerVersion.version ?? ''" :label="footerVersion.label" :status="remoteVersionStatus" :update-available="updateAvailable" :can-check="session?.isAdmin === true" @check="checkProjectVersion" /></template>
          <router-view @presentation="setPresentation" @ready="setReady" @navigation="setNavigation" />
        </KreeperShell>
      </n-dialog-provider>
    </n-message-provider>
    <PageScrollbar />
  </n-config-provider>
</template>

<script setup lang="ts">
import { computed, ref, watch, onMounted, onBeforeUnmount, h, type ComputedRef } from 'vue'
import { NConfigProvider, NMessageProvider, NDialogProvider, dateZhCN, zhCN } from 'naive-ui'
import type { MenuOption } from 'naive-ui'
import { useRoute, useRouter } from 'vue-router'
import { themeOverrides } from '@/utils/theme'
import KreeperShell from '@/components/KreeperShell.vue'
import PageScrollbar from '@/components/PageScrollbar.vue'
import companyLogo from '@/assets/navigation/kreeper-logo-trans.png'
import { childPathFromRoute, pageFor, pageKeyFromRoute, projectFor, projects, sidebarSymbolsForProject } from '@/apps/projects'
import ProjectVersion from '@/components/ProjectVersion.vue'
import appMetadata from '../package.json'
import { brandVersion, mergeProjectVersion, restoreProjectVersion, saveProjectVersion, type ProjectVersionSnapshot } from '@/apps/version'

import type { ConsoleSession, ConsoleNavigationItem, ConsolePresentation, ProjectKey } from '@/contracts/microfrontend'
import { navigationForHost, navigationTitle, publicNavigation, sidebarMenuOptions } from '@/apps/navigation'
import { navigationStorage, restoreNavigationSnapshot, saveNavigationSnapshot } from '@/apps/navigation-snapshot'

const route = useRoute()
// 品牌标识：逐字节使用第一设计系统的kreeper-logo-white.png；Web App图标也从同一原图派生，标签页使用圆形K。
const brandIcon = `${import.meta.env.BASE_URL}kreeper-logo.png`
const router = useRouter()
// 侧边栏：官网入口置于控制台首页上方，直接离开Console，不加入项目权限菜单。
const companyWebsite = 'https://www.kreeper.cc/'
const consoleHomeOptions: MenuOption[] = [
  // 品牌标识：官网使用原透明Logo，保持16px图标槽，不随菜单状态改色。
  { key: companyWebsite, label: '公司官网', icon: () => h('img', { src: companyLogo, alt: '', 'aria-hidden': 'true', width: 16, height: 16, style: { display: 'block', objectFit: 'contain' } }) },
  { key: '/', label: '控制台首页', sidebarSymbol: 'House', sidebarSelectedSymbol: 'HouseFill' },
]
const sessions = ref<Partial<Record<ProjectKey, ConsoleSession>>>({})
const sidebarStorage = navigationStorage()
// 侧边栏：刷新同步恢复原应用上次确认的菜单；真正身份仍由本次子应用独立核验。
const restoredNavigation = Object.fromEntries(projects.map(item => [item.key, restoreNavigationSnapshot(sidebarStorage, item.key)]))
const navigation = ref<Partial<Record<ProjectKey, ConsoleNavigationItem[]>>>(Object.fromEntries(projects.map(item => [item.key, restoredNavigation[item.key]?.items ?? []])))
const session = computed(() => project.value ? sessions.value[project.value.key] : undefined)
const username = computed(() => session.value?.username || '')
const remoteActions = ref<import('@/contracts/microfrontend').TopbarAction[]>([])
const topbarReady = ref(false)
const contentLayout = ref<'page' | 'content'>('content')
const remoteHeader = ref<NonNullable<ConsolePresentation['header']>>({ mounted: false, title: '' })
const remoteVersion = ref<string>()
const remoteVersionStatus = ref<import('@/contracts/microfrontend').ConsoleVersionStatus>()
const projectVersions = ref<Partial<Record<ProjectKey, ProjectVersionSnapshot>>>(Object.fromEntries(projects.map(item => [item.key, restoreProjectVersion(sidebarStorage, item.key)])))
const updateAvailable = computed(() => project.value ? projectVersions.value[project.value.key]?.available === true : false)
function checkProjectVersion() { if (project.value) window.dispatchEvent(new CustomEvent('console-version-check', { detail: { project: project.value.key } })) }

// 多项目路由导航：根首页没有选中项目，不能回退到第一个业务应用。
const project = computed(() => projects.find(item => item.key === route.params.project))
const page = computed(() => {
  if (!project.value) return { title: 'Console 首页' }
  const fallback = pageFor(project.value, pageKeyFromRoute(project.value.key, route.path))
  return { ...fallback, title: remoteHeader.value.title || navigationTitle(navigation.value[project.value.key] ?? [], route.path) || fallback.title }
})
const footerVersion = computed(() => brandVersion(project.value?.label, remoteVersion.value,
  `v${appMetadata.version}`))
function menuOptions(key: ProjectKey): MenuOption[] {
  // 多项目路由导航：登录后恢复该项目真实权限菜单；认证与账户操作继续属于顶栏。
  const homePath = projectFor(key).defaultPath
  const decorate = (items: MenuOption[]): MenuOption[] => items.map(item => ({
    ...item,
    ...(key === 'openstock' && item.key === 'openstock:watchlist' ? { sidebarRouteSelectable: true, sidebarSymbol: 'Bookmark', sidebarSelectedSymbol: 'BookmarkFill' } : {}),
    ...(key === 'openstock' && item.key === 'openstock:portfolio' ? { sidebarRouteSelectable: true, sidebarSymbol: 'WalletBifold', sidebarSelectedSymbol: 'WalletBifoldFill' } : {}),
    // 侧边栏 / 卡片SVG：资产子页与独立站同一语义配对，真实选中才Fill。
    ...(key === 'openstock' && item.key === 'openstock:portfolio-assets' ? { sidebarSymbol: 'GaugeWithNeedle', sidebarSelectedSymbol: 'GaugeWithNeedleFill' } : {}),
    ...(key === 'openstock' && item.key === 'openstock:portfolio-stocks' ? { sidebarSymbol: 'ChartLineUptrendXyaxisCircle', sidebarSelectedSymbol: 'ChartLineUptrendXyaxisCircleFill' } : {}),
    ...(key === 'openstock' && (item.key === 'openstock:portfolio-settings' || item.key === 'openstock:admin-system-settings') ? { sidebarSymbol: 'Gearshape', sidebarSelectedSymbol: 'GearshapeFill' } : {}),
    ...(item.key === homePath ? key === 'openstock' && (sessions.value[key]?.authenticated ?? restoredNavigation[key]?.authenticated) ? { sidebarSymbol: 'GridCircle', sidebarSelectedSymbol: 'GridCircleFill' } : { sidebarSymbol: 'House', sidebarSelectedSymbol: 'HouseFill' } : {}),
    ...(item.children ? { children: decorate(item.children) } : {}),
  }))
  return decorate(sidebarMenuOptions(navigation.value[key] ?? [], homePath, sessions.value[key]?.authenticated ?? restoredNavigation[key]?.authenticated ?? false, key === 'openstock'))
}
const sidebarByProject = Object.fromEntries(projects.map(({ key }) => [key, computed(() => menuOptions(key))])) as Record<ProjectKey, ComputedRef<MenuOption[]>>
const activeOptions = computed(() => project.value ? sidebarByProject[project.value.key].value : [])
function expandedMenuKeys(items: MenuOption[]): string[] {
  return items.flatMap(item => [...(item.sidebarExpanded ? [String(item.key)] : []), ...expandedMenuKeys(item.children ?? [])])
}
const shellProjects = computed(() => projects.map(item => ({
  key: item.key,
  label: item.label,
  caption: item.caption,
  icon: item.icon,
  ...sidebarSymbolsForProject(item.key),
  options: sidebarByProject[item.key].value,
  expandedKeys: expandedMenuKeys(sidebarByProject[item.key].value),
})))

const searchItems = computed(() => {
  const flatten = (items: ConsoleNavigationItem[]): {label: string; value: string}[] => items.flatMap(item => [
    ...(item.path ? [{ label: item.label, value: item.path }] : []),
    ...(item.children ? flatten(item.children) : []),
  ])
  return project.value ? flatten(navigation.value[project.value.key] ?? []) : []
})

// 顶栏：真实应用直接挂载自己的控件；Host不另造账户或管理菜单。
const userMenu: never[] = []
const adminQuickMenu: never[] = []

function setSession(key: ProjectKey, value: ConsoleSession) {
  const previous = sessions.value[key]
  const accountChanged = previous?.authenticated && value.authenticated && previous.username !== value.username
  if (previous?.authenticated !== value.authenticated || previous?.isAdmin !== value.isAdmin || previous?.username !== value.username) sessions.value[key] = value
  if (accountChanged || (!value.authenticated && previous?.authenticated !== false)) {
    navigation.value[key] = publicNavigation(navigation.value[key] ?? [])
    saveNavigationSnapshot(sidebarStorage, key, { authenticated: false, items: navigation.value[key] ?? [] })
  }
}
function setNavigation(key: ProjectKey, items: ConsoleNavigationItem[]) {
  if (key !== project.value?.key) return
  // 多项目路由导航：匿名可见公开页面；注销后尾随的受保护菜单仍被过滤。
  navigation.value[key] = navigationForHost(key, items, sessions.value[key]?.authenticated === true)
  saveNavigationSnapshot(sidebarStorage, key, { authenticated: sessions.value[key]?.authenticated === true, items: navigation.value[key] ?? [] })
}
// 顶栏：配置、身份和页面动作准备完成后，以同一次更新提交整个项目外观。
function setPresentation(key: ProjectKey, value: ConsolePresentation) {
  if (key !== project.value?.key) return
  if (value.session) setSession(key, value.session)
  remoteActions.value = value.actions
  contentLayout.value = value.layout
  remoteHeader.value = value.header ?? { mounted: false, title: '' }
  const previous = projectVersions.value[key]
  const version = mergeProjectVersion(previous, value.version, value.versionStatus)
  if (version !== previous) {
    projectVersions.value[key] = version
    saveProjectVersion(sidebarStorage, key, version)
  }
  remoteVersion.value = version.version
  remoteVersionStatus.value = version.status
}
function setReady(value: boolean, key: ProjectKey) {
  if (key === project.value?.key) topbarReady.value = value
}
watch(() => project.value?.key, key => {
  topbarReady.value = !key
  remoteActions.value = []
  remoteHeader.value = { mounted: false, title: '' }
  remoteVersion.value = key ? projectVersions.value[key]?.version : undefined
  remoteVersionStatus.value = key ? projectVersions.value[key]?.status : undefined
  contentLayout.value = 'content'
}, { flush: 'sync', immediate: true })
watch(() => page.value.title, title => { document.title = `${title} · Kreeper Console` }, { immediate: true })

function navigate(path: string) {
  if (path === companyWebsite) window.location.assign(companyWebsite)
  else if (path.startsWith('/')) void router.push(path)
}

function selectProject(_key: string) {
  // 多项目路由导航：项目头只控制披露；选择真实页面才改变 URL。
}

// 顶栏：原应用退出入口与Host队列共享同一事件，立即收回对应项目快照。
function clearLoggedOutProject(event: Event) {
  const detail = (event as CustomEvent<{ project?: ProjectKey; key?: string }>).detail
  if (detail?.key === 'logout' && projects.some(item => item.key === detail.project)) {
    setSession(detail.project!, { authenticated: false, isAdmin: false, username: '' })
  }
}
onMounted(() => window.addEventListener('console-session-action', clearLoggedOutProject))
onBeforeUnmount(() => window.removeEventListener('console-session-action', clearLoggedOutProject))

function handleAccountSelect(key: string) {
  if (key === 'logout') {
    const activeProject = project.value?.key
    if (!activeProject) return
    // 顶栏 / 多项目路由导航：立即清掉宿主快照，快速切走也不保留已退出的管理员菜单。
    setSession(activeProject, { authenticated: false, isAdmin: false, username: '' })
    window.dispatchEvent(new CustomEvent('console-session-action', { detail: { project: activeProject, key } }))
  }
}

function handleTopbarAction(key: string) {
  if (!project.value) return
  window.dispatchEvent(new CustomEvent('console-topbar-action', { detail: { project: project.value.key, key, path: childPathFromRoute(project.value.key, route.fullPath) } }))
}

</script>
