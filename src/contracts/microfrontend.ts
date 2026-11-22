import type { MenuOption } from 'naive-ui'

export type ProjectKey = 'kreeproxy' | 'kreepai' | 'marketing' | 'authentik' | 'openstock'

export interface TopbarAction {
  key: string
  label: string
  icon?: 'language' | 'book'
  variant?: 'standard' | 'primary'
  disabled?: boolean
  loading?: boolean
}

export interface ConsolePage {
  title: string
  description: string
}

export interface ConsoleProject {
  key: ProjectKey
  label: string
  caption: string
  defaultPath: string
  icon?: MenuOption['icon']
  options: MenuOption[]
  pages: Record<string, ConsolePage>
}

export interface ConsoleSession {
  authenticated: boolean
  isAdmin: boolean
  username: string
}
export interface ConsoleVersionStatus { state: 'idle' | 'checking' | 'current' | 'available' | 'error'; latest?: string }

export interface ConsolePresentation {
  actions: TopbarAction[]
  /** Missing means the current mount has not confirmed its identity. */
  session?: ConsoleSession
  layout: 'page' | 'content'
  header?: { mounted: boolean; title: string; ready?: boolean }
  /** Actual application version published by this mount; omitted by older children. */
  version?: string
  versionStatus?: ConsoleVersionStatus
}

export interface ConsoleVersionPublication {
  onVersionStatus?: (status: ConsoleVersionStatus) => void
  /** Publish the application's own version; an empty string clears it. */
  onVersion?: (version: string) => void
}
export interface ConsoleNavigationItem {
  key: string
  label: string
  path?: string
  group?: boolean
  public?: boolean
  sidebar?: boolean
  expanded?: boolean
  /** Native detail route highlighted by this entry; does not change its destination. */
  activePath?: string
  /** Static SVG published by a trusted child app; the Host owns its slot and color. */
  iconSvg?: string
  /** Bundled PNG asset logo only; external URLs are not accepted by the Host. */
  iconImage?: string
  icon?: MenuOption['icon']
  disabled?: boolean
  children?: ConsoleNavigationItem[]
}
