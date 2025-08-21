import http from '@/utils/http';
import type { UserInfo, ChangePasswordRequest } from '@/types/user';

/**
 * 获取当前用户信息
 */
export function getCurrentUser(): Promise<UserInfo> {
  return http.get<UserInfo>('/auth/me');
}

/**
 * 更新用户信息
 */
export function updateProfile(data: Partial<UserInfo>): Promise<UserInfo> {
  return http.put<UserInfo>('/auth/profile', data);
}

/**
 * 修改密码
 */
export function changePassword(data: ChangePasswordRequest): Promise<void> {
  return http.post('/auth/change-password', data);
}

/**
 * 获取用户权限列表
 */
export function getUserPermissions(): Promise<string[]> {
  return http.get<string[]>('/auth/permissions');
}

/**
 * 获取用户角色列表
 */
export function getUserRoles(): Promise<string[]> {
  return http.get<string[]>('/auth/roles');
}