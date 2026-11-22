import { defineConfig } from 'vite'
import vue from '@vitejs/plugin-vue'
import { previewPlugin } from './scripts/preview/plugin.mjs'
import { previewConfiguration } from './scripts/preview/config.mjs'
import { authCallbackPlugin } from './scripts/auth-callback.mjs'
import { consoleAuthProxyOptions } from './scripts/oidc-proxy.mjs'
import { releaseHostPlugin } from './scripts/release/host-plugin.mjs'
import { fileURLToPath, URL } from 'node:url'

const fixturePreview = process.env.CONSOLE_READONLY_PREVIEW === '1'
const localBackends = !fixturePreview && process.env.CONSOLE_BACKENDS_PREVIEW === '1' ? previewConfiguration(true) : undefined
const isolatedPreview = fixturePreview || !!localBackends
const pinnedRelease = isolatedPreview ? undefined : process.env.VITE_CONSOLE_RELEASE_ID

export default defineConfig({
  base: process.env.CONSOLE_HOST_ASSET_BASE || '/',
  // Immutable releases and isolated previews must not inherit ambient VITE_* remote URLs.
  envDir: pinnedRelease || isolatedPreview ? false : undefined,
  envPrefix: pinnedRelease || isolatedPreview ? [] : 'VITE_',
  define: pinnedRelease ? { 'import.meta.env.VITE_CONSOLE_RELEASE_ID': JSON.stringify(pinnedRelease) } : undefined,
  plugins: [vue(), authCallbackPlugin(), releaseHostPlugin(pinnedRelease), previewPlugin(fixturePreview, isolatedPreview)],
  resolve: {
    alias: { '@': fileURLToPath(new URL('./src', import.meta.url)) },
  },
  server: {
    host: '127.0.0.1',
    port: 4310,
    proxy: fixturePreview ? {
      '^/apps/kreeproxy/microfrontend/': { target: 'http://127.0.0.1:4312', rewrite: path => path.slice('/apps/kreeproxy'.length) },
      '^/apps/kreepai/microfrontend/': { target: 'http://127.0.0.1:4313', rewrite: path => path.slice('/apps/kreepai'.length) },
      '^/api/(kreeproxy|kreepai)/': { target: 'http://127.0.0.1:4314', rewrite: path => path.replace(/^\/api\/(kreeproxy|kreepai)/, '') },
      '^/(v1|setup)(?:/|\\?|$)': { target: 'http://127.0.0.1:4314' },
    } : localBackends ? {
      '^/apps/kreeproxy/microfrontend/': { target: `http://127.0.0.1:${localBackends.port + 1}`, changeOrigin: true, rewrite: path => path.slice('/apps/kreeproxy'.length) },
      '^/apps/kreepai/microfrontend/': { target: `http://127.0.0.1:${localBackends.port + 2}`, changeOrigin: true, rewrite: path => path.slice('/apps/kreepai'.length) },
      '^/api/kreeproxy/': { target: localBackends.proxyAPI, ...consoleAuthProxyOptions('kreeproxy'), rewrite: path => path.slice('/api/kreeproxy'.length) },
      '^/api/kreepai/': { target: localBackends.aiAPI, ...consoleAuthProxyOptions('kreepai'), rewrite: path => path.slice('/api/kreepai'.length) },
      '^/(v1|setup)(?:/|\\?|$)': { target: localBackends.aiAPI, changeOrigin: true },
    } : {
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
  build: { outDir: process.env.CONSOLE_HOST_OUT_DIR || 'dist', emptyOutDir: true, manifest: 'console-assets.json' },
})
