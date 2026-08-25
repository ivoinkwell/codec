import { createRouter, createWebHashHistory } from 'vue-router'
import AutoMode from '../views/AutoMode.vue'
import ManualMode from '../views/ManualMode.vue'
import { setCurrentRoute, updateTitle } from '../i18n'

const router = createRouter({
  history: createWebHashHistory(),
  routes: [
    {
      path: '/',
      name: 'auto',
      component: AutoMode,
      meta: { routeKey: 'auto' }
    },
    {
      path: '/manual',
      name: 'manual',
      component: ManualMode,
      meta: { routeKey: 'manual' }
    }
  ]
})

router.afterEach((to) => {
  const routeKey = (to.meta.routeKey as string) || 'auto'
  setCurrentRoute(routeKey)
  updateTitle()
})

export default router
