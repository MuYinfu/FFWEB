// 使用相对路径导入cache
import { cache } from '@ai/cache';

/**
 * 用户信息接口
 */
export interface UserInfo {
  id: string | number;
  username: string;
  email?: string;
  avatar?: string;
  roles?: string[];
  permissions?: string[];
}

/**
 * 登录响应接口
 */
export interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: UserInfo;
  expiresIn?: number;
}

/**
 * 认证工具类
 */
class AuthManager {
  private readonly TOKEN_KEY = 'auth_token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_INFO_KEY = 'user_info';
  private readonly LOGIN_TIME_KEY = 'login_time';

  /**
   * 设置登录状态
   */
  setLoginState(loginData: LoginResponse): void {
    const { token, refreshToken, user, expiresIn } = loginData;
    
    // 设置token（使用localStorage持久化存储）
    cache.local.set(this.TOKEN_KEY, token, {
      expires: expiresIn ? expiresIn * 1000 : 7 * 24 * 60 * 60 * 1000, // 默认7天
    });
    
    // 设置刷新token
    if (refreshToken) {
      cache.local.set(this.REFRESH_TOKEN_KEY, refreshToken, {
        expires: 30 * 24 * 60 * 60 * 1000, // 30天
      });
    }
    
    // 设置用户信息
    cache.local.set(this.USER_INFO_KEY, user);
    
    // 记录登录时间
    cache.local.set(this.LOGIN_TIME_KEY, Date.now());
  }

  /**
   * 获取访问token
   */
  getToken(): string | null {
    return cache.local.get<string>(this.TOKEN_KEY);
  }

  /**
   * 获取刷新token
   */
  getRefreshToken(): string | null {
    return cache.local.get<string>(this.REFRESH_TOKEN_KEY);
  }

  /**
   * 获取用户信息
   */
  getUserInfo(): UserInfo | null {
    return cache.local.get<UserInfo>(this.USER_INFO_KEY);
  }

  /**
   * 获取登录时间
   */
  getLoginTime(): number | null {
    return cache.local.get<number>(this.LOGIN_TIME_KEY);
  }

  /**
   * 检查是否已登录
   */
  isLoggedIn(): boolean {
    const token = this.getToken();
    const userInfo = this.getUserInfo();
    return !!(token && userInfo);
  }

  /**
   * 检查token是否即将过期（提前5分钟）
   */
  isTokenExpiringSoon(): boolean {
    const loginTime = this.getLoginTime();
    if (!loginTime) return true;
    
    const now = Date.now();
    const fiveMinutes = 5 * 60 * 1000;
    const sevenDays = 7 * 24 * 60 * 60 * 1000;
    
    return (now - loginTime) > (sevenDays - fiveMinutes);
  }

  /**
   * 更新用户信息
   */
  updateUserInfo(userInfo: Partial<UserInfo>): void {
    const currentUser = this.getUserInfo();
    if (currentUser) {
      const updatedUser = { ...currentUser, ...userInfo };
      cache.local.set(this.USER_INFO_KEY, updatedUser);
    }
  }

  /**
   * 更新token
   */
  updateToken(token: string, expiresIn?: number): void {
    cache.local.set(this.TOKEN_KEY, token, {
      expires: expiresIn ? expiresIn * 1000 : 7 * 24 * 60 * 60 * 1000,
    });
    
    // 更新登录时间
    cache.local.set(this.LOGIN_TIME_KEY, Date.now());
  }

  /**
   * 清除登录状态
   */
  clearLoginState(): void {
    cache.local.remove(this.TOKEN_KEY);
    cache.local.remove(this.REFRESH_TOKEN_KEY);
    cache.local.remove(this.USER_INFO_KEY);
    cache.local.remove(this.LOGIN_TIME_KEY);
  }

  /**
   * 获取认证头
   */
  getAuthHeader(): Record<string, string> {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
  }

  /**
   * 检查用户权限
   */
  hasPermission(permission: string): boolean {
    const userInfo = this.getUserInfo();
    if (!userInfo || !userInfo.permissions) return false;
    return userInfo.permissions.includes(permission);
  }

  /**
   * 检查用户角色
   */
  hasRole(role: string): boolean {
    const userInfo = this.getUserInfo();
    if (!userInfo || !userInfo.roles) return false;
    return userInfo.roles.includes(role);
  }

  /**
   * 获取登录持续时间（毫秒）
   */
  getLoginDuration(): number {
    const loginTime = this.getLoginTime();
    return loginTime ? Date.now() - loginTime : 0;
  }

  /**
   * 设置记住登录状态（使用cookie存储）
   */
  setRememberLogin(remember: boolean): void {
    if (remember) {
      const token = this.getToken();
      const userInfo = this.getUserInfo();
      
      if (token && userInfo) {
        // 使用cookie存储，30天过期
        cache.cookie.set('remember_token', token, {
          expires: 30,
          secure: true,
          sameSite: 'strict'
        });
        
        cache.cookie.set('remember_user', userInfo, {
          expires: 30,
          secure: true,
          sameSite: 'strict'
        });
      }
    } else {
      cache.cookie.remove('remember_token');
      cache.cookie.remove('remember_user');
    }
  }

  /**
   * 从记住的登录状态恢复
   */
  restoreFromRemembered(): boolean {
    const rememberedToken = cache.cookie.get<string>('remember_token');
    const rememberedUser = cache.cookie.get<UserInfo>('remember_user');
    
    if (rememberedToken && rememberedUser) {
      this.setLoginState({
        token: rememberedToken,
        user: rememberedUser
      });
      return true;
    }
    
    return false;
  }
}

// 创建单例实例
export const authManager = new AuthManager();

// 导出类型和实例
export { AuthManager };