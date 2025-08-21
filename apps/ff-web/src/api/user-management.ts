import http from '@/utils/http';
import type { UserInfo } from '@/types/user';

/**
 * 用户列表查询参数
 */
export interface GetUsersParams {
  page?: number;
  size?: number;
  search?: string;
}

/**
 * 用户列表响应
 */
export interface GetUsersResponse {
  users: UserInfo[];
  total: number;
}

/**
 * 获取用户列表
 */
export function getUsers(params?: GetUsersParams): Promise<GetUsersResponse> {
  return http.get<GetUsersResponse>('/users', { params });
}

/**
 * 获取用户详情
 */
export function getUser(id: string): Promise<UserInfo> {
  return http.get<UserInfo>(`/users/${id}`);
}

/**
 * 创建用户
 */
export function createUser(data: Omit<UserInfo, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserInfo> {
  return http.post<UserInfo>('/users', data);
}

/**
 * 更新用户
 */
export function updateUser(id: string, data: Partial<UserInfo>): Promise<UserInfo> {
  return http.put<UserInfo>(`/users/${id}`, data);
}

/**
 * 删除用户
 */
export function deleteUser(id: string): Promise<void> {
  return http.delete(`/users/${id}`);
}

/**
 * 重置用户密码
 */
export function resetUserPassword(id: string, newPassword: string): Promise<void> {
  return http.post(`/users/${id}/reset-password`, { newPassword });
}

/**
 * 启用/禁用用户
 */
export function toggleUserStatus(id: string, enabled: boolean): Promise<void> {
  return http.patch(`/users/${id}/status`, { enabled });
}