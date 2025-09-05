import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { store } from '../hooks/use-store';

// 用户角色类型
export type UserRole = 'internal' | 'external';

export const useUserStore = defineStore('user', () => {
  const token = ref<string>('');
  const role = ref<UserRole>('external'); // 默认为外部用户

  // 从localStorage初始化数据
  function initFromStorage() {
    const savedToken = localStorage.getItem('user_token');
    const savedRole = localStorage.getItem('user_role') as UserRole;
    
    if (savedToken) {
      token.value = savedToken;
    }
    if (savedRole && (savedRole === 'internal' || savedRole === 'external')) {
      role.value = savedRole;
    }
  }

  // 保存到localStorage
  function saveToStorage() {
    localStorage.setItem('user_token', token.value);
    localStorage.setItem('user_role', role.value);
  }

  // 清除localStorage
  function clearStorage() {
    localStorage.removeItem('user_token');
    localStorage.removeItem('user_role');
  }

  // 初始化时从localStorage加载数据
  initFromStorage();

  // Getter：获取 token
  const getToken = computed(() => token.value);

  // Getter：获取用户角色
  const getRole = computed(() => role.value);

  // Getter：判断是否为内部用户
  const isInternal = computed(() => role.value === 'internal');

  // Getter：判断是否为外部用户
  const isExternal = computed(() => role.value === 'external');

  // Action：设置 token
  function setToken(newToken: string) {
    token.value = newToken;
    saveToStorage();
  }

  // Action：设置用户角色
  function setRole(newRole: UserRole) {
    role.value = newRole;
    saveToStorage();
  }

  // Action：清除用户信息
  function clearUser() {
    token.value = '';
    role.value = 'external';
    clearStorage();
  }

  return {
    token,
    role,
    getToken,
    getRole,
    isInternal,
    isExternal,
    setToken,
    setRole,
    clearUser,
  };
});

export function useUserStoreHook() {
  return useUserStore(store);
}
