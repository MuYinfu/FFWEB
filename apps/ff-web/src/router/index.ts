// 路由
import {
  createRouter,
  createWebHistory,
  type Router,
} from 'vue-router';
import {
  Menu,
  Grid,
  TrendCharts,
  DataLine,
  Setting,
  User,
  Tools,
  UserFilled,
  OfficeBuilding,
  Management,
  Monitor,
  HomeFilled,
  Key,
  Cpu,
  Document,
  List,
} from '@element-plus/icons-vue';
import { authManager } from '@/utils/auth';
import type { RouteMetaLike } from '@/utils/route-permission';
import {
  canAccessPath,
  defaultTeamManagementTabPath,
  isLoginGrantedMeta,
  normalizeRoleIdForNav,
  passesRoleVisibility,
} from '@/utils/route-permission';

let router: Router;

const findFirstPermittedPath = (): string | null => {
  const permissions = authManager.getUserInfo()?.permissions || [];
  const rid = normalizeRoleIdForNav(authManager.getUserInfo()?.role_id);
  const root = router.getRoutes().find((item) => item.path === '/');
  if (!root?.children?.length) {
    return null;
  }

  const walk = (routes: typeof root.children): string | null => {
    for (const route of routes) {
      if (!route.meta?.showInNav) {
        continue;
      }
      if (!passesRoleVisibility(route.meta, rid)) {
        continue;
      }
      if (canAccessPath(route.path, permissions, rid, route.meta as RouteMetaLike)) {
        return route.path;
      }
      if (route.children?.length) {
        const childPath = walk(route.children);
        if (childPath) {
          return childPath;
        }
      }
    }
    return null;
  };

  return walk(root.children);
};

const resolveDefaultRootRedirect = (): string => {
  return findFirstPermittedPath() ?? '/welcome';
};

