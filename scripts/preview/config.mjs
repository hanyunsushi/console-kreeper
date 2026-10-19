export function previewConfiguration(backends, env = process.env) {
  if (!backends) return { port: 4311, fixture: true, proxyAPI: 'http://127.0.0.1:4314', aiAPI: 'http://127.0.0.1:4314' }
  const origin = key => {
    let value
    try { value = new URL(env[key]) } catch { throw new Error(`本地后端模式必须显式设置 ${key}`) }
    if (!['http:', 'https:'].includes(value.protocol) || !['127.0.0.1', 'localhost', '[::1]'].includes(value.hostname) || value.username || value.password || value.pathname !== '/' || value.search || value.hash) {
      throw new Error(`${key} 必须是本机后端origin，不能包含凭据、API路径或远程生产地址`)
    }
    return value.origin
  }
  return { port: 4321, fixture: false, proxyAPI: origin('CONSOLE_KREEPROXY_API_ORIGIN'), aiAPI: origin('CONSOLE_KREEPAI_API_ORIGIN') }
}
