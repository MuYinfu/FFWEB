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
import { authManager } from '@/utils/auth';
import { routePreloader } from '@/utils/route-preloader';

// 路由懒加载函数，支持预加载和错误处理
const lazyLoad = (componentPath: string, chunkName?: string) => {
  return () => {
    const importPromise = chunkName 
      ? import(/* @vite-ignore */ `../views/${componentPath}`)
      : import(/* @vite-ignore */ `../views/${componentPath}`);
    
    return importPromise.catch(error => {
      console.error(`Failed to load component: ${componentPath}`, error);
      // 返回一个错误组件
      return import('@/components/ErrorComponent.vue').catch(() => ({
        template: '<div>组件加载失败，请刷新页面重试</div>'
      }));
    });
  };
};

// 预加载关键路由
const preloadRoutes = () => {
  // 使用智能预加载策略
  routePreloader.setupIntelligentPreload();
  
  // 添加关键路由到预加载队列
  routePreloader.addToQueue([
    { 
      path: 'app-management/index.vue', 
      config: { 
        priority: 'high', 
        delay: 1000,
        condition: () => authManager.isLoggedIn()
      } 
    },
    { 
      path: 'profile/account-info.vue', 
      config: { 
        priority: 'medium', 
        delay: 2000,
        condition: () => authManager.isLoggedIn()
      } 
    },
    { 
      path: 'team-management/index.vue', 
      config: { 
        priority: 'low', 
        delay: 3000,
        condition: () => authManager.isLoggedIn()
      } 
    }
  ]);
};

const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_BASE_PATH || '/'),
  routes: [
    {
      path: '/',
      redirect: '/app-management',
      component: lazyLoad('../components/MainLayout.vue', 'layout'),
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
              component: lazyLoad('app-management/index.vue', 'management'),
            },
            {
              meta: {
                title: 'SDK管理',
                icon: Cpu,
                showInNav: true,
              },
              path: '/app-management/sdk-management',
              name: 'SdkManagement',
              component: lazyLoad('sdk-management/index.vue', 'management'),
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
              component: lazyLoad('app-management/index.vue', 'analytics'),
            },
            {
              meta: {
                title: '用户行为',
                icon: Monitor,
                showInNav: true,
              },
              path: '/data-analysis/user-behavior',
              name: 'UserBehaviorAnalysis',
              component: lazyLoad('app-management/index.vue', 'analytics'),
            },
            {
              meta: {
                title: '转化漏斗',
                icon: Filter,
                showInNav: true,
              },
              path: '/data-analysis/conversion-funnel',
              name: 'ConversionFunnelAnalysis',
              component: lazyLoad('app-management/index.vue', 'analytics'),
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
              children: [
                {
                  meta: {
                    title: '账号信息',
                    icon: User,
                    showInNav: true,
                  },
                  path: '/system/profile/account',
                  name: 'AccountInfo',
                  component: lazyLoad('profile/account-info.vue', 'profile'),
                },
                {
                  meta: {
                    title: '密码管理',
                    icon: Key,
                    showInNav: true,
                  },
                  path: '/system/profile/password',
                  name: 'PasswordManagement',
                  component: lazyLoad('profile/password-management.vue', 'profile'),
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
              component: lazyLoad('team-management/index.vue', 'management'),
            },
          ],
        },
      ],
    },

    {
      path: '/login',
      name: 'Login',
      component: lazyLoad('login/index.vue', 'auth'),
    },
    {
      path: '/register',
      name: 'Register',
      component: lazyLoad('register/index.vue', 'auth'),
    },
    {
      path: '/reset-password',
      name: 'ResetPassword',
      component: lazyLoad('reset-password/index.vue', 'auth'),
    },
  ],
});

// 路由导航守卫 - 检测用户登录状态
router.beforeEach(async (to, _from, next) => {
  const isLoggedIn = authManager.isLoggedIn();
  const isAuthPage = ['Login', 'Register', 'ResetPassword'].includes(
    to.name as string
  );
  const isPublicPage = isAuthPage;

  // 如果用户未登录且访问的不是公开页面，重定向到登录页
  if (!isLoggedIn && !isPublicPage) {
    next({
      name: 'Login',
      query: { redirect: to.fullPath }, // 保存重定向路径
    });
    return;
  }

  // 如果用户已登录且访问认证页面，重定向到应用列表
  if (isLoggedIn && isAuthPage) {
    next({ name: 'AppList' });
    return;
  }

  // 检查token是否即将过期
  if (isLoggedIn && authManager.isTokenExpiringSoon()) {
    try {
      // Token过期，直接重定向到登录页
      console.warn('Token即将过期，建议刷新');
    } catch (error) {
      console.error('Token刷新失败:', error);
      // 如果刷新失败，清除登录状态并重定向到登录页
      authManager.clearLoginState();
      next({
        name: 'Login',
        query: { redirect: to.fullPath, expired: 'true' },
      });
      return;
    }
  }

  next();
});

// 启动预加载
if (typeof window !== 'undefined') {
  preloadRoutes();
}

export default router;
