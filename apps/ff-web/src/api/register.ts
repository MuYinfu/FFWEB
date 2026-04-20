import { httpAd } from '@/utils/http';
import type {
  RegisterRequest,
  ResetPasswordRequest,
  CompanyRegistrationCheckResponse,
  EmailRegistrationCheckResponse,
} from '@/types/user';

/**
 * 用户注册（ad_admin /ad/v1，校验 Redis 邮箱验证码）
 */
export function register(data: RegisterRequest): Promise<void> {
  return httpAd.post('/ad/v1/register', data);
}

/**
 * 重置密码（ad_admin /ad/v1）
 */
export function resetPassword(data: ResetPasswordRequest): Promise<void> {
  return httpAd.post('/ad/v1/reset_password', data);
}

export type SendCodePurpose = 'register' | 'reset_password';

/**
 * 发送邮箱验证码（ad_admin /ad/v1）
 * @param purpose register：注册；reset_password：找回密码
 */
export function sendVerificationCode(
  email: string,
  purpose: SendCodePurpose = 'register'
): Promise<void> {
  return httpAd.post('/ad/v1/send_code', { email, purpose });
}

/**
 * 注册页公司全称失焦校验（ad_admin）
 */
export function checkCompanyRegistration(
  companyName: string
): Promise<CompanyRegistrationCheckResponse> {
  return httpAd.get<CompanyRegistrationCheckResponse>(
    '/ad/v1/company/check-registration',
    {
      params: { company_name: companyName },
    }
  );
}

/**
 * 注册页邮箱失焦校验（ad_admin）
 */
export function checkEmailRegistration(
  email: string
): Promise<EmailRegistrationCheckResponse> {
  return httpAd.get<EmailRegistrationCheckResponse>(
    '/ad/v1/email/check-registration',
    {
      params: { email },
    }
  );
}