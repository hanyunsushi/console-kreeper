import type { ProjectKey } from '../contracts/microfrontend.ts'

export interface RemoteConfig { entry: string; stylesheet: string }
const names = {
  kreeproxy: { entry: 'kreeproxy-microfrontend.js', stylesheet: 'qingzhou-frontend.css' },
  kreepai: { entry: 'kreepai-microfrontend.js', stylesheet: 'style.css' },
  marketing: { entry: 'marketing-microfrontend.js', stylesheet: 'marketing.css' },
  authentik: { entry: 'authentik-microfrontend.js', stylesheet: 'authentik.css' },
  openstock: { entry: 'openstock-microfrontend.js', stylesheet: 'openstock.css' },
}

export function resolveRemoteConfig(key: ProjectKey, configured: Partial<RemoteConfig>, env: Record<string, string | undefined>, loadedRelease?: string): RemoteConfig {
  const files = names[key]
  if (env.VITE_CONSOLE_RELEASE_ID || loadedRelease) {
    const release = loadedRelease
    if (!release) throw new Error('控制台版本资源未就绪，请刷新页面或稍后重试。')
    const base = `/releases/${release}/apps/${key}/microfrontend/`
    if (configured.entry !== base + files.entry || configured.stylesheet !== base + files.stylesheet) {
      throw new Error('控制台版本资源未就绪，请刷新页面或稍后重试。')
    }
    return { entry: configured.entry, stylesheet: configured.stylesheet }
  }
  const prefix = { kreeproxy: 'VITE_KREEPROXY_REMOTE_', kreepai: 'VITE_KREEPAI_REMOTE_', marketing: 'VITE_MARKETING_REMOTE_', authentik: 'VITE_AUTHENTIK_REMOTE_', openstock: 'VITE_OPENSTOCK_REMOTE_' }[key]
  return {
    entry: configured.entry || env[prefix + 'ENTRY'] || `/apps/${key}/microfrontend/${files.entry}`,
    stylesheet: configured.stylesheet || env[prefix + 'CSS'] || `/apps/${key}/microfrontend/${files.stylesheet}`,
  }
}
