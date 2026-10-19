// The backend selects the fixed Console callback from the preserved Host.
// QingZhou owns its session path and must keep __Host- proof cookies at /.
export function consoleAuthProxyOptions(project) {
  if (project === 'kreeproxy') return { changeOrigin: false, cookieDomainRewrite: '' }
  if (project === 'kreepai') return {
    changeOrigin: false,
    cookiePathRewrite: {
      '/api/v1/auth/oauth/oidc': '/api/kreepai/api/v1/auth/oauth/oidc',
      '/api/v1/auth/oauth': '/api/kreepai/api/v1/auth/oauth',
      '/api/v1/auth': '/api/kreepai/api/v1/auth',
    },
  }
  throw new Error('Unknown Console project')
}
