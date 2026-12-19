import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/components/HomeView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      meta: { theme: 'Sketchbook', symbol: '✳' },
      component: HomeView,
    },
    {
      path: '/glass',
      name: 'glass',
      meta: { theme: 'Liquid Glass', symbol: '◈' },
      component: () => import('@/glass/GlassPortfolio.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

export default router
