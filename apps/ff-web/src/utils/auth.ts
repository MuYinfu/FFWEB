// 导入混合存储认证管理器
import {
  hybridAuthManager,
  simulateLogin as hybridSimulateLogin,
  simulateLogout as hybridSimulateLogout,
  type UserInfo,
  type LoginResponse,
} from './hybrid-auth';

// 重新导出类型
export type { UserInfo, LoginResponse };

// 使用混合存储认证管理器作为默认导出
export const authManager = hybridAuthManager;

// 重新导出模拟登录功能
export const simulateLogin = hybridSimulateLogin;
export const simulateLogout = hybridSimulateLogout;
