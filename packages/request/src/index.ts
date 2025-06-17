import axios, {
  type AxiosInstance,
  type AxiosRequestConfig,
  type InternalAxiosRequestConfig,
  type AxiosResponse,
} from 'axios';

// 响应数据基础接口
export interface ResponseData<T = any> {
  code: number;
  message: string;
  data: T;
}

class HttpRequest {
  private instance: AxiosInstance;

  constructor(config: AxiosRequestConfig = {}) {
    this.instance = axios.create({
      // baseURL: import.meta.env.VITE_API_BASE_URL
      //   ? `${import.meta.env.VITE_API_BASE_URL}/api`
      //   : '/api',
      baseURL: '/api',
      timeout: 10000,
      ...config,
    });

    this.setupInterceptors();
  }

  private setupInterceptors() {
    // 请求拦截器
    this.instance.interceptors.request.use(
      (config: InternalAxiosRequestConfig) => {
        // 自动注入 token（可选）
        const token = localStorage.getItem('token');
        if (token && !config.ignoreAuth) {
          config.headers.Authorization = `Bearer ${token}`;
        }

        // 显示 loading（可选）
        if (config.showLoading) {
          // 这里可以触发全局 loading 状态
        }

        return config;
      },
      (error) => Promise.reject(error)
    );

    // 响应拦截器
    this.instance.interceptors.response.use(
      <T>(response: AxiosResponse<ResponseData<T>>) => {
        const res = response.data;
        if (res.code !== 200) {
          return Promise.reject(new Error(res.message || 'Error'));
        }
        return res.data;
      },
      (error) => Promise.reject(error)
    );
  }

  get<T = any>(url: string, config?: AxiosRequestConfig) {
    return this.instance.get<T>(url, config);
  }

  post<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.instance.post<T>(url, data, config);
  }

  put<T = any>(url: string, data?: any, config?: AxiosRequestConfig) {
    return this.instance.put<T>(url, data, config);
  }

  delete<T = any>(url: string, config?: AxiosRequestConfig) {
    return this.instance.delete<T>(url, config);
  }
}

// 工厂函数，支持创建多个实例
export function createRequest(config: AxiosRequestConfig = {}) {
  return new HttpRequest(config);
}

// 默认导出一个实例
const http = createRequest();
export default http;
