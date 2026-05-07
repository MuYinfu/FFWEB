/// <reference types="vite/client" />

import 'vue-router';

declare module 'vue-router' {
  interface RouteMeta {
    loginGranted?: boolean;
    /** 团队管理子页：列表与可分配角色分段 */
    teamListKind?: 'internal' | 'ssp';
  }
}

declare module '*.vue' {
  import type { DefineComponent } from 'vue';
  const component: DefineComponent<{}, {}, any>;
  export default component;
}
