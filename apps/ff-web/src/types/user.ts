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
 * 注册用户信息
 */
export interface UserRegistrationInfo {
  phone_number: number;
  email: string;
  password: string;
  company: string;
  email_code: string;
}

/**
 * 注册请求参数
 */
export interface RegisterRequest {
  user_info: UserRegistrationInfo;
}

/**
 * 注册表单数据（前端使用）
 */
export interface RegisterFormData {
  email: string;
  phone: string;
  password: string;
  confirmPassword: string;
  company: string;
  captcha: string;
  agree: boolean;
  countryCode: string;
}

/**
 * 重置密码请求参数
 */
export interface ResetPasswordRequest {
  email: string;
  new_password: string;
  email_code: string | number;
}

/**
 * 修改密码请求参数
 */
export interface ChangePasswordRequest {
  oldPassword: string;
  newPassword: string;
}
