export function publishedVersion(value: unknown): string | undefined {
  return typeof value === 'string' && value.trim() ? value.trim() : undefined
}

// 品牌标识 / 数字展示：项目版本来自当前挂载；Console首页只显示产品版本，发布号留在运维元数据。
export function brandVersion(projectLabel: string | undefined, version: unknown, consoleVersion: unknown) {
  return {
    label: projectLabel ?? 'Console',
    version: publishedVersion(projectLabel ? version : consoleVersion),
  }
}
import type { ConsoleVersionStatus, ProjectKey } from '../contracts/microfrontend'

export interface ProjectVersionSnapshot {
  version?: string
  status?: ConsoleVersionStatus
  available: boolean
}

// 数字展示：仅记住每个项目确认的版本元数据；重挂载/重试不抹掉已发现更新。
export function mergeProjectVersion(previous: ProjectVersionSnapshot | undefined, version: unknown, status?: ConsoleVersionStatus): ProjectVersionSnapshot {
  const reported = publishedVersion(version)
  const changed = !!reported && !!previous?.version && reported !== previous.version
  const base = changed ? undefined : previous
  const next = {
    version: reported ?? previous?.version,
    status: status ?? base?.status,
    available: status?.state === 'current' ? false : status?.state === 'available' || base?.available === true,
  }
  return previous && previous.version === next.version && previous.available === next.available &&
    previous.status?.state === next.status?.state && previous.status?.latest === next.status?.latest ? previous : next
}

export function restoreProjectVersion(storage: Storage | undefined, project: ProjectKey): ProjectVersionSnapshot | undefined {
  try {
    const raw = storage?.getItem(`console-version:${project}:1`)
    if (!raw || raw.length > 2048) return
    const value = JSON.parse(raw)
    const version = publishedVersion(value.version)
    if (!version || typeof value.available !== 'boolean') return
    const latest = publishedVersion(value.status?.latest)
    return { version, available: value.available, status: { state: value.available ? 'available' : 'idle', ...(latest ? { latest } : {}) } }
  } catch { return }
}

export function saveProjectVersion(storage: Storage | undefined, project: ProjectKey, value: ProjectVersionSnapshot) {
  try { storage?.setItem(`console-version:${project}:1`, JSON.stringify(value)) } catch { /* 无存储时保留本次会话内存状态。 */ }
}
