import { h } from 'vue'
import { NIcon } from 'naive-ui'
import {
  AnalyticsOutline,
  CartOutline,
  CloudOutline,
  HardwareChipOutline,
  KeyOutline,
  PeopleOutline,
  PulseOutline,
  ServerOutline,
  SettingsOutline,
  WalletOutline,
} from '@vicons/ionicons5'
import type { ConsolePage, ConsoleProject } from '@/contracts/microfrontend'

function icon(component: unknown) {
  return () => h(NIcon, null, { default: () => h(component as never) })
}

const kreeproxyPages: Record<string, ConsolePage> = {
  dashboard: { title: 'Kreeproxy 总览', description: '青舟的现有控制台页面将从这里接入，视觉保持 Kreeproxy 当前实现。', status: '接入适配待挂载' },
  nodes: { title: '节点管理', description: '管理 Kreeproxy 节点、链路和运行状态。', actions: [{ key: 'refresh', label: '刷新' }, { key: 'create-node', label: '新增节点', variant: 'primary' }] },
  users: { title: '用户管理', description: '管理 Kreeproxy 用户、分组和访问权限。', actions: [{ key: 'refresh', label: '刷新' }, { key: 'create-user', label: '新增用户', variant: 'primary' }] },
  settings: { title: '系统设置', description: 'Kreeproxy 的系统配置和运维设置。' },
}

const kreepaiPages: Record<string, ConsolePage> = {
  dashboard: { title: 'Kreepai 总览', description: 'Sub2API 的页面接入区。后续只迁移 Kreepai 内容页视觉，业务逻辑保持独立。', status: '接入适配待挂载' },
  accounts: { title: '账号管理', description: '管理 Kreepai 账号、分组和额度。', actions: [{ key: 'refresh', label: '刷新' }, { key: 'create-account', label: '新增账号', variant: 'primary' }] },
  channels: { title: '渠道管理', description: '管理 Kreepai 渠道、模型和请求路由。', actions: [{ key: 'refresh', label: '刷新' }, { key: 'create-channel', label: '新增渠道', variant: 'primary' }] },
  subscriptions: { title: '外部订阅', description: '管理 Kreepai 外部订阅供应商和余额状态。', actions: [{ key: 'refresh', label: '刷新' }, { key: 'create-subscription', label: '新增订阅', variant: 'primary' }] },
  settings: { title: '系统设置', description: 'Kreepai 的系统配置、认证和运营设置。' },
}

export const projects: ConsoleProject[] = [
  {
    key: 'kreeproxy',
    label: 'Kreeproxy',
    caption: '青舟控制台',
    icon: icon(CloudOutline),
    pages: kreeproxyPages,
    options: [
      { type: 'group', key: 'operations', label: '运营', sidebarLabel: '运营', children: [
        { key: '/kreeproxy/dashboard', label: '总览', icon: icon(AnalyticsOutline) },
        { key: '/kreeproxy/users', label: '用户管理', icon: icon(PeopleOutline) },
      ] },
      { type: 'group', key: 'infrastructure', label: '基础设施', sidebarLabel: '基础设施', children: [
        { key: '/kreeproxy/nodes', label: '节点管理', icon: icon(ServerOutline) },
        { key: '/kreeproxy/servers', label: '服务器', icon: icon(HardwareChipOutline) },
      ] },
      { type: 'group', key: 'system', label: '系统', sidebarLabel: '系统', children: [
        { key: '/kreeproxy/settings', label: '系统设置', icon: icon(SettingsOutline) },
      ] },
    ],
  },
  {
    key: 'kreepai',
    label: 'Kreepai',
    caption: 'AI API Gateway',
    icon: icon(AnalyticsOutline),
    pages: kreepaiPages,
    options: [
      { type: 'group', key: 'overview', label: '概览', sidebarLabel: '概览', children: [
        { key: '/kreepai/dashboard', label: '总览', icon: icon(AnalyticsOutline) },
        { key: '/kreepai/usage', label: '用量分析', icon: icon(PulseOutline) },
      ] },
      { type: 'group', key: 'operations', label: '运营', sidebarLabel: '运营', children: [
        { key: '/kreepai/accounts', label: '账号管理', icon: icon(PeopleOutline) },
        { key: '/kreepai/channels', label: '渠道管理', icon: icon(KeyOutline) },
        { key: '/kreepai/subscriptions', label: '外部订阅', icon: icon(WalletOutline) },
      ] },
      { type: 'group', key: 'system', label: '系统', sidebarLabel: '系统', children: [
        { key: '/kreepai/settings', label: '系统设置', icon: icon(SettingsOutline) },
        { key: '/kreepai/billing', label: '计费设置', icon: icon(CartOutline) },
      ] },
    ],
  },
]

export function projectFor(key: string) {
  return projects.find(project => project.key === key) ?? projects[0]
}

export function pageFor(project: ConsoleProject, path: string) {
  const normalized = path.replace(/^\//, '') || 'dashboard'
  return project.pages[normalized] ?? {
    title: '页面接入中',
    description: `当前路由 /${normalized} 已进入 ${project.label}，等待真实子应用挂载。`,
    status: '未注册页面',
  }
}

export function pageKeyFromRoute(path: string) {
  return path.replace(/^\//, '').split('/')[0] || 'dashboard'
}
