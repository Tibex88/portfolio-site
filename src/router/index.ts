import { createRouter, createWebHistory } from 'vue-router'
import HomeView from '@/components/HomeView.vue'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/',
      name: 'home',
      meta: { theme: 'Sketchbook', symbol: '✳', favicon: '/image.png' },
      component: HomeView,
    },
    {
      path: '/glass',
      name: 'glass',
      meta: { theme: 'Liquid Glass', symbol: '◈', favicon: '/glass.svg' },
      component: () => import('@/glass/GlassPortfolio.vue'),
    },
    {
      path: '/signal',
      name: 'signal',
      meta: { theme: 'Signal', symbol: '⌖', favicon: '/signal.svg' },
      component: () => import('@/signal/SignalPortfolio.vue'),
    },
  ],
  scrollBehavior: () => ({ top: 0 }),
})

router.afterEach((to, _from, failure) => {
  const icon = document.querySelector<HTMLLinkElement>('link[rel="icon"]')
  const url = to.meta.favicon
  if (failure || !icon || typeof url !== 'string') return
  icon.type = url.endsWith('.svg') ? 'image/svg+xml' : 'image/png'
  icon.href = url
})

export default router
