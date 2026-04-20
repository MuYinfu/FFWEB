import { httpAd } from '@/utils/http';
import type {
  CreateRoleRequest,
  RoleListResponse,
  RolePermissionResponse,
  UpdateRolePermissionRequest,
  UpdateRoleRequest,
} from '@/types/role-permission';

export function getRoleList(keyword = ''): Promise<RoleListResponse> {
  return httpAd.get<RoleListResponse>('/ad/v1/roles', {
    params: { keyword },
  });
}

export function createRole(data: CreateRoleRequest): Promise<{ ok: boolean }> {
  return httpAd.post<{ ok: boolean }>('/ad/v1/roles', data);
}

export function updateRoleName(
  roleId: number,
  data: UpdateRoleRequest
): Promise<{ ok: boolean }> {
  return httpAd.put<{ ok: boolean }>(`/ad/v1/roles/${roleId}`, data);
}

export function getRolePermissions(
  roleId: number
): Promise<RolePermissionResponse> {
  return httpAd.get<RolePermissionResponse>(`/ad/v1/roles/${roleId}/permissions`);
}

export function updateRolePermissions(
  roleId: number,
  data: UpdateRolePermissionRequest
): Promise<{ ok: boolean }> {
  return httpAd.put<{ ok: boolean }>(`/ad/v1/roles/${roleId}/permissions`, data);
}
