import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { previewPlugin } from './scripts/preview/plugin.mjs'
import { authCallbackPlugin } from './scripts/auth-callback.mjs'
import { consoleAuthProxyOptions } from './scripts/oidc-proxy.mjs'
import { releaseHostPlugin } from './scripts/release/host-plugin.mjs'
import { fileURLToPath, URL } from 'node:url'

export default defineConfig({
  base: process.env.CONSOLE_HOST_ASSET_BASE || '/',
  plugins: [vue(), authCallbackPlugin(), releaseHostPlugin(process.env.VITE_CONSOLE_RELEASE_ID), previewPlugin(process.env.CONSOLE_READONLY_PREVIEW === '1')],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    host: '127.0.0.1',
    port: 4310,
    proxy: {
      '/apps/openstock': { target: process.env.CONSOLE_OPENSTOCK_REMOTE_ORIGIN || 'http://127.0.0.1:5176', changeOrigin:true, rewrite:path=>path.replace(/^\/apps\/openstock/,'') },
      '/api/openstock': { target: process.env.CONSOLE_OPENSTOCK_API_ORIGIN || 'http://127.0.0.1:3000', changeOrigin:false, rewrite:path=>path.replace(/^\/api\/openstock/,'/api') },
      '/apps/authentik': { target: process.env.CONSOLE_AUTHENTIK_REMOTE_ORIGIN || 'http://127.0.0.1:4317', changeOrigin: true, rewrite: path => path.replace(/^\/apps\/authentik/, '') },
      // 微前端接入：公开客户端的用户令牌由原API校验，Cookie不跨应用转发。
      '/api/authentik': { target: process.env.CONSOLE_AUTHENTIK_API_ORIGIN || 'http://127.0.0.1:9000', changeOrigin: true, headers: { cookie: '' }, rewrite: path => path.replace(/^\/api\/authentik/, '') },
      '/apps/marketing': { target: process.env.CONSOLE_MARKETING_REMOTE_ORIGIN || 'http://127.0.0.1:4314', changeOrigin: true, rewrite: path => path.replace(/^\/apps\/marketing/, '') },
      '/api/marketing': { target: process.env.CONSOLE_MARKETING_API_ORIGIN || 'http://127.0.0.1:18087', changeOrigin: false, rewrite: path => path.replace(/^\/api\/marketing/, '') },
      '/apps/kreeproxy': {
        target: process.env.CONSOLE_KREEPROXY_REMOTE_ORIGIN || 'http://127.0.0.1:4312',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/apps\/kreeproxy/, ''),
      },
      '/apps/kreepai': {
        target: process.env.CONSOLE_KREEPAI_REMOTE_ORIGIN || 'http://127.0.0.1:4313',
        changeOrigin: true,
        rewrite: path => path.replace(/^\/apps\/kreepai/, ''),
      },
      '/api/kreeproxy': {
        target: process.env.CONSOLE_KREEPROXY_API_ORIGIN || 'http://127.0.0.1:8081',
        ...consoleAuthProxyOptions('kreeproxy'),
        rewrite: path => path.replace(/^\/api\/kreeproxy/, ''),
      },
      '/api/kreepai': {
        target: process.env.CONSOLE_KREEPAI_API_ORIGIN || 'http://127.0.0.1:8080',
        ...consoleAuthProxyOptions('kreepai'),
        rewrite: path => path.replace(/^\/api\/kreepai/, ''),
      },
      '/v1': {
        target: process.env.CONSOLE_KREEPAI_API_ORIGIN || 'http://127.0.0.1:8080',
        changeOrigin: true,
      },
      '/setup': {
        target: process.env.CONSOLE_KREEPAI_API_ORIGIN || 'http://127.0.0.1:8080',
        changeOrigin: true,
      },
    },
  },
  preview: { host: '127.0.0.1', port: 4310 },
  build: { outDir: process.env.CONSOLE_HOST_OUT_DIR || 'dist', emptyOutDir: true },
})
