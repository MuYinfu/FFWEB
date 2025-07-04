import http from '@/utils/http';
import type { LoginRequest, LoginResponse } from '@/types/user';

/**
 * 用户登录
 */
export async function login(data: LoginRequest): Promise<LoginResponse> {
  return await http.post<LoginResponse>('/api/v1/login', data);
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