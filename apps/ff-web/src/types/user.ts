/**
 * 用户信息接口
 */
export interface UserInfo {
  id: string | number;
  username: string;
  /** 门户账号名称（个人中心）；与 username 同步维护 */
  account_name?: string;
  role_id?: number;
  email: string;
  phone_number: number;
  password?: string;
  company?: string;
  cookie: string;
  avatar?: string;
  role: string;
  permissions: string[];
  current_media_id?: number;
  media_scope?: MediaScope[];
}

export interface MediaScope {
  media_id: number;
  media_name: string;
  role: string;
}

/**
 * 登录响应接口
 */
export interface LoginResponse {
  token: string;
  refresh_token?: string;
  current_media_id?: number;
  media_scope?: MediaScope[];
  user_info: UserInfo;
}

/**
 * 登录请求参数
 */
export interface LoginRequest {
  email?: string;
  username?: string;
  password: string;
  password_free?: number; // 7天免登录
  agree?: number;
}

/**
 * 注册用户信息
 */
export interface UserRegistrationInfo {
  company_name: string;
  phone_number: number;
  email: string;
  password: string;
  email_code: string;
  agree?: number;
}

/**
 * 注册请求参数
 */
export interface RegisterRequest {
  user_info: UserRegistrationInfo;
}

export interface CompanyRegistrationCheckResponse {
  registered: boolean;
  company_name?: string;
  admin_email?: string;
}

export interface EmailRegistrationCheckResponse {
  registered: boolean;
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
