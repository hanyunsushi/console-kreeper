// 提示信息 / 项目超链接：只存在于显式启动的本地演示；不进入生产HTML或认证代码。
export const demoToken = 'console-demo-only-not-a-production-token'
export function demoStartHtml(project) {
  const target = project === 'kreeproxy' ? '/kreeproxy/admin/nodes' : '/kreepai/admin/accounts'
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>进入本地只读演示</title><script>
const token=${JSON.stringify(demoToken)};
const existing=localStorage.getItem('auth_token');
if(existing && !existing.startsWith('console-')) {
  document.addEventListener('DOMContentLoaded',()=>{document.body.textContent='此本地域名已有其他登录态，未覆盖。请使用无痕窗口打开只读演示。'});
} else {
  localStorage.setItem('auth_token',token);
  localStorage.setItem('auth_user',JSON.stringify(${JSON.stringify({id:1,username:'只读演示管理员',email:'demo@example.test',role:'admin',status:'active',balance:128.5,concurrency:5})}));
  localStorage.removeItem('refresh_token');localStorage.removeItem('token_expires_at');
  localStorage.setItem('sub2api_locale','zh');location.replace(${JSON.stringify(target)});
}
</script><body><p>本地只读演示：正在进入合成数据页面，不连接生产服务。</p></body></html>`
}
export function previewPlugin(enabled, isolated = enabled) {
  return {
    name: 'console-local-readonly-preview', apply: 'serve',
    configureServer(server) {
      if (!isolated) return
      server.middlewares.use((req, res, next) => {
        const url = new URL(req.url, 'http://localhost')
        if (url.pathname !== '/__preview__/start') {
          if (/^\/(api|apps|setup|v1)(?:\/|$)/.test(url.pathname) &&
              !/^\/api\/(kreeproxy|kreepai)\//.test(url.pathname) &&
              !/^\/apps\/(kreeproxy|kreepai)\/microfrontend\//.test(url.pathname) &&
              !/^\/(setup|v1)(?:\/|$)/.test(url.pathname)) {
            res.writeHead(404, { 'Cache-Control': 'no-store' }).end()
          } else next()
          return
        }
        if (!enabled) { res.writeHead(404, { 'Cache-Control': 'no-store' }).end(); return }
        // 演示入口不接受非本机Host，避免DNS rebinding使演示会话出现在其他站点。
        if (!/^(?:127\.0\.0\.1|localhost):\d+$/.test(req.headers.host ?? '')) { res.writeHead(403).end(); return }
        if (req.method !== 'GET') { res.writeHead(405).end(); return }
        res.writeHead(200, { 'Content-Type': 'text/html; charset=utf-8', 'Cache-Control': 'no-store' })
        res.end(demoStartHtml(url.searchParams.get('project')))
      })
    },
  }
}
