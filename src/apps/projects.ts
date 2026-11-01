import { h } from 'vue'
import SfIcon from '@/components/SfIcon.vue'
import NavigationIcon from '@/components/NavigationIcon.vue'
import { interfaceSymbols, type InterfaceSymbolName } from '@/utils/interface-symbols'
import type { ConsolePage, ConsoleProject, ProjectKey } from '@/contracts/microfrontend'

// 多项目路由导航 / 卡片SVG：侧栏与首页共用选型；默认轮廓，真实展开才Fill。
const projectSymbolRoles = { openstock: 'overview', kreeproxy: 'proxy', kreepai: 'ai', marketing: 'marketing' } as const satisfies Partial<Record<ProjectKey, InterfaceSymbolName>>
function icon(key: keyof typeof projectSymbolRoles) {
  return () => h(SfIcon, { name: projectSymbolRoles[key], size: 24 })
}
export function sidebarSymbolsForProject(key: ProjectKey) {
  // 品牌标识：Authentik仍使用官方品牌，不以功能图形替代。
  if (key === 'authentik') return {}
  const pair = interfaceSymbols[projectSymbolRoles[key]]
  return { sidebarSymbol: pair.name, sidebarSelectedSymbol: pair.filledName }
}

const kreeproxyPages: Record<string, ConsolePage> = {
  admin: { title: 'Kreeproxy 总览', description: '青舟现有控制台页面。Kreeproxy 在统一外壳中保留自己的视觉。' },
  'admin/nodes': { title: '节点管理', description: '管理 Kreeproxy 节点、链路和运行状态。' },
  'admin/users': { title: '用户管理', description: '管理 Kreeproxy 用户、分组和访问权限。' },
  'admin/servers': { title: '服务器', description: '管理 Kreeproxy 服务器和节点部署。' },
  'admin/settings': { title: '系统设置', description: 'Kreeproxy 的系统配置和运维设置。' },
}

const kreepaiPages: Record<string, ConsolePage> = {
  'admin/dashboard': { title: 'Kreepai 总览', description: 'Sub2API 的页面接入区。页面将保留业务逻辑，内容视觉逐步迁移到第一设计系统。' },
  'admin/usage': { title: '用量分析', description: '查看 Kreepai 用量趋势、请求明细和模型统计。' },
  'admin/accounts': { title: '账号管理', description: '管理 Kreepai 账号、分组和额度。' },
  'admin/channels': { title: '渠道管理', description: '管理 Kreepai 渠道、模型和请求路由。' },
  'admin/settings/external-subscriptions': { title: '外部订阅', description: '管理 Kreepai 外部订阅供应商和余额状态。' },
  'admin/settings': { title: '系统设置', description: 'Kreepai 的系统配置、认证和运营设置。' },
  'admin/orders/plans': { title: '套餐与计费', description: '管理 Kreepai 支付套餐与计费配置。' },
}


export const projects: ConsoleProject[] = [
  {
    key: 'openstock', label: 'OpenStock', caption: '股票与个人资产', defaultPath: '/openstock/dashboard',
    // 多项目路由导航：只注册入口，业务菜单由 OpenStock 真实会话发布。
    icon: icon('openstock'), pages: {
      dashboard: { title: '市场', description: 'OpenStock 行情与市场研究。' },
      watchlist: { title: '自选股', description: '个人关注列表、新闻与提醒。' },
      portfolio: { title: '资产数据', description: '现金、持仓资产占比与总资产历史。' },
      'portfolio/stocks': {title:'股票行情',description:'持仓涨跌、价值变化、自定义持仓和币安账户。'},
      'portfolio/settings': {title:'个人设置',description:'个人资料、显示偏好与币安凭据。'},
      profile: { title: '个人设置', description: '个人资料与 Binance 绑定。' },
    }, options: [],
  },
  {
    key: 'kreeproxy', label: 'Kreeproxy', caption: '青舟控制台', defaultPath: '/kreeproxy/', icon: icon('kreeproxy'), pages: kreeproxyPages,
    options: [],
  },
  {
    key: 'kreepai', label: 'Kreepai', caption: 'AI API Gateway', defaultPath: '/kreepai/home', icon: icon('kreepai'), pages: kreepaiPages,
    options: [],
  },
  {
    key: 'marketing', label: '营销数据看板', caption: '营销经营中枢', defaultPath: '/marketing/', icon: icon('marketing'), pages: {
      '': { title: '营销经营总览', description: '销售、回款、库存与客户来源。' },
      control: { title: '销控图', description: '营销销控图。' },
      explorer: { title: '全数据块', description: '已审核指标。' },
      data: { title: '数据底表', description: '销售与收支明细。' },
      settings: { title: '数据设置', description: '运行时数据状态。' },
    }, options: [],
  },
  {
    key: 'authentik', label: 'Authentik', caption: '身份与访问管理', defaultPath: '/authentik/', icon: () => h(NavigationIcon, { name: 'authentik' }),
    pages: {
      '': { title: 'Authentik', description: '身份、应用与访问权限。' },
      'if/admin/administration/overview': { title: '总览', description: 'Authentik 管理界面。' },
      'if/user/library': { title: '应用程序', description: 'Authentik 用户门户。' },
    }, options: [],
  },
]

export function projectFor(key: string) {
  return projects.find(project => project.key === key) ?? projects[0]
}

export { childPathFromRoute, pageKeyFromRoute, hostPathFromChild } from './routes'

export function pageFor(project: ConsoleProject, key: string) {
  const publicTitles: Record<string, string> = {
    '': '服务器监控', home: '首页', 'key-usage': 'Key 用量查询', 'model-plaza': '模型广场',
    login: '登录', register: '注册', 'forgot-password': '找回密码',
    'oauth2/callback': '认证回调', 'auth/callback': '认证回调', setup: '初始化',
  }
  return project.pages[key] ?? {
    title: publicTitles[key] ? `${project.label} ${publicTitles[key]}` : `${project.label} 控制台`,
    description: `当前页面由 ${project.label} 的独立路由和权限管理。`,
  }
}
