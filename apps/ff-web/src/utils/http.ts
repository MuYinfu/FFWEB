import {
  createRequest,
  type AxiosResponse,
  type ResponseData,
} from '@ai/request';

type RetryableRequestConfig = AxiosResponse['config'] & {
  [AUTH_RETRY_FLAG]?: boolean;
};
import { authManager } from './auth';
import router from '@/router';
import { ElMessage } from 'element-plus';

const AUTH_RETRY_FLAG = '__authRetry';

const AUTH_ERROR_MESSAGE_PATTERNS = [
  'auth_header_invalid',
  'token无效',
  'token 无效',
  '未登录',
  '已过期',
] as const;

const matchesAuthErrorMessage = (message?: string): boolean => {
  const msg = (message || '').toLowerCase();
  if (msg.includes('refresh_token')) return false;
  return AUTH_ERROR_MESSAGE_PATTERNS.some((p) => msg.includes(p));
};

/** 后端鉴权失败：HTTP 200 + code:-1，或 @ai/request 抛出的 Error(message) */
const isAuthTokenFailure = (code?: number, message?: string): boolean => {
  if (!matchesAuthErrorMessage(message)) return false;
  return code === undefined || code === -1;
};

const shouldAttemptAuthRefresh = (url?: string): boolean => {
  const path = url || '';
  if (path.includes('/login') || path.includes('/refresh-token')) return false;
  return true;
};

const redirectToLogin = () => {
  authManager.clearLoginState();
  router.push('/login');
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

type HttpClient = ReturnType<typeof createRequest>;

/** 在 access 失效时 refresh 并重试；须替换 @ai/request 内置响应拦截器，保证最先执行 */
const setupAuthAwareResponseInterceptor = (client: HttpClient) => {
  const { instance, customOptions } = client;

  instance.interceptors.response.clear();

  // 拦截器可能返回解包后的 data（与 @ai/request 一致），与 axios 默认类型不完全匹配
  const responseUse = instance.interceptors.response.use.bind(
    instance.interceptors.response
  ) as (onFulfilled: (response: AxiosResponse) => unknown, onRejected?: (error: unknown) => unknown) => number;

  responseUse(
    async (response: AxiosResponse) => {
      const config = response.config as RetryableRequestConfig;
      const data = response?.data;

      if (
        data &&
        typeof data === 'object' &&
        'code' in data &&
        shouldAttemptAuthRefresh(config.url)
      ) {
        const { code, message } = data as { code?: number; message?: string };
        if (isAuthTokenFailure(code, message) && !config[AUTH_RETRY_FLAG]) {
          config[AUTH_RETRY_FLAG] = true;
          const ok = await tryRefreshAccessToken();
          if (ok) {
            return instance.request(config);
          }
          redirectToLogin();
          return Promise.reject(new Error('登录已过期，请重新登录'));
        }
      }

      if (customOptions.onRequestEnd) {
        customOptions.onRequestEnd(config);
      }

      if (customOptions.onResponseSuccess) {
        const result = customOptions.onResponseSuccess(
          response as AxiosResponse<ResponseData<unknown>>
        );
        if (result !== undefined) {
          return result;
        }
      }

      const res = response.data as ResponseData<unknown>;
      if (res.code !== 200 && res.code !== 0) {
        return Promise.reject(new Error(res.message || 'Error'));
      }
      return res.data;
    },
    async (error: unknown) => {
      const axiosError = error as {
        response?: { status?: number; data?: { code?: number; message?: string } };
        config?: RetryableRequestConfig;
        message?: string;
      };

      const body = axiosError.response?.data;
      const message = body?.message || axiosError.message || '';
      const code = body?.code ?? (matchesAuthErrorMessage(message) ? -1 : undefined);
      const status = axiosError.response?.status;

      const cfg = (axiosError.config || {}) as RetryableRequestConfig;

      const shouldRefresh =
        shouldAttemptAuthRefresh(cfg.url) &&
        !cfg[AUTH_RETRY_FLAG] &&
        (status === 401 || isAuthTokenFailure(code, message));

      if (shouldRefresh) {
        cfg[AUTH_RETRY_FLAG] = true;
        const ok = await tryRefreshAccessToken();
        if (ok) {
          return instance.request(cfg);
        }
        redirectToLogin();
        return Promise.reject(new Error('登录已过期，请重新登录'));
      }

      if (customOptions.onRequestEnd && axiosError.config) {
        customOptions.onRequestEnd(axiosError.config);
      }
      if (customOptions.onResponseError) {
        return customOptions.onResponseError(error);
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
      const { code, message } = response.data as ResponseData<T>;
      // 鉴权失败由响应拦截器 refresh，此处不弹错误
      if (!isAuthTokenFailure(code, message)) {
        ElMessage.error(message);
      }
    }
    return undefined;
  },
  onResponseError: (error: unknown) => {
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

setupAuthAwareResponseInterceptor(http);
setupAuthAwareResponseInterceptor(httpAd);

export default http;
export { httpAd };
