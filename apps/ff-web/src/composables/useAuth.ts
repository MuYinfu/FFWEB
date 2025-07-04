import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { authManager, type UserInfo, type LoginResponse } from '../utils/auth';

/**
 * 登录状态管理组合式函数
 */
export function useAuth() {
  const router = useRouter();
  
  // 响应式状态
  const isLoggedIn = ref(false);
  const userInfo = ref<UserInfo | null>(null);
  const token = ref<string | null>(null);
  const isLoading = ref(false);
  const loginError = ref<string | null>(null);

  // 计算属性
  const isAuthenticated = computed(() => isLoggedIn.value && !!token.value);
  const userName = computed(() => userInfo.value?.username || '');
  const userEmail = computed(() => userInfo.value?.email || '');
  const userAvatar = computed(() => userInfo.value?.avatar || '');
  const userRoles = computed(() => userInfo.value?.roles || []);
  const userPermissions = computed(() => userInfo.value?.permissions || []);
  
  // 检查token是否即将过期
  const isTokenExpiringSoon = computed(() => {
    return isLoggedIn.value && authManager.isTokenExpiringSoon();
  });
  
  // 获取登录持续时间
  const loginDuration = computed(() => {
    return isLoggedIn.value ? authManager.getLoginDuration() : 0;
  });

  /**
   * 初始化认证状态
   */
  const initAuth = () => {
    try {
      // 首先尝试从记住的登录状态恢复
      if (!authManager.isLoggedIn()) {
        authManager.restoreFromRemembered();
      }
      
      // 更新响应式状态
      updateAuthState();
    } catch (error) {
      console.error('初始化认证状态失败:', error);
      clearAuthState();
    }
  };

  /**
   * 更新认证状态
   */
  const updateAuthState = () => {
    isLoggedIn.value = authManager.isLoggedIn();
    userInfo.value = authManager.getUserInfo();
    token.value = authManager.getToken();
    loginError.value = null;
  };

  /**
   * 清除认证状态
   */
  const clearAuthState = () => {
    isLoggedIn.value = false;
    userInfo.value = null;
    token.value = null;
    loginError.value = null;
  };

  /**
   * 登录
   */
  const login = async (loginData: LoginResponse, remember = false) => {
    try {
      isLoading.value = true;
      loginError.value = null;
      
      // 设置登录状态（包含remember参数）
      authManager.setLoginState(loginData, remember);
      
      // 设置记住登录状态
      authManager.setRememberLogin(remember);
      
      // 更新响应式状态
      updateAuthState();
      
      return true;
    } catch (error) {
      console.error('登录失败:', error);
      loginError.value = error instanceof Error ? error.message : '登录失败';
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * 登出
   */
  const logout = async (redirectToLogin = true) => {
    try {
      isLoading.value = true;
      
      // 清除登录状态
      authManager.clearLoginState();
      
      // 清除响应式状态
      clearAuthState();
      
      // 重定向到登录页
      if (redirectToLogin) {
        await router.push('/login');
      }
      
      return true;
    } catch (error) {
      console.error('登出失败:', error);
      return false;
    } finally {
      isLoading.value = false;
    }
  };

  /**
   * 刷新token
   */
  const refreshToken = async () => {
    try {
      const refreshToken = authManager.getRefreshToken();
      if (!refreshToken) {
        throw new Error('没有刷新token');
      }
      
      // 这里应该调用API刷新token
      // const response = await api.refreshToken(refreshToken);
      // authManager.updateToken(response.token, response.expiresIn);
      
      // 更新响应式状态
      updateAuthState();
      
      return true;
    } catch (error) {
      console.error('刷新token失败:', error);
      // 刷新失败，清除登录状态
      await logout();
      return false;
    }
  };

  /**
   * 更新用户信息
   */
  const updateUser = (updates: Partial<UserInfo>) => {
    try {
      authManager.updateUserInfo(updates);
      updateAuthState();
      return true;
    } catch (error) {
      console.error('更新用户信息失败:', error);
      return false;
    }
  };

  /**
   * 检查权限
   */
  const hasPermission = (permission: string): boolean => {
    return authManager.hasPermission(permission);
  };

  /**
   * 检查角色
   */
  const hasRole = (role: string): boolean => {
    return authManager.hasRole(role);
  };

  /**
   * 检查多个权限（需要全部拥有）
   */
  const hasAllPermissions = (permissions: string[]): boolean => {
    return permissions.every(permission => hasPermission(permission));
  };

  /**
   * 检查多个权限（拥有其中一个即可）
   */
  const hasAnyPermission = (permissions: string[]): boolean => {
    return permissions.some(permission => hasPermission(permission));
  };

  /**
   * 检查多个角色（需要全部拥有）
   */
  const hasAllRoles = (roles: string[]): boolean => {
    return roles.every(role => hasRole(role));
  };

  /**
   * 检查多个角色（拥有其中一个即可）
   */
  const hasAnyRole = (roles: string[]): boolean => {
    return roles.some(role => hasRole(role));
  };

  /**
   * 获取认证头
   */
  const getAuthHeader = (): Record<string, string> | null => {
    return authManager.getAuthHeader();
  };

  /**
   * 检查并处理token过期
   */
  const checkTokenExpiration = async () => {
    if (isTokenExpiringSoon.value) {
      const success = await refreshToken();
      if (!success) {
        await logout();
      }
    }
  };

  // 组件挂载时初始化
  onMounted(() => {
    initAuth();
  });

  return {
    // 状态
    isLoggedIn,
    isAuthenticated,
    userInfo,
    token,
    isLoading,
    loginError,
    
    // 计算属性
    userName,
    userEmail,
    userAvatar,
    userRoles,
    userPermissions,
    isTokenExpiringSoon,
    loginDuration,
    
    // 方法
    initAuth,
    login,
    logout,
    refreshToken,
    updateUser,
    hasPermission,
    hasRole,
    hasAllPermissions,
    hasAnyPermission,
    hasAllRoles,
    hasAnyRole,
    getAuthHeader,
    checkTokenExpiration,
  };
}