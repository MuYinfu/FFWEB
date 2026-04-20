type RouteMetaLike = {
  showInNav?: boolean;
  /** 与 `vue-router` RouteMeta.loginGranted 一致，见路由表配置 */
  loginGranted?: boolean;
};
type NavRouteLike = {
  path: string;
  meta?: RouteMetaLike;
  children?: NavRouteLike[];
};

const ROOT_PATHS = new Set([
  '/',
  '/login',
  '/register',
  '/reset-password',
  '/welcome',
]);

export const normalizePathToPermissionCode = (path: string): string => {
  return path.replace(/^\/+/, '').replace(/\/+/g, '.');
};

/** 路由 meta 声明「已登录即有」时返回 true（配置在路由表 meta.loginGranted） */
export const isLoginGrantedMeta = (
  meta: RouteMetaLike | undefined
): boolean => meta?.loginGranted === true;

export const hasPermissionForPath = (
  path: string,
  permissions: string[]
): boolean => {
  if (ROOT_PATHS.has(path)) {
    return true;
  }
  if (!permissions || permissions.length === 0) {
    return false;
  }
  const code = normalizePathToPermissionCode(path);
  if (permissions.includes(code)) {
    return true;
  }
  // 若只勾选了父级路由权限，则允许访问其子路由
  const parts = code.split('.');
  for (let i = parts.length - 1; i >= 1; i--) {
    const parentCode = parts.slice(0, i).join('.');
    if (permissions.includes(parentCode)) {
      return true;
    }
  }
  return false;
};

const isRouteVisibleInNav = (route: NavRouteLike): boolean => {
  const meta = route.meta as RouteMetaLike | undefined;
  return Boolean(meta?.showInNav);
};

export const getFirstAccessibleChildPath = (
  route: NavRouteLike,
  permissions: string[]
): string | null => {
  const children = route.children || [];
  for (const child of children) {
    if (!isRouteVisibleInNav(child)) {
      continue;
    }
    if (
      isLoginGrantedMeta(child.meta) ||
      hasPermissionForPath(child.path, permissions)
    ) {
      return child.path;
    }
    const deepPath = getFirstAccessibleChildPath(child, permissions);
    if (deepPath) {
      return deepPath;
    }
  }
  return null;
};

export const canAccessRouteTree = (
  route: NavRouteLike,
  permissions: string[]
): boolean => {
  if (!isRouteVisibleInNav(route)) {
    return false;
  }
  if (
    isLoginGrantedMeta(route.meta) ||
    hasPermissionForPath(route.path, permissions)
  ) {
    return true;
  }
  const children = route.children || [];
  return children.some((child) => canAccessRouteTree(child, permissions));
};
