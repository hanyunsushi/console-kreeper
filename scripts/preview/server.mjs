import http from 'node:http'
import { createReadStream } from 'node:fs'
import { stat } from 'node:fs/promises'
import path from 'node:path'
import { previewApiData } from './data.mjs'

// 只读测试接口：只有显式列出的“POST查询”可读取合成数据；业务写入一律405。
export function apiHandler(req, res) {
  res.setHeader('Content-Type', 'application/json; charset=utf-8')
  res.setHeader('Cache-Control', 'no-store')
  const url = new URL(req.url, 'http://localhost')
  const readOnlyPost = req.method === 'POST' && url.pathname === '/api/v1/admin/accounts/today-stats/batch'
  if (!['GET', 'HEAD'].includes(req.method) && !readOnlyPost) {
    res.writeHead(405).end(JSON.stringify({ code: 405, message: '只读演示：不执行保存、删除、配置下发、支付或登录请求。' }))
    return
  }
  if (readOnlyPost) req.resume()
  const data = JSON.stringify({ code: 0, msg: '只读演示数据', data: previewApiData(url) })
  res.end(req.method === 'HEAD' ? undefined : data)
}
const mime = { '.js': 'text/javascript', '.css': 'text/css', '.svg': 'image/svg+xml', '.png': 'image/png', '.woff2': 'font/woff2', '.ttf': 'font/ttf', '.json': 'application/json' }
export function staticHandler(root) {
  return async (req, res) => {
    try {
      if (!['GET', 'HEAD'].includes(req.method)) { res.writeHead(405).end(); return }
      const file = path.resolve(root, '.' + decodeURIComponent(new URL(req.url, 'http://localhost').pathname))
      if (!file.startsWith(root + path.sep)) { res.writeHead(403).end(); return }
      const info = await stat(file)
      if (!info.isFile()) { res.writeHead(404).end(); return }
      res.writeHead(200, { 'Content-Type': mime[path.extname(file)] || 'application/octet-stream', 'Content-Length': info.size, 'Cache-Control': 'no-store' })
      if (req.method === 'HEAD') res.end()
      else createReadStream(file).on('error', () => res.destroy()).pipe(res)
    } catch { res.writeHead(404).end() }
  }
}
export async function listen(handler, port) {
  const server = http.createServer(handler)
  await new Promise((resolve, reject) => { server.once('error', reject); server.listen({ port, host: '127.0.0.1', backlog: 256 }, resolve) })
  return server
}
