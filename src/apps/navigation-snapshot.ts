import { h, render } from 'vue'
import type { ConsoleNavigationItem, ProjectKey } from '../contracts/microfrontend'
import { normalizeNavigationSvg, normalizeNavigationImage, navigationImageIcon } from './navigation-icon.ts'

const storageKey = (project: ProjectKey) => `console-navigation:${project}:1`
type SnapshotItem = Omit<ConsoleNavigationItem, 'icon' | 'children'> & { svg?: string; children?: SnapshotItem[] }
export interface NavigationSnapshot { authenticated: boolean; items: ConsoleNavigationItem[] }

function iconSvg(icon: ConsoleNavigationItem['icon']): string | undefined {
  if (!icon || typeof document === 'undefined') return
  const container = document.createElement('span')
  try {
    render(h('span', [icon()]), container)
    return normalizeNavigationSvg(container.querySelector('svg')?.outerHTML)
  } catch { return }
  finally { render(null, container) }
}

export function saveNavigationSnapshot(storage: Storage | undefined, project: ProjectKey, snapshot: NavigationSnapshot) {
  if (!storage) return
  const pack = (items: ConsoleNavigationItem[]): SnapshotItem[] => items.map(item => ({
    key: item.key, label: item.label, path: item.path, activePath: item.activePath, group: item.group, public: item.public,
    iconImage: normalizeNavigationImage(item.iconImage), sidebar: item.sidebar, expanded: item.expanded, disabled: item.disabled,
    svg: iconSvg(item.icon) ?? normalizeNavigationSvg(item.iconSvg), children: item.children && pack(item.children),
  }))
  try { storage.setItem(storageKey(project), JSON.stringify({ authenticated: snapshot.authenticated, items: pack(snapshot.items) })) }
  catch { /* 存储不可用时继续使用原应用的内存菜单。 */ }
}

export function restoreNavigationSnapshot(storage: Storage | undefined, project: ProjectKey): NavigationSnapshot | undefined {
  try {
    const raw = storage?.getItem(storageKey(project))
    if (!raw || raw.length > 500000) return
    const snapshot = JSON.parse(raw)
    if (typeof snapshot.authenticated !== 'boolean' || !Array.isArray(snapshot.items)) return
    let count = 0
    const unpack = (items: unknown[], depth = 0): ConsoleNavigationItem[] => {
      if (depth > 8) return []
      return items.flatMap((value): ConsoleNavigationItem[] => {
        if (++count > 300 || !value || typeof value !== 'object') return []
        const item = value as SnapshotItem
        if (typeof item.key !== 'string' || typeof item.label !== 'string') return []
        const path = typeof item.path === 'string' && item.path.startsWith(`/${project}/`) && !/[\\\u0000-\u001f]/.test(item.path) ? item.path : undefined
        const activePath = snapshot.authenticated && path && typeof item.activePath === 'string' && item.activePath.startsWith(`/${project}/`) && !/[\\\u0000-\u001f]/.test(item.activePath) ? item.activePath : undefined
        const children = Array.isArray(item.children) ? unpack(item.children, depth + 1) : undefined
        if ((!path && !children?.length) || (!snapshot.authenticated && item.public !== true && !children?.length)) return []
        const svg = normalizeNavigationSvg(item.svg)
        return [{ key: item.key, label: item.label, path: snapshot.authenticated || item.public === true ? path : undefined,
          group: item.group === true, public: item.public === true, sidebar: item.sidebar !== false,
          expanded: item.expanded === true, disabled: item.disabled === true, children,
          ...(activePath ? { activePath } : {}),
          ...(normalizeNavigationImage(item.iconImage) ? { iconImage: normalizeNavigationImage(item.iconImage), icon: navigationImageIcon(item.iconImage) } : {}),
          ...(svg ? { icon: () => h('span', { class: 'console-navigation-snapshot-icon', innerHTML: svg }), iconSvg: svg } : {}),
        }]
      })
    }
    return { authenticated: snapshot.authenticated, items: unpack(snapshot.items) }
  } catch { return }
}

export function navigationStorage(): Storage | undefined {
  try { return window.sessionStorage } catch { return }
}
