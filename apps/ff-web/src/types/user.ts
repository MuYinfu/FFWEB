/**
 * 用户信息接口
 */
export interface UserInfo {
  id: string;
  username: string;
  email: string;
  avatar?: string;
  roles: string[];
  permissions: string[];
}

/**
 * 登录响应接口
 */
export interface LoginResponse {
  token: string;
  user: UserInfo;
  expiresIn: number;
}

/**
 * 登录请求参数
 */
export interface LoginRequest {
  email: string;
  password: string;
  password_free?: boolean; // 7天免登录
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
 * 修改密码请求参数
 */
export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}