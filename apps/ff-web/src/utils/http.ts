import {
  createRequest,
  type AxiosResponse,
  type ResponseData,
} from '@ai/request';
import { authManager } from './auth';
import router from '@/router';
import { ElMessage } from 'element-plus';

const MID_CONTEXT_REQUIRED = 'MID_CONTEXT_REQUIRED';
const MID_CONTEXT_INVALID = 'MID_CONTEXT_INVALID';
const MID_CONTEXT_FORBIDDEN = 'MID_CONTEXT_FORBIDDEN';
const MID_ERROR_PREFIXES = [
  MID_CONTEXT_REQUIRED,
  MID_CONTEXT_INVALID,
  MID_CONTEXT_FORBIDDEN,
];

const normalizeErrorMessage = (message?: string): string => {
  if (!message) return '';
  return String(message).trim();
};

const isMidContextError = (message?: string): boolean => {
  const normalized = normalizeErrorMessage(message);
  return MID_ERROR_PREFIXES.some((prefix) => normalized.startsWith(prefix));
};

const recoverMediaContext = async (message?: string) => {
  const normalized = normalizeErrorMessage(message);
  const userInfo = authManager.getUserInfo();

  if (!userInfo) {
    authManager.clearLoginState();
    await router.push('/login');
    return;
  }

  // 无上下文/上下文非法：优先回落到可访问媒体列表中的首项
  if (
    normalized.startsWith(MID_CONTEXT_REQUIRED) ||
    normalized.startsWith(MID_CONTEXT_INVALID)
  ) {
    const fallbackMediaId = userInfo.media_scope?.[0]?.media_id;
    if (fallbackMediaId && authManager.setCurrentMediaId?.(fallbackMediaId)) {
      ElMessage.warning('媒体上下文已失效，已切换到可访问媒体');
      await router.replace({
        path: router.currentRoute.value.fullPath,
        query: {
          ...router.currentRoute.value.query,
          _media_recover_ts: String(Date.now()),
        },
      });
      return;
    }
  }

  // 越权访问：尝试回落到当前用户默认媒体
  if (normalized.startsWith(MID_CONTEXT_FORBIDDEN)) {
    const fallbackMediaId =
      userInfo.current_media_id || userInfo.media_scope?.[0]?.media_id;
    if (fallbackMediaId && authManager.setCurrentMediaId?.(fallbackMediaId)) {
      ElMessage.warning('无权访问该媒体，已回到默认媒体');
      await router.replace({
        path: router.currentRoute.value.fullPath,
        query: {
          ...router.currentRoute.value.query,
          _media_forbidden_ts: String(Date.now()),
        },
      });
      return;
    }
  }

  authManager.clearLoginState();
  await router.push('/login');
};

