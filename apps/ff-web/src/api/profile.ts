import http from '@/utils/http';
import { httpAd } from '@/utils/http';
import type { UserInfo, ChangePasswordRequest } from '@/types/user';

/** 门户账号信息页（与 ad_admin GET/PUT /ad/v1/me 对齐） */
export interface PortalProfile {
  company_name: string;
  account_name: string;
  email: string;
  phone: string;
}

export function getPortalProfile(): Promise<PortalProfile> {
  return httpAd.get<PortalProfile>('/ad/v1/me');
}

export function updatePortalProfile(data: {
  account_name: string;
  phone: string;
}): Promise<void> {
  return httpAd.put('/ad/v1/me', data);
}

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

/** POST /ad/v1/me/verify-current-password */
export function verifyPortalCurrentPassword(
  password: string
): Promise<{ valid: boolean }> {
  return httpAd.post<{ valid: boolean }>('/ad/v1/me/verify-current-password', {
    password,
  });
}

/** POST /ad/v1/change-password */
export function changePortalPassword(data: {
  old_password: string;
  new_password: string;
}): Promise<void> {
  return httpAd.post('/ad/v1/change-password', data);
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