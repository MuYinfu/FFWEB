// 路由
import { createRouter, createWebHistory } from 'vue-router';
import { Grid, TrendCharts, DataAnalysis } from '@element-plus/icons-vue';

const router = createRouter({
  history: createWebHistory('/x-app/'),
  routes: [
    {
      path: '/',
      redirect: '/app-management',
      component: () => import('@/components/MainLayout.vue'),
      children: [
        {
          meta: {
            title: '应用管理',
            icon: Grid,
            showInNav: true,
          },
          path: '/app-management',
          name: 'AppManagement',
          component: () => import('../views/app-management/index.vue'),
        },
        {
          meta: {
            title: '增长数据',
            icon: TrendCharts,
            showInNav: true,
          },
          path: '/data-growth',
          name: 'DataGrowth',
          component: () => import('../views/app-management/index.vue'), // 临时使用同一个组件
        },
        {
          meta: {
            title: '查看数据',
            icon: DataAnalysis,
            showInNav: true,
          },
          path: '/view-data',
          name: 'ViewData',
          component: () => import('../views/app-management/index.vue'), // 临时使用同一个组件
        },
      ]
    },
    
    {
      path: '/login',
      name: 'Login',
      component: () => import('../views/login/index.vue'),
    },
    {
      path: '/register',
      name: 'Register',
      component: () => import('../views/register/index.vue'),
    },
    {
      path: '/reset-password',
      name: 'ResetPassword',
      component: () => import('../views/reset-password/index.vue')
    }
  ],
});

export default router;
