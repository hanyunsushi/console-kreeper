<template>
  <n-config-provider :theme-overrides="themeOverrides" :locale="zhCN" :date-locale="dateZhCN">
    <n-message-provider>
      <n-dialog-provider>
        <KreeperShell
          brand-name="Kreeper Console"
          brand-icon="/console-mark.svg"
          :username="username"
          :current-title="page.title"
          :active-key="route.path"
          :is-admin="true"
          :projects="shellProjects"
          :project-key="project.key"
          :options="project.options"
          :search-items="searchItems"
          :user-menu="userMenu"
          :admin-quick-menu="adminQuickMenu"
          :topbar-actions="page.actions"
          @navigate="navigate"
          @project-select="selectProject"
          @account-select="handleAccountSelect"
          @topbar-action="handleTopbarAction"
        >
          <router-view />
        </KreeperShell>
      </n-dialog-provider>
    </n-message-provider>
    <PageScrollbar />
  </n-config-provider>
</template>

<script setup lang="ts">
import { computed, h } from 'vue'
import { NConfigProvider, NIcon, NMessageProvider, NDialogProvider, dateZhCN, zhCN } from 'naive-ui'
import type { GlobalThemeOverrides, MenuOption } from 'naive-ui'
import { useRoute, useRouter } from 'vue-router'
import { LogOutOutline, HomeOutline } from '@vicons/ionicons5'
import KreeperShell from '@/components/KreeperShell.vue'
import PageScrollbar from '@/components/PageScrollbar.vue'
import { pageFor, pageKeyFromRoute, projectFor, projects } from '@/apps/projects'

const route = useRoute()
const router = useRouter()
const username = 'Console Preview'

const project = computed(() => projectFor(String(route.params.project)))
const page = computed(() => pageFor(project.value, pageKeyFromRoute(String(route.params.pathMatch || 'dashboard'))))
const shellProjects = computed(() => projects.map(item => ({
  key: item.key,
  label: item.label,
  caption: item.caption,
  icon: item.icon,
  options: item.options,
  expandedKeys: item.options.map(option => String(option.key)),
})))

const searchItems = computed(() => projects.flatMap(item => item.options.flatMap(option =>
  (option.children ?? []).map(child => ({ label: `${item.label} / ${String(child.label)}`, value: String(child.key) }))
)))

const menuIcon = (component: unknown) => () => h(NIcon, null, { default: () => h(component as never) })
const userMenu = [{ label: '退出登录', key: 'logout', icon: menuIcon(LogOutOutline) }]
const adminQuickMenu = [{ label: '控制台首页', key: '/kreeproxy/dashboard', icon: menuIcon(HomeOutline) }]

function navigate(path: string) {
  if (path.startsWith('/')) void router.push(path)
}

function selectProject(key: string) {
  const next = projectFor(key)
  void router.push(`/${next.key}/dashboard`)
}

function handleAccountSelect(key: string) {
  if (key === 'logout') {
    void router.push('/kreeproxy/dashboard')
  }
}

function handleTopbarAction(key: string) {
  window.dispatchEvent(new CustomEvent('console-topbar-action', { detail: { project: project.value.key, key } }))
}

const themeOverrides: GlobalThemeOverrides = {
  common: {
    primaryColor: '#007aff',
    primaryColorHover: '#298fff',
    primaryColorPressed: '#002b55',
    primaryColorSuppl: '#007aff',
    infoColor: '#007aff',
    successColor: '#34c759',
    warningColor: '#ff9500',
    errorColor: '#ff3b30',
    borderRadius: '18px',
    borderColor: '#d5dbdb',
    textColorBase: '#16191f',
    fontFamily: 'var(--ff-body)',
  },
  Alert: { border: 'none', borderInfo: 'none', borderSuccess: 'none', borderWarning: 'none', borderError: 'none' },
}
</script>
