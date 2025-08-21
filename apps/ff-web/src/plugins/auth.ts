import type { App } from 'vue';
import { authManager } from '@/utils/auth';

/**
 * 认证插件 - 用于初始化认证状态
 */
export default {
  install(app: App) {
    // 尝试从本地存储恢复登录状态
    try {
      // 首先尝试从记住的登录状态恢复
      if (!authManager.isLoggedIn()) {
        authManager.restoreFromRemembered();
      }
      console.log(authManager.getToken());
      console.log('认证状态初始化完成');
    } catch (error) {
      console.error('初始化认证状态失败:', error);
      authManager.clearLoginState();
    }

    // 将认证管理器添加到全局属性
    app.config.globalProperties.$auth = authManager;
  },
};
