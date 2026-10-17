import type { MenuOption } from 'naive-ui'

export type ProjectKey = 'kreeproxy' | 'kreepai'

export interface TopbarAction {
  key: string
  label: string
  variant?: 'standard' | 'primary'
  disabled?: boolean
  loading?: boolean
}

export interface ConsolePage {
  title: string
  description: string
  actions?: TopbarAction[]
  status?: string
}

export interface ConsoleProject {
  key: ProjectKey
  label: string
  caption: string
  icon?: MenuOption['icon']
  options: MenuOption[]
  pages: Record<string, ConsolePage>
}

export interface MicroAppMountContext {
  initialPath: string
  onNavigate: (path: string) => void
  onTopbarAction: (key: string) => void
}

export interface MicroApp {
  key: ProjectKey
  mount: (container: HTMLElement, context: MicroAppMountContext) => void | (() => void)
  unmount?: () => void
}
