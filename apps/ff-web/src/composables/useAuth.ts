import { ref, computed, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { authManager } from '../utils/auth';
import type { UserInfo, LoginResponse } from '@/types/user';

/**
 * 登录状态管理组合式函数
 * 简化版本：移除RefreshToken相关复杂逻辑
 */
export function useAuth() {
  const router = useRouter();
  
  // 响应式状态
  const isLoggedIn = ref(false);
  const userInfo = ref<UserInfo | null>(null);
  const isLoading = ref(false);
  const loginError = ref<string | null>(null);

  // 计算属性
  const isAuthenticated = computed(() => isLoggedIn.value);
  const userName = computed(() => userInfo.value?.username || '');
  const userEmail = computed(() => userInfo.value?.email || '');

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
    loginError.value = null;
  };

  /**
   * 清除认证状态
   */
  const clearAuthState = () => {
    isLoggedIn.value = false;
    userInfo.value = null;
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
   * 获取认证头
   */
  const getAuthHeader = (): Record<string, string> | null => {
    return authManager.getAuthHeader();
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
    isLoading,
    loginError,
    
    // 计算属性
    userName,
    userEmail,
    
    // 方法
    initAuth,
    login,
    logout,
    updateUser,
    hasPermission,
    hasRole,
    getAuthHeader,
  };
}