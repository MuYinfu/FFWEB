import http, { httpAd } from '@/utils/http';
import type { LoginRequest, LoginResponse } from '@/types/user';

/**
 * 用户登录（走 VITE_AD_API_BASE_URL 域名）
 */
export function login(data: LoginRequest): Promise<LoginResponse> {
  return httpAd.post<LoginResponse>('/ad/v1/login', data);
}

export function refreshToken(refresh_token: string): Promise<{ token: string; refresh_token: string }> {
  return httpAd.post<{ token: string; refresh_token: string }>(
    '/ad/v1/refresh-token',
    { refresh_token }
  );
}

// 注意：登出功能已移至客户端实现，只需清空本地状态即可
// 如果将来需要服务端登出API，可以在此处添加

/**
 * 验证Token有效性
 */
export async function verifyToken(): Promise<boolean> {
  try {
    await http.get('/auth/verify');
    return true;
  } catch {
    return false;
  }
}