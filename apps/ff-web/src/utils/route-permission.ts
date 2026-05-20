export type RouteMetaLike = {
  showInNav?: boolean;
  /** 与 `vue-router` RouteMeta.loginGranted 一致，见路由表配置 */
  loginGranted?: boolean;
  /** 可见的业务 role_id（与 ad_role.role_id 一致）；不设则不限角色，仍走 RBAC */
  visibleRoleIds?: number[];
  /** 与后端权限码一致时可显式声明（如 ssp-home），优先于路径推导 */
  permissionCode?: string | string[];
  /** 默认 true；为 false 时不进入侧栏子菜单 */
  showInSideNav?: boolean;
};

/** 内部超级管理员 role_id（与 ad_role.role_id 一致） */
export const INTERNAL_SUPER_ADMIN_ROLE_ID = 1;

/** 超管无需后端下发 RBAC 即可访问的菜单 path */
const SUPER_ADMIN_GRANTED_PATHS = new Set<string>(['/system/role-permission']);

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

/** 路径转连字符权限码，如 /ssp-partner/home → ssp-partner-home */
export const pathToHyphenPermissionCode = (path: string): string => {
  return path.replace(/^\/+/, '').replace(/\/+/g, '-');
};

/** 解析登录态中的 role_id */
export const normalizeRoleIdForNav = (
  roleId?: number | string
): number | undefined => {
  if (roleId === undefined || roleId === null) return undefined;
  const n = typeof roleId === 'number' ? roleId : Number(roleId);
  return Number.isFinite(n) ? n : undefined;
};

/** meta.visibleRoleIds 未配置或为空时不限制；配置了则当前角色必须在列表中 */
export const passesRoleVisibility = (
  meta: RouteMetaLike | undefined,
  roleId: number | undefined
): boolean => {
  const ids = meta?.visibleRoleIds;
  if (!ids?.length) return true;
  if (roleId === undefined) return false;
  return ids.includes(roleId);
};

/**
 * 团队管理子 Tab 默认落地路径（与路由 meta.visibleRoleIds 一致）
 * - 内部员工：role 1、3
 * - 外部公司账号 / SSP：role 1、2（默认仍优先 SSP 子路径以保持原行为）
 */
export const defaultTeamManagementTabPath = (
  roleId: number | undefined
): string | null => {
  if (roleId === undefined) return null;
  const canInternal = [1, 3].includes(roleId);
  const canSsp = [1, 2].includes(roleId);
  if (canInternal && canSsp) return '/system/team/internal';
  if (canInternal) return '/system/team/internal';
  if (canSsp) return '/system/team/external-ssp';
  return null;
};

/** 路由 meta 声明「已登录即有」时返回 true（配置在路由表 meta.loginGranted） */
export const isLoginGrantedMeta = (
  meta: RouteMetaLike | undefined
): boolean => meta?.loginGranted === true;

function permissionCodesFromMeta(meta: RouteMetaLike | undefined): string[] {
  const pc = meta?.permissionCode;
  if (!pc) return [];
  return Array.isArray(pc) ? pc : [pc];
}
/** 内部超管访问「角色权限」等固定页：不依赖 permissions 数组 */
export const isSuperAdminRolePermissionBypass = (
  path: string,
  roleId?: number | string
): boolean => {
  const rid = normalizeRoleIdForNav(roleId);
  return rid === INTERNAL_SUPER_ADMIN_ROLE_ID && SUPER_ADMIN_GRANTED_PATHS.has(path);
};

/** 路由是否可访问（RBAC + 角色可见性 + 超管白名单） */
export const canAccessPath = (
  path: string,
  permissions: string[],
  roleId?: number | string,
  meta?: RouteMetaLike
): boolean => {
  if (ROOT_PATHS.has(path)) {
    return true;
  }
  const rid = normalizeRoleIdForNav(roleId);
  if (meta && !passesRoleVisibility(meta, rid)) {
    return false;
  }
  if (isLoginGrantedMeta(meta)) {
    return true;
  }
  if (isSuperAdminRolePermissionBypass(path, rid)) {
    return true;
  }
  return hasPermissionForPath(path, permissions);
};

export const hasPermissionForPath = (
  path: string,
  permissions: string[],
  meta?: RouteMetaLike
): boolean => {
  if (ROOT_PATHS.has(path)) {
    return true;
  }
  if (!permissions || permissions.length === 0) {
    return false;
  }
  for (const c of permissionCodesFromMeta(meta)) {
    if (permissions.includes(c)) {
      return true;
    }
  }
  const code = normalizePathToPermissionCode(path);
  if (permissions.includes(code)) {
    return true;
  }
  const hyphenCode = pathToHyphenPermissionCode(path);
  if (hyphenCode && permissions.includes(hyphenCode)) {
    return true;
  }
  const parts = code.split('.');
  for (let i = parts.length - 1; i >= 1; i--) {
    const parentCode = parts.slice(0, i).join('.');
    if (permissions.includes(parentCode)) {
      return true;
    }
    const parentHyphen = parentCode.replace(/\./g, '-');
    if (parentHyphen !== parentCode && permissions.includes(parentHyphen)) {
      return true;
    }
  }
  return false;
};

const isRouteVisibleInNav = (route: NavRouteLike): boolean => {
  const meta = route.meta as RouteMetaLike | undefined;
  return Boolean(meta?.showInNav);
};

/** 侧栏是否展示该路由 */
export const isRouteVisibleInSideNav = (route: NavRouteLike): boolean => {
  const meta = route.meta as RouteMetaLike | undefined;
  if (meta?.showInSideNav === false) {
    return false;
  }
  return true;
};

export const getFirstAccessibleChildPath = (
  route: NavRouteLike,
  permissions: string[],
  roleId?: number | string
): string | null => {
  const rid = normalizeRoleIdForNav(roleId);
  const children = route.children || [];
  for (const child of children) {
    if (!isRouteVisibleInNav(child)) {
      continue;
    }
    if (!isRouteVisibleInSideNav(child)) {
      continue;
    }
    if (!passesRoleVisibility(child.meta, rid)) {
      continue;
    }
    if (
      isLoginGrantedMeta(child.meta) ||
      isSuperAdminRolePermissionBypass(child.path, rid) ||
      hasPermissionForPath(child.path, permissions)
    ) {
      return child.path;
    }
    const deepPath = getFirstAccessibleChildPath(child, permissions, rid);
    if (deepPath) {
      return deepPath;
    }
  }
  return null;
};

export const canAccessRouteTree = (
  route: NavRouteLike,
  permissions: string[],
  roleId?: number | string
): boolean => {
  if (!isRouteVisibleInNav(route)) {
    return false;
  }
  const rid = normalizeRoleIdForNav(roleId);
  if (!passesRoleVisibility(route.meta, rid)) {
    return false;
  }
  if (
    isLoginGrantedMeta(route.meta) ||
    isSuperAdminRolePermissionBypass(route.path, rid) ||
    hasPermissionForPath(route.path, permissions)
  ) {
    return true;
  }
  const children = route.children || [];
  return children.some((child) =>
    canAccessRouteTree(child, permissions, rid)
  );
};
