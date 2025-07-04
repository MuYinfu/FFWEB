import { cookie } from '@ai/cache';
import type { CookieOptions } from '@ai/cache';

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
  refreshToken: string;
  user: UserInfo;
  expiresIn: number;
}

/**
 * 混合存储策略配置
 */
interface HybridStorageConfig {
  /** Cookie配置 */
  cookieOptions: CookieOptions;
  /** localStorage前缀 */
  localPrefix: string;
  /** 是否启用加密 */
  enableEncryption: boolean;
}

/**
 * 混合存储认证管理器
 * 实现token在cookie和localStorage的双重存储，提供容错机制
 */
class HybridAuthManager {
  private config: HybridStorageConfig;
  private readonly TOKEN_KEY = 'token';
  private readonly REFRESH_TOKEN_KEY = 'refresh_token';
  private readonly USER_INFO_KEY = 'user_info';
  private readonly LOGIN_TIME_KEY = 'login_time';
  private readonly REMEMBER_LOGIN_KEY = 'remember_login';

  constructor(config?: Partial<HybridStorageConfig>) {
    this.config = {
      cookieOptions: {
        expires: 7, // 7天
        path: '/',
        secure: location.protocol === 'https:',
        sameSite: 'lax',
        encrypt: true, // 启用加密
      },
      localPrefix: 'ff_',
      enableEncryption: true,
      ...config,
    };
  }

  /**
   * 生成localStorage的key
   */
  private getLocalKey(key: string): string {
    return `${this.config.localPrefix}${key}`;
  }

  /**
   * 双重存储：同时存储到cookie和localStorage
   */
  private setDualStorage<T>(
    key: string,
    value: T,
    options?: CookieOptions
  ): boolean {
    const cookieSuccess = cookie.set(key, value, {
      ...this.config.cookieOptions,
      ...options,
    });

    let localSuccess = false;
    try {
      localStorage.setItem(this.getLocalKey(key), JSON.stringify(value));
      localSuccess = true;
    } catch (error) {
      console.warn('Failed to save to localStorage:', error);
    }

    return cookieSuccess || localSuccess; // 至少一个成功即可
  }

  /**
   * 双重读取：优先从cookie读取，失败则从localStorage读取
   */
  private getDualStorage<T>(key: string, encrypted = false): T | null {
    // 优先从cookie读取
    const value = cookie.get<T>(key, encrypted);
    if (value !== null) {
      return value;
    }

    // 从localStorage读取作为备用
    try {
      const localValue = localStorage.getItem(this.getLocalKey(key));
      if (localValue) {
        return JSON.parse(localValue) as T;
      }
    } catch (error) {
      console.warn('Failed to read from localStorage:', error);
    }

    return null;
  }

  /**
   * 双重删除：同时从cookie和localStorage删除
   */
  private removeDualStorage(key: string): boolean {
    const cookieSuccess = cookie.remove(key);

    let localSuccess = false;
    try {
      localStorage.removeItem(this.getLocalKey(key));
      localSuccess = true;
    } catch (error) {
      console.warn('Failed to remove from localStorage:', error);
    }

    return cookieSuccess || localSuccess;
  }

  /**
   * 设置登录状态
   * @param loginData 登录响应数据
   * @param remember 是否记住登录（7天内免登录）
   */
  setLoginState(loginData: LoginResponse, remember = false): boolean {
    const now = Date.now();
    const loginTime = now.toString();

    // 根据remember参数设置有效期
    const tokenExpires = remember ? 7 : 1; // 记住登录7天，否则1天

    // 存储token（加密）
    const tokenSuccess = this.setDualStorage(this.TOKEN_KEY, loginData.token, {
      encrypt: this.config.enableEncryption,
      expires: tokenExpires,
    });

    // 存储refresh token（加密）
    const refreshTokenSuccess = this.setDualStorage(
      this.REFRESH_TOKEN_KEY,
      loginData.refreshToken,
      {
        encrypt: this.config.enableEncryption,
        expires: tokenExpires,
      }
    );

    // 存储用户信息（不加密，便于前端使用）
    const userInfoSuccess = this.setDualStorage(
      this.USER_INFO_KEY,
      loginData.user,
      {
        encrypt: false,
        expires: tokenExpires,
      }
    );

    // 存储登录时间
    const loginTimeSuccess = this.setDualStorage(
      this.LOGIN_TIME_KEY,
      loginTime,
      {
        expires: tokenExpires,
        encrypt: false,
      }
    );

    return (
      tokenSuccess && refreshTokenSuccess && userInfoSuccess && loginTimeSuccess
    );
  }

