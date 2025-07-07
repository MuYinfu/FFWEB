/**
 * 用户信息接口
 */
export interface UserInfo {
  id: string | number;
  username: string;
  email: string;
  phone_number: number;
  password?: string;
  company?: string;
  cookie: string;
  avatar?: string;
  roles: string[];
  permissions: string[];
}

/**
 *
 *
 *
 * {
 *     "id": 3,
 *     "email": "muyinfu@163.com",
 *     "phone_number": 15097386441,
 *     "password": "",
 *     "company": "追觅科技",
 *     "cookie": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJ1c2VyX2lkIjoibXV5aW5mdUAxNjMuY29tIiwiZXhwIjoxNzUyMTE0NzMzLCJpYXQiOjE3NTE4NTU1MzN9.zlyqISvgVf9HXA_mGnrVAjkE-PTAkCYrj9didpifiUM"
 * }
 */

/**
 * 登录响应接口
 */
export interface LoginResponse {
  token: string;
  user_info: UserInfo;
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
