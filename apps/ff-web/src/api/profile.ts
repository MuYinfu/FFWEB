import http from '@/utils/http';
import type { UserInfo, ChangePasswordRequest } from '@/types/user';

/**
 * 获取当前用户信息
 */
export async function getCurrentUser(): Promise<UserInfo> {
  return await http.get<UserInfo>('/auth/me');
}

/**
 * 更新用户信息
 */
export async function updateProfile(data: Partial<UserInfo>): Promise<UserInfo> {
  return await http.put<UserInfo>('/auth/profile', data);
}

/**
 * 修改密码
 */
export async function changePassword(data: ChangePasswordRequest): Promise<void> {
  await http.post('/auth/change-password', data);
}

/**
 * 获取用户权限列表
 */
export async function getUserPermissions(): Promise<string[]> {
  return await http.get<string[]>('/auth/permissions');
}

/**
 * 获取用户角色列表
 */
export async function getUserRoles(): Promise<string[]> {
  return await http.get<string[]>('/auth/roles');
}