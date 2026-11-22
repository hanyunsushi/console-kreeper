import { access, cp, mkdtemp, rm } from 'node:fs/promises'
import { homedir, tmpdir } from 'node:os'
import path from 'node:path'
import { createServer } from 'vite'
import { apiHandler, staticHandler, listen } from './preview/server.mjs'
import { previewConfiguration } from './preview/config.mjs'

const config = previewConfiguration(process.argv.includes('--backends'))

const proxyRoot = path.resolve(process.env.CONSOLE_KREEPROXY_DIST || path.join(homedir(), 'qing-zhou-fork/frontend/dist'))
const aiRoot = path.resolve(process.env.CONSOLE_KREEPAI_DIST || path.join(homedir(), 'sub2api-src/frontend/output'))
// 资源必须由独立项目构建；演示不会复制源码、自动构建业务仓库或访问其后端。
await Promise.all([access(path.join(proxyRoot, 'microfrontend/kreeproxy-microfrontend.js')), access(path.join(aiRoot, 'microfrontend/kreepai-microfrontend.js'))])
// 对构建产物取独立快照：业务仓库重建时，当前浏览器不读到半套Hash资源。
const snapshot = await mkdtemp(path.join(tmpdir(), 'console-readonly-preview-'))
const services = []
let vite
const close = async () => {
  await vite?.close()
  await Promise.all(services.map(server => new Promise(resolve => {
    server.close(resolve)
    server.closeAllConnections()
  })))
  await rm(snapshot, { recursive: true, force: true })
}

try {
  const proxySnapshot = path.join(snapshot, 'kreeproxy')
  const aiSnapshot = path.join(snapshot, 'kreepai')
  await cp(path.join(proxyRoot, 'microfrontend'), path.join(proxySnapshot, 'microfrontend'), { recursive: true, dereference: true })
  await cp(path.join(aiRoot, 'microfrontend'), path.join(aiSnapshot, 'microfrontend'), { recursive: true, dereference: true })
  services.push(await listen(staticHandler(proxySnapshot), config.port + 1))
  services.push(await listen(staticHandler(aiSnapshot), config.port + 2))
  if (config.fixture) services.push(await listen(apiHandler, 4314))
  Object.assign(process.env, { CONSOLE_READONLY_PREVIEW: config.fixture ? '1' : '0', CONSOLE_BACKENDS_PREVIEW: config.fixture ? '0' : '1', CONSOLE_KREEPROXY_API_ORIGIN: config.proxyAPI, CONSOLE_KREEPAI_API_ORIGIN: config.aiAPI, CONSOLE_KREEPROXY_REMOTE_ORIGIN: `http://127.0.0.1:${config.port + 1}`, CONSOLE_KREEPAI_REMOTE_ORIGIN: `http://127.0.0.1:${config.port + 2}` })
  vite = await createServer({ server: { port: config.port, strictPort: true, host: '127.0.0.1' } })
  await vite.listen()
  console.log(config.fixture
    ? '本地只读演示（合成数据，不连接生产）：http://127.0.0.1:4311/__preview__/start?project=kreepai'
    : '本地真实后端（各自登录，无演示会话）：http://127.0.0.1:4321/kreepai/login')
  for (const signal of ['SIGINT', 'SIGTERM']) process.once(signal, () => { void close().then(() => process.exit(0)) })
} catch (error) { await close(); throw error }
