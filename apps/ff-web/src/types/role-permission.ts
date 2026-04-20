import type { RouteRecordRaw } from 'vue-router';

export interface RoleItem {
  role_id: number;
  role_name: string;
  create_time: string;
  update_time: string;
}

export interface PermissionTreeNode {
  id: string;
  code: string;
  label: string;
  children?: PermissionTreeNode[];
}

export interface RoleListResponse {
  list: RoleItem[];
}

export interface RolePermissionResponse {
  permission_codes: string[];
}

export interface UpdateRoleRequest {
  role_name: string;
}

export interface CreateRoleRequest {
  role_name: string;
}

export interface UpdateRolePermissionRequest {
  permission_codes: string[];
}

export type AppRouteRecord = RouteRecordRaw;
