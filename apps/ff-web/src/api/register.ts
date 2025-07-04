import http from '@/utils/http';
import type { RegisterRequest, ResetPasswordRequest, LoginResponse } from '@/types/user';

/**
 * 用户注册
 */
export async function register(data: RegisterRequest): Promise<LoginResponse> {
  return await http.post<LoginResponse>('/auth/register', data);
}

/**
 * 重置密码
 */
export async function resetPassword(data: ResetPasswordRequest): Promise<void> {
  await http.post('/auth/reset-password', data);
}

/**
 * 发送重置密码验证码
 */
export async function sendResetCode(email: string): Promise<void> {
  await http.post('/auth/send-reset-code', { email });
}