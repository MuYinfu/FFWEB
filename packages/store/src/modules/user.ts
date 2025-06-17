import { defineStore } from 'pinia';
import { ref, computed } from 'vue';
import { store } from '../hooks/use-store';

export const useUserStore = defineStore('user', () => {
  const token = ref<string>('');

  // Getter：获取 token
  const getToken = computed(() => token.value);

  // Action：设置 token
  function setToken(newToken: string) {
    token.value = newToken;
  }

  return {
    token,
    getToken,
    setToken,
  };
});

export function useUserStoreHook() {
  return useUserStore(store);
}
