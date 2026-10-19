const aiEntries = new Set([
  '/login', '/email-verify', '/forgot-password', '/reset-password',
  '/auth/callback', '/auth/oauth/callback', '/auth/linuxdo/callback',
  '/auth/wechat/callback', '/auth/wechat/payment/callback',
  '/auth/dingtalk/callback', '/auth/dingtalk/email-completion', '/auth/oidc/callback',
])

// 后端保留原回跳地址；只接管已知入口，并完整保留原应用消费的query/hash。
export function authEntryPath(location: Pick<Location, 'pathname' | 'search' | 'hash'>): string | null {
  if (location.pathname === '/' && /^#\/oauth2\/callback(?:\?|$)/.test(location.hash)) {
    return `/kreeproxy${location.hash.slice(1)}`
  }
  return aiEntries.has(location.pathname) ? `/kreepai${location.pathname}${location.search}${location.hash}` : null
}
