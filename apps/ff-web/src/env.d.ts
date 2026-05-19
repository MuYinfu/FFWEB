/// <reference types="vite/client" />

import 'vue-router';

declare module 'vue-router' {
  interface RouteMeta {
    loginGranted?: boolean;
    /** 团队管理子页：列表与可分配角色分段 */
    teamListKind?: 'internal' | 'ssp' | 'external_company';
    /** 仅这些 role_id（ad_role）可见该路由；不设则不限角色 */
    visibleRoleIds?: number[];
    /** 与后端权限码一致（如 ssp-home），优先于路径推导 */
    permissionCode?: string | string[];
    showInSideNav?: boolean;
  }
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}
