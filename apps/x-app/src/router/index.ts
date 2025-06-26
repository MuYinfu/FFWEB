// 路由
import { createRouter, createWebHistory } from 'vue-router';
import {
  Grid,
  TrendCharts,
  DataAnalysis,
  List,
  Setting,
  User,
  Filter,
  UserFilled,
  Lock,
} from '@element-plus/icons-vue';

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
          redirect: '/app-management/app-list',
          children: [
            {
              meta: {
                title: '应用列表',
                icon: List,
                showInNav: true,
              },
              path: '/app-management/app-list',
              name: 'AppList',
              component: () => import('../views/app-management/index.vue'),
            },
            {
              meta: {
                title: 'SDK管理',
                icon: Setting,
                showInNav: true,
              },
              path: '/app-management/sdk-list',
              name: 'SdkList',
              redirect: '/app-management/sdk-list/ios',
              children: [
                {
                  meta: {
                    title: 'iOS',
                    icon: List,
                    showInNav: true,
                  },
                  name: 'SDKIOS',
                  path: '/app-management/sdk-list/ios',
                  component: () => import('../views/app-management/index.vue'),
                },
                {
                  meta: {
                    title: '安卓',
                    icon: List,
                    showInNav: true,
                  },
                  name: 'SDKANDROID',
                  path: '/app-management/sdk-list/android',
                  component: () => import('../views/app-management/index.vue'),
                },
              ],
            },
          ],
        },
        {
          meta: {
            title: '数据分析',
            icon: TrendCharts,
            showInNav: true,
          },
          path: '/data-analysis',
          name: 'DataAnalysis',
          redirect: '/data-analysis/growth',
          children: [
            {
              meta: {
                title: '增长数据',
                icon: TrendCharts,
                showInNav: true,
              },
              path: '/data-analysis/growth',
              name: 'DataGrowth',
              component: () => import('../views/app-management/index.vue'),
            },
            {
              meta: {
                title: '用户行为',
                icon: User,
                showInNav: true,
              },
              path: '/data-analysis/behavior',
              name: 'UserBehavior',
              component: () => import('../views/app-management/index.vue'),
            },
            {
              meta: {
                title: '转化漏斗',
                icon: Filter,
                showInNav: true,
              },
              path: '/data-analysis/funnel',
              name: 'ConversionFunnel',
              component: () => import('../views/app-management/index.vue'),
            },
          ],
        },
        {
          meta: {
            title: '系统管理',
            icon: DataAnalysis,
            showInNav: true,
          },
          path: '/system',
          name: 'System',
          redirect: '/system/users',
          children: [
            {
              meta: {
                title: '用户管理',
                icon: UserFilled,
                showInNav: true,
              },
              path: '/system/users',
              name: 'UserManagement',
              component: () => import('../views/app-management/index.vue'),
            },
            {
              meta: {
                title: '权限管理',
                icon: Lock,
                showInNav: true,
              },
              path: '/system/permissions',
              name: 'PermissionManagement',
              component: () => import('../views/app-management/index.vue'),
            },
          ],
        },
      ],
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
      component: () => import('../views/reset-password/index.vue'),
    },
  ],
});

export default router;