  /**
   * 获取token
   */
  getToken(): string | null {
    return this.getDualStorage<string>(
      this.TOKEN_KEY,
      this.config.enableEncryption
    );
  }

  /**
   * 获取refresh token
   */
  getRefreshToken(): string | null {
    return this.getDualStorage<string>(
      this.REFRESH_TOKEN_KEY,
      this.config.enableEncryption
    );
  }

  /**
   * 获取用户信息
   */
  getUserInfo(): UserInfo | null {
    return this.getDualStorage<UserInfo>(this.USER_INFO_KEY, false);
  }

  /**
   * 获取登录时间
   */
  getLoginTime(): number | null {
    const timeStr = this.getDualStorage<string>(this.LOGIN_TIME_KEY, false);
    return timeStr ? parseInt(timeStr, 10) : null;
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
   * 检查token是否即将过期（1小时内）
   */
  isTokenExpiringSoon(): boolean {
    const loginTime = this.getLoginTime();
    if (!loginTime) return true;

    const now = Date.now();
    const expiryTime = 7 * 24 * 60 * 60 * 1000; // 7天
    const timeUntilExpiry = expiryTime - (now - loginTime);
    const oneHour = 60 * 60 * 1000;

    return timeUntilExpiry <= oneHour;
  }

  /**
   * 更新用户信息
   */
  updateUserInfo(userInfo: Partial<UserInfo>): boolean {
    const currentUserInfo = this.getUserInfo();
    if (!currentUserInfo) return false;

    const updatedUserInfo = { ...currentUserInfo, ...userInfo };
    return this.setDualStorage(this.USER_INFO_KEY, updatedUserInfo, {
      encrypt: false,
    });
  }

  /**
   * 更新token
   */
  updateToken(token: string, refreshToken?: string): boolean {
    const tokenSuccess = this.setDualStorage(this.TOKEN_KEY, token, {
      encrypt: this.config.enableEncryption,
    });

    let refreshTokenSuccess = true;
    if (refreshToken) {
      refreshTokenSuccess = this.setDualStorage(
        this.REFRESH_TOKEN_KEY,
        refreshToken,
        {
          encrypt: this.config.enableEncryption,
        }
      );
    }

    return tokenSuccess && refreshTokenSuccess;
  }

  /**
   * 清除登录状态
   */
  clearLoginState(): boolean {
    const tokenSuccess = this.removeDualStorage(this.TOKEN_KEY);
    const refreshTokenSuccess = this.removeDualStorage(this.REFRESH_TOKEN_KEY);
    const userInfoSuccess = this.removeDualStorage(this.USER_INFO_KEY);
    const loginTimeSuccess = this.removeDualStorage(this.LOGIN_TIME_KEY);

    return (
      tokenSuccess && refreshTokenSuccess && userInfoSuccess && loginTimeSuccess
    );
  }

  /**
   * 获取认证头
   */
  getAuthHeader(): Record<string, string> | null {
    const token = this.getToken();
    return token ? { Authorization: `Bearer ${token}` } : null;
  }

  /**
   * 检查用户权限
   */
  hasPermission(permission: string): boolean {
    const userInfo = this.getUserInfo();
    return userInfo?.permissions?.includes(permission) ?? false;
  }

  /**
   * 检查用户角色
   */
  hasRole(role: string): boolean {
    const userInfo = this.getUserInfo();
    return userInfo?.roles?.includes(role) ?? false;
  }

  /**
   * 获取登录持续时间（毫秒）
   */
  getLoginDuration(): number {
    const loginTime = this.getLoginTime();
    return loginTime ? Date.now() - loginTime : 0;
  }

  /**
   * 设置记住登录状态
   */
  setRememberLogin(remember: boolean): boolean {
    return this.setDualStorage(this.REMEMBER_LOGIN_KEY, remember, {
      encrypt: false,
      expires: remember ? 7 : 1, // 记住登录7天，否则1天
    });
  }

  /**
   * 从记住的登录状态恢复
   */
  restoreFromRemembered(): boolean {
    const remembered = this.getDualStorage<boolean>(
      this.REMEMBER_LOGIN_KEY,
      false
    );
    return remembered ?? false;
  }

  /**
   * 获取存储状态诊断信息
   */
  getStorageDiagnostics(): {
    cookie: { available: boolean; hasToken: boolean };
    localStorage: { available: boolean; hasToken: boolean };
  } {
    // 检查cookie状态
    const cookieAvailable =
      typeof document !== 'undefined' && navigator.cookieEnabled;
    const cookieHasToken = cookie.has(this.TOKEN_KEY);

    // 检查localStorage状态
    let localStorageAvailable = false;
    let localStorageHasToken = false;
    try {
      localStorageAvailable = typeof localStorage !== 'undefined';
      if (localStorageAvailable) {
        localStorageHasToken =
          localStorage.getItem(this.getLocalKey(this.TOKEN_KEY)) !== null;
      }
    } catch {
      localStorageAvailable = false;
    }

    return {
      cookie: {
        available: cookieAvailable,
        hasToken: cookieHasToken,
      },
      localStorage: {
        available: localStorageAvailable,
        hasToken: localStorageHasToken,
      },
    };
  }
}

// 创建默认实例
export const hybridAuthManager = new HybridAuthManager();

// 导出类，允许创建自定义实例
export { HybridAuthManager };

/**
 * 模拟登录函数（开发环境使用）
 * @param customUserInfo 自定义用户信息
 * @param remember 是否记住登录（7天内免登录）
 */
export const simulateLogin = (
  customUserInfo?: Partial<UserInfo>,
  remember = false
) => {
  const mockLoginData: LoginResponse = {
    token: `mock_token_${Date.now()}`,
    refreshToken: `mock_refresh_${Date.now()}`,
    user: {
      id: '1',
      username: 'testuser',
      email: 'test@example.com',
      avatar: 'https://via.placeholder.com/100x100',
      roles: ['user', 'admin'],
      permissions: ['read', 'write', 'delete'],
      ...customUserInfo,
    },
    expiresIn: 7 * 24 * 60 * 60 * 1000, // 7天
  };

  // 设置登录状态并记住登录
  const loginSuccess = hybridAuthManager.setLoginState(mockLoginData, remember);
  
  // 设置记住登录状态
  hybridAuthManager.setRememberLogin(remember);
  
  return loginSuccess;
};

/**
 * 模拟登出函数（开发环境使用）
 */
export const simulateLogout = () => {
  return hybridAuthManager.clearLoginState();
};

// 在开发环境下，将模拟登录函数挂载到全局对象上，方便在控制台调用
if (import.meta.env.DEV) {
  // 扩展window对象类型以支持开发工具
  interface DevWindow extends Window {
    simulateLogin: typeof simulateLogin;
    simulateLogout: typeof simulateLogout;
    hybridAuthManager: typeof hybridAuthManager;
    getStorageDiagnostics: () => ReturnType<
      typeof hybridAuthManager.getStorageDiagnostics
    >;
  }

  const devWindow = window as unknown as DevWindow;
  devWindow.simulateLogin = simulateLogin;
  devWindow.simulateLogout = simulateLogout;
  devWindow.hybridAuthManager = hybridAuthManager;
  devWindow.getStorageDiagnostics = () =>
    hybridAuthManager.getStorageDiagnostics();
  console.log(
    '🔧 开发模式：可在控制台使用 simulateLogin()、simulateLogout() 和 getStorageDiagnostics() 进行调试'
  );
}