let refreshingPromise: Promise<boolean> | null = null;
const tryRefreshAccessToken = async (): Promise<boolean> => {
  const refreshToken = authManager.getRefreshToken?.();
  if (!refreshToken) return false;
  if (refreshingPromise) return refreshingPromise;

  refreshingPromise = (async () => {
    try {
      const response = await fetch('/ad/v1/refresh-token', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${authManager.getToken() || ''}`,
        },
        body: JSON.stringify({ refresh_token: refreshToken }),
      });
      if (!response.ok) return false;
      const payload = (await response.json()) as {
        code?: number;
        data?: { token?: string; refresh_token?: string };
      };
      if (payload.code !== 0 && payload.code !== 200) return false;
      const nextToken = payload.data?.token;
      const nextRefresh = payload.data?.refresh_token;
      if (!nextToken || !nextRefresh) return false;
      authManager.updateToken(nextToken);
      authManager.updateRefreshToken?.(nextRefresh);
      return true;
    } catch {
      return false;
    } finally {
      refreshingPromise = null;
    }
  })();

  return refreshingPromise;
};

const attachRefreshRetryInterceptor = (instance: any) => {
  instance.interceptors.response.use(
    (response: unknown) => response,
    async (error: unknown) => {
      const axiosError = error as {
        response?: { status?: number };
        config?: Record<string, unknown>;
      };
      const status = axiosError.response?.status;
      const originalConfig = axiosError.config || {};
      const retried = Boolean((originalConfig as { __retry401?: boolean }).__retry401);

      if (status === 401 && !retried) {
        (originalConfig as { __retry401?: boolean }).__retry401 = true;
        const ok = await tryRefreshAccessToken();
        if (ok) {
          return instance.request(originalConfig);
        }
        authManager.clearLoginState();
        router.push('/login');
      }

      return Promise.reject(error);
    }
  );
};

/**
 * 创建自定义 HTTP 实例，集成 authManager
 * 项目有两个后端：/api（ad_admin）、/ad/v1（ad_api），分别使用 http 与 httpAd
 */
const sharedOptions = {
  timeout: 10000,
  getToken: () => authManager.getToken(),
  onSetToken: (config: { headers: Record<string, unknown>; ignoreAuth?: boolean }, token: string | null) => {
    if (token && !config.ignoreAuth) {
      config.headers.Authorization = `Bearer ${token}`;
      const mediaId = authManager.getUserInfo()?.current_media_id;
      if (mediaId) {
        config.headers['X-Media-Id'] = String(mediaId);
      }
    }
    return config;
  },
  onRequestStart: (config: { showLoading?: boolean }) => {
    if (config.showLoading) {
      console.log('请求开始，显示loading...');
    }
  },
  onRequestEnd: (config: { showLoading?: boolean }) => {
    if (config.showLoading) {
      console.log('请求结束，隐藏loading...');
    }
  },
  onResponseSuccess: <T>(response: AxiosResponse<ResponseData<T>>): T | undefined => {
    if (response.status === 200 && response.config.responseType === 'blob') {
      return undefined;
    }
    if (
      response.status === 200 &&
      response.data &&
      typeof response.data === 'object' &&
      'code' in response.data &&
      (response.data.code === 200 || response.data.code === 0)
    ) {
      return (response.data as ResponseData<T>).data;
    }
    if (
      response.data &&
      typeof response.data === 'object' &&
      'message' in response.data
    ) {
      const message = (response.data as ResponseData<T>).message;
      if (isMidContextError(message)) {
        void recoverMediaContext(message);
      } else {
        ElMessage.error(message);
      }
    }
    return undefined;
  },
  onResponseError: (error: unknown) => {
    if (error && typeof error === 'object' && 'response' in error) {
      const axiosError = error as {
        response?: { data?: { message?: string } };
      };
      const message = axiosError.response?.data?.message;
      if (isMidContextError(message)) {
        void recoverMediaContext(message);
      }
    }
    // 401 处理由 instance 级拦截器统一负责（refresh + retry）
    return Promise.reject(error);
  },
};

// 开发模式强制同源，走 Vite proxy，避免直连后端导致跨域；构建产物用环境变量
const getApiBaseURL = () =>
  import.meta.env.DEV ? '/' : (import.meta.env.VITE_API_BASE_URL || '/');
const getAdApiBaseURL = () =>
  import.meta.env.DEV ? '/' : (import.meta.env.VITE_AD_API_BASE_URL || '/');

/** 主后台 API：/api（登录、品牌、SDK、App 等，对应 ad_admin） */
const http = createRequest({
  ...sharedOptions,
  baseURL: getApiBaseURL(),
});

/** 广告 API：/ad/v1（SSP、DSP、广告位、数据等，对应 ad_api） */
const httpAd = createRequest({
  ...sharedOptions,
  baseURL: getAdApiBaseURL(),
});

attachRefreshRetryInterceptor(http.instance as any);
attachRefreshRetryInterceptor(httpAd.instance as any);

export default http;
export { httpAd };
