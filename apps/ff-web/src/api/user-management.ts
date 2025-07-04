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
export async function getUsers(params?: GetUsersParams): Promise<GetUsersResponse> {
  return await http.get<GetUsersResponse>('/users', { params });
}

/**
 * 获取用户详情
 */
export async function getUser(id: string): Promise<UserInfo> {
  return await http.get<UserInfo>(`/users/${id}`);
}

/**
 * 创建用户
 */
export async function createUser(data: Omit<UserInfo, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserInfo> {
  return await http.post<UserInfo>('/users', data);
}

/**
 * 更新用户
 */
export async function updateUser(id: string, data: Partial<UserInfo>): Promise<UserInfo> {
  return await http.put<UserInfo>(`/users/${id}`, data);
}

/**
 * 删除用户
 */
export async function deleteUser(id: string): Promise<void> {
  await http.delete(`/users/${id}`);
}

/**
 * 重置用户密码
 */
export async function resetUserPassword(id: string, newPassword: string): Promise<void> {
  await http.post(`/users/${id}/reset-password`, { newPassword });
}

/**
 * 启用/禁用用户
 */
export async function toggleUserStatus(id: string, enabled: boolean): Promise<void> {
  await http.patch(`/users/${id}/status`, { enabled });
}