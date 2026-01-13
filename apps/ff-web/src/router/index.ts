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
  Iphone,
  Bell,
  Document,
  List,
  Files,
  Shop,
  Promotion,
  Tools,
} from '@element-plus/icons-vue';
import { authManager } from '@/utils/auth';

// 删除 lazyLoad 函数和 preloadRoutes 函数
const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_BASE_PATH || '/'),
  routes: [
    {
      path: '/',
      redirect: '/app/app-management',
      component: () => import('../components/MainLayout.vue'),
      children: [
        {
          meta: {
            title: '应用',
            icon: Management,
            showInNav: true,
          },
          path: '/app',
          name: 'App',
          redirect: '/app/app-management',
          children: [
            {
              meta: {
                title: '应用管理',
                icon: Grid,
                showInNav: true,
              },
              path: '/app/app-management',
              name: 'AppManagement',
              component: () => import('../views/app/app-management/index.vue'),
            },
            {
              meta: {
                title: 'SDK管理',
                icon: Cpu,
                showInNav: true,
              },
              path: '/app/sdk-management',
              name: 'SdkManagement',
              component: () => import('../views/app/sdk-management/index.vue'),
            },
            {
              meta: {
                title: '广告样式编辑',
                icon: Setting,
                showInNav: false, // 不在导航中显示，通过其他页面跳转进入
              },
              path: '/app/ad-style-editor',
              name: 'AdStyleEditor',
              component: () => import('../views/app/ad-style-editor/index.vue'),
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
              component: () =>
                import('../views/data-analysis/growth/index.vue'),
            },
            {
              meta: {
                title: '用户行为',
                icon: Monitor,
                showInNav: true,
              },
              path: '/data-analysis/user-behavior',
              name: 'UserBehaviorAnalysis',
              component: () =>
                import('../views/data-analysis/user-behavior/index.vue'),
            },
            {
              meta: {
                title: '转化漏斗',
                icon: Filter,
                showInNav: true,
              },
              path: '/data-analysis/conversion-funnel',
              name: 'ConversionFunnelAnalysis',
              component: () =>
                import('../views/data-analysis/conversion-funnel/index.vue'),
            },
          ],
        },
        {
          meta: {
            title: '品牌广告',
            icon: Promotion,
            showInNav: true,
          },
          path: '/brand-advertising',
          name: 'BrandAdvertising',
          redirect: '/brand-advertising/brand-list',
          children: [
            {
              meta: {
                title: '品牌列表',
                icon: Shop,
                showInNav: true,
              },
              path: '/brand-advertising/brand-list',
              name: 'BrandList',
              component: () =>
                import('../views/brand-advertising/brand-list/index.vue'),
            },
            {
              meta: {
                title: '品牌配置',
                icon: Setting,
                showInNav: true,
              },
              path: '/brand-advertising/brand-config',
              name: 'BrandConfig',
              component: () =>
                import('../views/brand-advertising/brand-config/index.vue'),
            },
            {
              meta: {
                title: '广告列表',
                icon: List,
                showInNav: true,
              },
              path: '/brand-advertising/ad-list',
              name: 'AdList',
              component: () =>
                import('../views/brand-advertising/ad-list/index.vue'),
            },
            {
              meta: {
                title: '广告配置',
                icon: Setting,
                showInNav: true,
              },
              path: '/brand-advertising/ad-config',
              name: 'AdConfig',
              component: () =>
                import('../views/brand-advertising/ad-config/index.vue'),
            },
          ],
        },
        {
          meta: {
            title: '组件演示',
            icon: Tools,
            showInNav: true,
          },
          path: '/component-demo',
          name: 'ComponentDemo',
          redirect: '/component-demo/cascade-selector',
          children: [
            {
              meta: {
                title: '级联选择器',
                icon: Filter,
                showInNav: true,
              },
              path: '/component-demo/cascade-selector',
              name: 'CascadeSelectorDemo',
              component: () => import('../demos/cascade-selector/index.vue'),
            },
          ],
        },
        {
          meta: {
            title: 'ADX管理',
            icon: Management,
            showInNav: true,
          },
          path: '/adx-management',
          name: 'AdxManagement',
          redirect: '/adx-management/dsp',
          children: [
            {
              meta: {
                title: 'DSP媒体',
                icon: Grid,
                showInNav: true,
              },
              path: '/adx-management/dsp',
              name: 'DSPMedia',
              redirect: '/adx-management/dsp/list',
              children: [
                {
                  meta: { title: 'DSP列表', icon: List, showInNav: true },
                  path: '/adx-management/dsp/list',
                  name: 'DSPList',
                  component: () =>
                    import('../views/adx-management/dsp-media/list/index.vue'),
                },
                {
                  meta: { title: '广告位管理', icon: Setting, showInNav: true },
                  path: '/adx-management/dsp/ad-management',
                  name: 'DSPAdManagement',
                  component: () =>
                    import(
                      '../views/adx-management/dsp-media/ad-management/index.vue'
                    ),
                },
              ],
            },
            {
              meta: {
                title: 'SSP媒体',
                icon: Grid,
                showInNav: true,
              },
              path: '/adx-management/ssp',
              name: 'SSPMedia',
              redirect: '/adx-management/ssp/list',
              children: [
                {
                  meta: { title: 'SSP列表', icon: List, showInNav: true },
                  path: '/adx-management/ssp/list',
                  name: 'SSPList',
                  component: () =>
                    import('../views/adx-management/ssp-media/list/index.vue'),
                },
                {
                  meta: { title: '广告位管理', icon: Setting, showInNav: true },
                  path: '/adx-management/ssp/adslot-management',
                  name: 'SSPAdslotManagement',
                  component: () =>
                    import(
                      '../views/adx-management/ssp-media/adslot-management/index.vue'
                    ),
                },
              ],
            },
            {
              meta: {
                title: '数据看板',
                icon: DataAnalysis,
                showInNav: true,
              },
              path: '/adx-management/dashboard',
              name: 'AdxDashboard',
              redirect: '/adx-management/dashboard/request-detail',
              children: [
                {
                  meta: {
                    title: '广告请求明细',
                    icon: Document,
                    showInNav: true,
                  },
                  path: '/adx-management/dashboard/request-detail',
                  name: 'AdxRequestDetail',
                  component: () =>
                    import(
                      '../views/adx-management/dashboard/request-detail/index.vue'
                    ),
                },
                // {
                //   meta: {
                //     title: '竞价参与率',
                //     icon: TrendCharts,
                //     showInNav: true,
                //   },
                //   path: '/adx-management/dashboard/bid-participation-rate',
                //   name: 'AdxBidParticipationRate',
                //   component: () =>
                //     import(
                //       '../views/adx-management/dashboard/bid-participation-rate/index.vue'
                //     ),
                // },
                // {
                //   meta: { title: '广告主响应数', icon: List, showInNav: true },
                //   path: '/adx-management/dashboard/advertiser-response-count',
                //   name: 'AdxAdvertiserResponseCount',
                //   component: () =>
                //     import(
                //       '../views/adx-management/dashboard/advertiser-response-count/index.vue'
                //     ),
                // },
                {
                  meta: {
                    title: '广告看板',
                    icon: TrendCharts,
                    showInNav: true,
                  },
                  path: '/adx-management/dashboard/advertising-board',
                  name: 'AdxAdvertisingBoard',
                  component: () =>
                    import(
                      '../views/adx-management/dashboard/advertising-board/index.vue'
                    ),
                },
                // {
                //   meta: { title: '竞价有效性', icon: Monitor, showInNav: true },
                //   path: '/adx-management/dashboard/bid-validity',
                //   name: 'AdxBidValidity',
                //   component: () =>
                //     import(
                //       '../views/adx-management/dashboard/bid-validity/index.vue'
                //     ),
                // },
                // {
                //   meta: { title: '响应稳定性', icon: Bell, showInNav: true },
                //   path: '/adx-management/dashboard/response-stability',
                //   name: 'AdxResponseStability',
                //   component: () =>
                //     import(
                //       '../views/adx-management/dashboard/response-stability/index.vue'
                //     ),
                // },
                {
                  meta: { title: '监控', icon: Monitor, showInNav: true },
                  path: '/adx-management/dashboard/monitor',
                  name: 'AdxSspResponseMonitor',
                  component: () =>
                    import(
                      '../views/adx-management/dashboard/monitor/index.vue'
                    ),
                },
              ],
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
                  component: () =>
                    import('../views/system/profile/account-info/index.vue'),
                },
                {
                  meta: {
                    title: '密码管理',
                    icon: Key,
                    showInNav: true,
                  },
                  path: '/system/profile/password',
                  name: 'PasswordManagement',
                  component: () =>
                    import(
                      '../views/system/profile/password-management/index.vue'
                    ),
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
              component: () =>
                import('../views/system/team-management/index.vue'),
            },
          ],
        },
        {
          meta: {
            title: '超级App',
            icon: Iphone,
            showInNav: true,
          },
          path: '/super-app',
          name: 'SuperApp',
          redirect: '/super-app/ad-popup/config-list',
          children: [
            {
              meta: {
                title: '广告弹窗',
                icon: Bell,
                showInNav: true,
              },
              path: '/super-app/ad-popup',
              name: 'AdPopup',
              redirect: '/super-app/ad-popup/config-list',
              children: [
                {
                  meta: {
                    title: '配置列表',
                    icon: List,
                    showInNav: true,
                  },
                  path: '/super-app/ad-popup/config-list',
                  name: 'AdPopupConfigList',
                  component: () =>
                    import('../views/super-app/ad-popup/config-list/index.vue'),
                },
                {
                  meta: {
                    title: '弹窗配置',
                    icon: Setting,
                    showInNav: true,
                  },
                  path: '/super-app/ad-popup/popup-config',
                  name: 'AdPopupConfig',
                  component: () =>
                    import(
                      '../views/super-app/ad-popup/popup-config/index.vue'
                    ),
                },
              ],
            },
            {
              meta: {
                title: '落地页页面',
                icon: Document,
                showInNav: true,
              },
              path: '/super-app/landing-page',
              name: 'LandingPage',
              redirect: '/super-app/landing-page/column-list',
              children: [
                {
                  meta: {
                    title: '栏目列表',
                    icon: List,
                    showInNav: true,
                  },
                  path: '/super-app/landing-page/column-list',
                  name: 'ColumnList',
                  component: () =>
                    import(
                      '../views/super-app/landing-page/column-list/index.vue'
                    ),
                },
                {
                  meta: {
                    title: '栏目配置',
                    icon: Setting,
                    showInNav: true,
                  },
                  path: '/super-app/landing-page/column-config',
                  name: 'ColumnConfig',
                  component: () =>
                    import(
                      '../views/super-app/landing-page/column-config/index.vue'
                    ),
                },
                {
                  meta: {
                    title: '页面列表',
                    icon: Files,
                    showInNav: true,
                  },
                  path: '/super-app/landing-page/page-list',
                  name: 'PageList',
                  component: () =>
                    import(
                      '../views/super-app/landing-page/page-list/index.vue'
                    ),
                },
                {
                  meta: {
                    title: '页面配置',
                    icon: Setting,
                    showInNav: true,
                  },
                  path: '/super-app/landing-page/page-config',
                  name: 'PageConfig',
                  component: () =>
                    import(
                      '../views/super-app/landing-page/page-config/index.vue'
                    ),
                },
              ],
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
    next({ path: '/' });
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
export default router;
