import type { ConsoleNavigationItem, ProjectKey } from '../contracts/microfrontend'
import type { MenuOption } from 'naive-ui'
import { hostPathFromChild } from './routes.ts'
import { navigationSvgIcon, navigationImageIcon, normalizeNavigationImage } from './navigation-icon.ts'

// 多项目路由导航：仅接收应用内路径；权限和功能开关的结果由子应用发布。
export function navigationForHost(project: ProjectKey, items: ConsoleNavigationItem[], authenticated = true): ConsoleNavigationItem[] {
  return items.flatMap(item => {
    const children = item.children ? navigationForHost(project, item.children, authenticated) : undefined
    const path = (authenticated || item.public === true) && item.path?.startsWith('/') && !item.path.startsWith('//') && !/[\\\u0000-\u001f]/.test(item.path)
      ? hostPathFromChild(project, item.path) : undefined
    const activePath = authenticated && path && item.activePath?.startsWith('/') && !item.activePath.startsWith('//') && !/[\\\u0000-\u001f]/.test(item.activePath)
      ? hostPathFromChild(project, item.activePath) : undefined
    if (!path && !children?.length) return []
    return [{ key: `${project}:${item.key}`, label: item.label, path, group: item.group, public: item.public, children,
      ...(item.sidebar !== undefined ? { sidebar: item.sidebar } : {}),
      ...(item.expanded !== undefined ? { expanded: item.expanded } : {}),
      ...(activePath ? { activePath } : {}),
      ...(item.icon ? { icon: item.icon } : {}), ...(item.disabled !== undefined ? { disabled: item.disabled } : {}),
      ...(item.iconSvg ? { iconSvg: item.iconSvg } : {}), ...(normalizeNavigationImage(item.iconImage) ? { iconImage: normalizeNavigationImage(item.iconImage) } : {}),
    }]
  })
}

// 多项目路由导航：注销时立即撤下受保护入口，保留子应用明确发布的公开入口。
export function publicNavigation(items: ConsoleNavigationItem[]): ConsoleNavigationItem[] {
  return items.flatMap(item => {
    const children = item.children ? publicNavigation(item.children) : undefined
    const path = item.public === true ? item.path : undefined
    if (!path && !children?.length) return []
    const visible = { ...item, path, children }
    delete visible.activePath
    return [visible]
  })
}

// 多项目路由导航：匿名只显示首页，登录后复用应用发布的权限树；首页不重复。
export function sidebarMenuOptions(items: ConsoleNavigationItem[], homePath: string, authenticated: boolean, usePublishedHome = false): MenuOption[] {
  const convert = (entries: ConsoleNavigationItem[]): MenuOption[] => entries.flatMap(item => {
    if (item.sidebar === false) return []
    const children = item.children ? convert(item.children) : undefined
    if (item.path === homePath || (!item.path && !children?.length)) return []
    const icon = item.icon ?? navigationImageIcon(item.iconImage) ?? navigationSvgIcon(item.iconSvg)
    return [{ key: item.key, label: item.label,
      ...(item.path ? { sidebarRouteKey: item.path } : {}),
      ...(item.activePath ? { sidebarActivePath: item.activePath } : {}),
      ...(item.expanded !== undefined ? { sidebarExpanded: item.expanded } : {}),
      ...(icon ? { icon } : {}), ...(item.disabled !== undefined ? { disabled: item.disabled } : {}),
      ...(item.group ? { type: 'group' as const } : {}),
      ...(children?.length ? { children } : {}),
    }]
  })
  const home = authenticated && usePublishedHome ? items.find(item => item.path === homePath) : undefined
  return [{ key: homePath, label: home?.label ?? '首页' }, ...(authenticated ? convert(items) : [])]
}

export function navigationTitle(items: ConsoleNavigationItem[], path: string): string | undefined {
  for (const item of items) {
    if (item.path === path.split(/[?#]/, 1)[0]) return item.label
    const title = item.children && navigationTitle(item.children, path)
    if (title) return title
  }
}