router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_BASE_PATH || '/'),
  routes: [
    {
      path: '/',
      redirect: () => resolveDefaultRootRedirect(),
      component: () => import('../components/MainLayout.vue'),
      children: [
        {
          path: '/welcome',
          name: 'Welcome',
          meta: {
            title: '欢迎',
            showInNav: false,
          },
          component: () => import('../views/welcome/index.vue'),
        },

        {
          meta: {
            title: '首页',
            icon: HomeFilled,
            showInNav: true,
            permissionCode: 'ssp-home',
            permissionActions: ['query'],
          },
          path: '/ssp-home',
          name: 'SspHome',
          component: () =>
            import('../views/ssp-parterner/home/index.vue'),
        },
        {
          meta: {
            title: '广告位',
            icon: Grid,
            showInNav: true,
            permissionCode: 'ssp-media',
          },
          path: '/ssp-media',
          name: 'SspMedia',
          redirect: '/ssp-media/home',
          children: [
            {
              meta: {
                title: '媒体信息',
                icon: List,
                showInNav: true,
                permissionCode: 'ssp-media-home',
              },
              path: '/ssp-media/home',
              name: 'SspMediaHome',
              redirect: '/ssp-media/info',
              children: [
                {
                  meta: {
                    title: '媒体列表',
                    icon: List,
                    showInNav: true,
                    permissionCode: 'ssp-media-info',
                    permissionActions: ['query','create','edit','delete'],
                  },
                  path: '/ssp-media/info',
                  name: 'SspMediaInfo',
                  component: () =>
                    import('../views/ssp-parterner/media/info/index.vue'),
                },
                {
                  meta: {
                    title: '广告位管理',
                    icon: Grid,
                    showInNav: true,
                    permissionCode: 'ssp-media-adslot',
                    permissionActions: ['query','create','edit','delete'],
                  },
                  path: '/ssp-media/adslot',
                  name: 'SspMediaAdslot',
                  component: () =>
                    import('../views/ssp-parterner/media/adslot/index.vue'),
                },
              ],
            },
          ],
        },
        {
          meta: {
            title: '报表',
            icon: TrendCharts,
            showInNav: true,
            permissionCode: 'ssp-monitor',
            permissionActions: ['query'],
          },
          path: '/ssp-monitor',
          name: 'SspMonitor',
          component: () =>
            import('../views/ssp-parterner/monitor/index.vue'),
        },
        {
          meta: {
            title: '接入',
            icon: Key,
            showInNav: true,
            permissionCode: 'ssp-integration',
            permissionActions: ['query'],
          },
          path: '/ssp-integration',
          name: 'SspIntegration',
          component: () =>
            import('../views/ssp-parterner/integration/layout.vue'),
        },

        // 内部路由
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
                icon: Menu,
                showInNav: true,
              },
              path: '/adx-management/dsp',
              name: 'DSPMedia',
              redirect: '/adx-management/dsp/list',
              children: [
                {
                  meta: { 
                    title: 'DSP列表',
                    icon: List,
                    showInNav: true,
                    permissionActions: ['query', 'create', 'edit'], 
                  },
                  path: '/adx-management/dsp/list',
                  name: 'DSPList',
                  component: () =>
                    import('../views/adx-management/dsp-media/list/index.vue'),
                },
                {
                  meta: {
                    title: 'DSP日志',
                    icon: List,
                    showInNav: false,
                  },
                  path: '/adx-management/dsp/list/:id/log',
                  name: 'DSPLog',
                  component: () =>
                    import('../views/adx-management/dsp-media/list/log/index.vue'),
                },
                {
                  meta: { 
                    title: '广告位管理', 
                    icon: Setting, 
                    showInNav: true,
                    permissionActions: ['query', 'create', 'edit'], 
                  },
                  path: '/adx-management/dsp/ad-management',
                  name: 'DSPAdManagement',
                  component: () =>
                    import(
                      '../views/adx-management/dsp-media/ad-management/index.vue'
                    ),
                },
                {
                  meta: {
                    title: '广告位日志',
                    icon: Setting,
                    showInNav: false,
                  },
                  path: '/adx-management/dsp/ad-management/:id/log',
                  name: 'DSPAdslotLog',
                  component: () =>
                    import(
                      '../views/adx-management/dsp-media/ad-management/log/index.vue'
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
                  meta: { 
                    title: 'SSP列表', 
                    icon: List, 
                    showInNav: true,
                    permissionActions: ['query', 'create', 'edit', 'delete'],
                  },
                  path: '/adx-management/ssp/list',
                  name: 'SSPList',
                  component: () =>
                    import('../views/adx-management/ssp-media/list/index.vue'),
                },
                {
                  meta: {
                    title: 'SSP日志',
                    icon: List,
                    showInNav: false,
                  },
                  path: '/adx-management/ssp/list/:id/log',
                  name: 'SSPLog',
                  component: () =>
                    import('../views/adx-management/ssp-media/list/log/index.vue'),
                },
                {
                  meta: { 
                    title: '广告位管理', 
                    icon: Setting, 
                    showInNav: true,
                    permissionActions: ['query', 'create', 'edit'],  
                  },
                  path: '/adx-management/ssp/adslot-management',
                  name: 'SSPAdslotManagement',
                  component: () =>
                    import(
                      '../views/adx-management/ssp-media/adslot-management/index.vue'
                    ),
                },
                {
                  meta: {
                    title: '广告位日志',
                    icon: Setting,
                    showInNav: false,
                  },
                  path: '/adx-management/ssp/adslot-management/:id/log',
                  name: 'SSPAdslotLog',
                  component: () =>
                    import(
                      '../views/adx-management/ssp-media/adslot-management/log/index.vue'
                    ),
                },
              ],
            },
            {
              meta: {
                title: '数据看板',
                icon: DataLine,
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

        // 公共路由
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
                icon: HomeFilled,
                showInNav: true,
                loginGranted: true,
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
                    loginGranted: true,
                    permissionActions: ['query', 'edit'],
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
                    permissionActions: ['query', 'edit'],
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
                icon: UserFilled,
                showInNav: true,
                permissionActions: ['query', 'create', 'edit', 'delete'],
              },
              path: '/system/team',
              name: 'TeamManagement',
              redirect: '/system/team/internal',
              children: [
                {
                  meta: {
                    title: '内部员工',
                    icon: User,
                    showInNav: true,
                    permissionActions: ['query', 'create', 'edit', 'delete'],
                    teamListKind: 'internal',
                    visibleRoleIds: [1, 3],
                  },
                  path: '/system/team/internal',
                  name: 'TeamManagementInternal',
                  component: () =>
                    import('../views/system/team-management/member.vue'),
                },
                {
                  meta: {
                    title: '外部公司员工',
                    icon: Management,
                    showInNav: true,
                    permissionActions: ['query', 'create', 'edit', 'delete'],
                    teamListKind: 'external_company',
                    visibleRoleIds: [1, 2],
                  },
                  path: '/system/team/external-company',
                  name: 'TeamManagementExternalCompany',
                  component: () =>
                    import('../views/system/team-management/out-member.vue'),
                },
                {
                  meta: {
                    title: '外部合作方（SSP）',
                    icon: OfficeBuilding,
                    showInNav: true,
                    permissionActions: ['query', 'create', 'edit', 'delete'],
                    teamListKind: 'ssp',
                    visibleRoleIds: [1, 2],
                  },
                  path: '/system/team/external-ssp',
                  name: 'TeamManagementExternalSsp',
                  component: () =>
                    import('../views/system/team-management/ssp-partner.vue'),
                },
              ],
            },
            {
              meta: {
                title: '角色权限',
                icon: Tools,
                showInNav: true,
                permissionActions: ['query', 'edit'],
                visibleRoleIds: [1],
              },
              path: '/system/role-permission',
              name: 'RolePermission',
              component: () =>
                import('../views/system/role-permission/index.vue'),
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
  const userInfo = authManager.getUserInfo();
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

  if (isLoggedIn && isAuthPage) {
    next({ path: '/' });
    return;
  }

  if (isLoggedIn && !isAuthPage && to.path !== '/') {
    const permissions = userInfo?.permissions || [];
    const rid = normalizeRoleIdForNav(userInfo?.role_id);
    const destMeta = to.matched[to.matched.length - 1]?.meta as
      | RouteMetaLike
      | undefined;
    const loginGranted = to.matched.some((r) => isLoginGrantedMeta(r.meta));
    if (!loginGranted && !canAccessPath(to.path, permissions, rid, destMeta)) {
      const fallbackPath = findFirstPermittedPath();
      if (fallbackPath && fallbackPath !== to.path) {
        next({ path: fallbackPath, replace: true });
      } else {
        next({ path: '/welcome', replace: true });
      }
      return;
    }

    const blockedByRole = to.matched.some(
      (r) => !passesRoleVisibility(r.meta, rid)
    );
    if (blockedByRole) {
      const teamFallback = defaultTeamManagementTabPath(rid);
      if (teamFallback && teamFallback !== to.path) {
        next({ path: teamFallback, replace: true });
        return;
      }
      const fallbackPath = findFirstPermittedPath();
      if (fallbackPath && fallbackPath !== to.path) {
        next({ path: fallbackPath, replace: true });
      } else {
        next({ path: '/welcome', replace: true });
      }
      return;
    }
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
