// 路由
import { createRouter, createWebHistory } from 'vue-router';
import {
  Grid,
  TrendCharts,
  DataAnalysis,
  Setting,
  User,
  Filter,
  Management,
  Monitor,
  Avatar,
  Key,
  Cpu,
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
            icon: Management,
            showInNav: true,
          },
          path: '/app-management',
          name: 'AppManagement',
          redirect: '/app-management/app-list',
          children: [
            {
              meta: {
                title: '应用列表',
                icon: Grid,
                showInNav: true,
              },
              path: '/app-management/app-list',
              name: 'AppList',
              component: () => import('../views/app-management/index.vue'),
            },
            {
              meta: {
                title: 'SDK管理',
                icon: Cpu,
                showInNav: true,
              },
              path: '/app-management/sdk-management',
              name: 'SdkManagement',
              component: () => import('../views/sdk-management/index.vue'),
            },
          ],
        },
        {
          meta: {
            title: '数据分析',
            icon: DataAnalysis,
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
              name: 'GrowthAnalysis',
              component: () => import('../views/app-management/index.vue'),
            },
            {
              meta: {
                title: '用户行为',
                icon: Monitor,
                showInNav: true,
              },
              path: '/data-analysis/user-behavior',
              name: 'UserBehaviorAnalysis',
              component: () => import('../views/app-management/index.vue'),
            },
            {
              meta: {
                title: '转化漏斗',
                icon: Filter,
                showInNav: true,
              },
              path: '/data-analysis/conversion-funnel',
              name: 'ConversionFunnelAnalysis',
              component: () => import('../views/app-management/index.vue'),
            },
          ],
        },
        {
          meta: {
            title: '系统管理',
            icon: Setting,
            showInNav: true,
          },
          path: '/system',
          name: 'SystemManagement',
          redirect: '/system/profile',
          children: [
            {
              meta: {
                title: '个人中心',
                icon: Avatar,
                showInNav: true,
              },
              path: '/system/profile',
              name: 'UserProfile',
              redirect: '/system/profile/account',
              component: () => import('../views/app-management/index.vue'),
              children: [
                {
                  meta: {
                    title: '账号信息',
                    icon: User,
                    showInNav: true,
                  },
                  path: '/system/profile/account',
                  name: 'AccountInfo',
                  component: () => import('../views/app-management/index.vue'),
                },
                {
                  meta: {
                    title: '密码管理',
                    icon: Key,
                    showInNav: true,
                  },
                  path: '/system/profile/password',
                  name: 'PasswordManagement',
                  component: () => import('../views/app-management/index.vue'),
                },
              ],
            },
            {
              meta: {
                title: '团队管理',
                icon: User,
                showInNav: true,
              },
              path: '/system/team',
              name: 'TeamManagement',
              component: () => import('../views/team-management/index.vue'),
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
