import http from '@/utils/http';
import type { RegisterRequest, ResetPasswordRequest, LoginResponse } from '@/types/user';

/**
 * 用户注册
 */
export async function register(data: RegisterRequest): Promise<LoginResponse> {
  return await http.post<LoginResponse>('/api/v1/register', data);
}

/**
 * 重置密码
 */
export async function resetPassword(data: ResetPasswordRequest): Promise<void> {
  await http.post('/api/v1/reset_password', data);
}

/**
 * 发送邮箱验证码
 * 用于注册和找回密码
 */
export async function sendVerificationCode(email: string): Promise<void> {
  await http.post('/api/v1/send_code', { email });
}