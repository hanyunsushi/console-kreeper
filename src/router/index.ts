import { createRouter, createWebHistory } from 'vue-router'
import { authEntryPath } from '@/apps/auth-entry'
import { loadHomeMarkup } from '@/features/console-anatomy/markup'
import { canonicalProjectPath, projectRoutePattern } from '@/apps/routes'

const { pathname, search, hash } = window.location
const requested = pathname + search + hash
// Before history initialization, replace just the prefix so even original query escapes survive a direct link.
const entry = authEntryPath(window.location) ?? canonicalProjectPath(requested)
if (entry !== requested) window.history.replaceState(window.history.state, '', entry)

export const router = createRouter({
  // The Console owns root routes; Vite's base only versions static assets.
  history: createWebHistory('/'),
  routes: [
    { path: '/', name: 'console-home', component: () => {
      if (import.meta.env.PROD) void loadHomeMarkup().catch(() => {})
      return import('@/views/ConsoleHomeView.vue')
    } },
    { path: projectRoutePattern, name: 'micro-app', component: () => import('@/views/MicroAppView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

router.beforeEach(to => {
  if (to.name !== 'micro-app') return
  const path = canonicalProjectPath(to.path)
  if (path !== to.path) return { path, query: to.query, hash: to.hash, replace: true }
})

export default router
