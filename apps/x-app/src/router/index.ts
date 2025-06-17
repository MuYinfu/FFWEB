// 路由
import { createRouter, createWebHistory } from 'vue-router'

const router = createRouter({
  history: createWebHistory(),
  routes: [
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login/index.vue')
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('../views/register/index.vue')
    },
    {
      path: '/',
      name: 'Layout',
      component: () => import('../App.vue'),
      children: [
        {
          path: '',
          name: 'Home',
          component: () => import('../views/home/index.vue')
        },
        {
          path: 'growth-data',
          name: 'GrowthData',
          component: () => import('../views/GrowthDataPage.vue')
        },
        {
          path: 'commercial-data',
          name: 'CommercialData',
          component: () => import('../views/CommercialDataPage.vue')
        },
        {
          path: 'settings',
          name: 'Settings',
          component: () => import('../views/SettingsPage.vue')
        },
        {
          path: 'app/:id',
          name: 'AppDetail',
          component: () => import('../views/AppDetailPage.vue')
        },
        {
          path: 'team',
          name: 'TeamManagement',
          component: () => import('../views/TeamManagementPage.vue')
        }
      ]
    }
  ]
})

export default router
