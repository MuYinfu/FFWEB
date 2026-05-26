import { authManager } from '@/utils/auth';

/** 获取操作人信息（写入操作日志） */
export function getOperatorPayload() {
  const userInfo = authManager.getUserInfo();
  const operatorAccount =
    userInfo?.username || userInfo?.account_name || userInfo?.email || '';
  const operatorEmail = userInfo?.email || '';
  return {
    operator_account: operatorAccount,
    operator_email: operatorEmail,
  };
}
