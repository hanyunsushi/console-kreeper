// 青舟原OIDC配置要求固定API回调路径；先转到其专属Cookie路径，再交给原后端验证state/code。
export function qingzhouCallbackHandoff(req, res, next) {
  const url = new URL(req.url, 'http://localhost')
  if (url.pathname !== '/api/auth/oauth2/callback') return next()
  if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return }
  res.writeHead(307, {
    Location: `/api/kreeproxy/api/auth/oauth2/callback${url.search}`,
    'Cache-Control': 'no-store', 'Referrer-Policy': 'no-referrer',
  }).end()
}

export function authCallbackPlugin() {
  return { name: 'console-auth-callback-handoff', configureServer(server) { server.middlewares.use(qingzhouCallbackHandoff) } }
}
