import { createRouter, createWebHistory } from 'vue-router'
import { authEntryPath } from '@/apps/auth-entry'

const entry = authEntryPath(window.location)
if (entry) window.history.replaceState(window.history.state, '', entry)

export const router = createRouter({
  // The Console owns root routes; Vite's base only versions static assets.
  history: createWebHistory('/'),
  routes: [
    { path: '/', name: 'console-home', component: () => import('@/views/ConsoleHomeView.vue') },
    { path: '/:project(kreeproxy|kreepai|marketing|authentik|openstock)/:pathMatch(.*)*', name: 'micro-app', component: () => import('@/views/MicroAppView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/' },
  ],
})

export default router
