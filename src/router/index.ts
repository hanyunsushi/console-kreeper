import { createRouter, createWebHistory } from 'vue-router'

export const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes: [
    { path: '/', redirect: '/kreeproxy/dashboard' },
    { path: '/:project(kreeproxy|kreepai)/:pathMatch(.*)*', name: 'micro-app', component: () => import('@/views/MicroAppView.vue') },
    { path: '/:pathMatch(.*)*', redirect: '/kreeproxy/dashboard' },
  ],
})

export default router
