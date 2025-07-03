import http from '@/utils/http';
import type { LoginResponse, UserInfo } from '@/utils/auth';

/**
 * 登录请求参数
 */
export interface LoginRequest {
  email: string;
  password: string;
}

/**
 * 注册请求参数
 */
export interface RegisterRequest {
  email: string;
  password: string;
  confirmPassword: string;
  username?: string;
}

/**
 * 重置密码请求参数
 */
export interface ResetPasswordRequest {
  email: string;
  newPassword: string;
  code: string;
}

/**
 * 刷新Token请求参数
 */
export interface RefreshTokenRequest {
  refreshToken: string;
}

/**
 * 认证相关API
 */
export const authApi = {
  /**
   * 用户登录
   */
  async login(data: LoginRequest): Promise<LoginResponse> {
    return await http.post<LoginResponse>('/auth/login', data);
  },

  /**
   * 用户注册
   */
  async register(data: RegisterRequest): Promise<LoginResponse> {
    return await http.post<LoginResponse>('/auth/register', data);
  },

  /**
   * 用户登出
   */
  async logout(): Promise<void> {
    await http.post('/auth/logout');
  },

  /**
   * 刷新Token
   */
  async refreshToken(data: RefreshTokenRequest): Promise<{ token: string; expiresIn: number }> {
    return await http.post<{ token: string; expiresIn: number }>('/auth/refresh', data);
  },

  /**
   * 获取当前用户信息
   */
  async getCurrentUser(): Promise<UserInfo> {
    return await http.get<UserInfo>('/auth/me');
  },

  /**
   * 更新用户信息
   */
  async updateProfile(data: Partial<UserInfo>): Promise<UserInfo> {
    return await http.put<UserInfo>('/auth/profile', data);
  },

  /**
   * 修改密码
   */
  async changePassword(data: { oldPassword: string; newPassword: string }): Promise<void> {
    await http.post('/auth/change-password', data);
  },

  /**
   * 重置密码
   */
  async resetPassword(data: ResetPasswordRequest): Promise<void> {
    await http.post('/auth/reset-password', data);
  },

  /**
   * 发送重置密码验证码
   */
  async sendResetCode(email: string): Promise<void> {
    await http.post('/auth/send-reset-code', { email });
  },

  /**
   * 验证Token有效性
   */
  async verifyToken(): Promise<boolean> {
    try {
      await http.get('/auth/verify');
      return true;
    } catch {
      return false;
    }
  },

  /**
   * 获取用户权限列表
   */
  async getUserPermissions(): Promise<string[]> {
    return await http.get<string[]>('/auth/permissions');
  },

  /**
   * 获取用户角色列表
   */
  async getUserRoles(): Promise<string[]> {
    return await http.get<string[]>('/auth/roles');
  }
};

/**
 * 用户相关API
 */
export const userApi = {
  /**
   * 获取用户列表
   */
  async getUsers(params?: { page?: number; size?: number; search?: string }): Promise<{ users: UserInfo[]; total: number }> {
    return await http.get<{ users: UserInfo[]; total: number }>('/users', { params });
  },

  /**
   * 获取用户详情
   */
  async getUser(id: string): Promise<UserInfo> {
    return await http.get<UserInfo>(`/users/${id}`);
  },

  /**
   * 创建用户
   */
  async createUser(data: Omit<UserInfo, 'id' | 'createdAt' | 'updatedAt'>): Promise<UserInfo> {
    return await http.post<UserInfo>('/users', data);
  },

  /**
   * 更新用户
   */
  async updateUser(id: string, data: Partial<UserInfo>): Promise<UserInfo> {
    return await http.put<UserInfo>(`/users/${id}`, data);
  },

  /**
   * 删除用户
   */
  async deleteUser(id: string): Promise<void> {
    await http.delete(`/users/${id}`);
  },

  /**
   * 重置用户密码
   */
  async resetUserPassword(id: string, newPassword: string): Promise<void> {
    await http.post(`/users/${id}/reset-password`, { newPassword });
  },

  /**
   * 启用/禁用用户
   */
  async toggleUserStatus(id: string, enabled: boolean): Promise<void> {
    await http.patch(`/users/${id}/status`, { enabled });
  }
};