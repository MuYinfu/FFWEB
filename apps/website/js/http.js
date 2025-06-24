// HTTP请求处理模块
// 提供统一的HTTP请求接口和错误处理（基于原生XMLHttpRequest）

class HttpClient {
  constructor(baseURL = '', options = {}) {
    this.baseURL = baseURL;
    this.defaultOptions = {
      timeout: 10000,
      headers: {
        'Content-Type': 'application/json',
      },
      withCredentials: true, // 替代fetch的credentials: 'include'
      ...options,
    };
  }

  // 创建请求配置
  createRequestConfig(url, options = {}) {
    const config = {
      ...this.defaultOptions,
      ...options,
    };

    // 合并headers
    config.headers = {
      ...this.defaultOptions.headers,
      ...options.headers,
    };

    return {
      url: this.baseURL + url,
      config,
    };
  }

  // 创建XMLHttpRequest实例
  createXHR(method, url, config) {
    const xhr = new XMLHttpRequest();

    // 设置请求方法和URL
    xhr.open(method, url, true);

    // 设置超时
    xhr.timeout = config.timeout;

    // 设置是否携带凭证
    xhr.withCredentials = config.withCredentials;

    // 设置请求头
    Object.keys(config.headers).forEach((key) => {
      xhr.setRequestHeader(key, config.headers[key]);
    });

    const promise = new Promise((resolve, reject) => {
      // 监听状态变化
      xhr.onreadystatechange = () => {
        if (xhr.readyState === XMLHttpRequest.DONE) {
          if (xhr.status >= 200 && xhr.status < 300) {
            try {
              // 尝试解析JSON响应
              const contentType = xhr.getResponseHeader('content-type');
              if (contentType && contentType.includes('application/json')) {
                resolve(JSON.parse(xhr.responseText));
              } else {
                resolve(xhr.responseText);
              }
            } catch (e) {
              resolve(xhr.responseText);
            }
          } else {
            const error = new Error(`HTTP Error: ${xhr.status}`);
            error.status = xhr.status;
            error.statusText = xhr.statusText;
            error.response = xhr.responseText;

            try {
              error.data = JSON.parse(xhr.responseText);
            } catch (e) {
              error.data = { message: xhr.statusText };
            }

            reject(error);
          }
        }
      };

      // 监听网络错误
      xhr.onerror = () => {
        const error = new Error('网络请求失败');
        error.type = 'NetworkError';
        reject(error);
      };

      // 监听超时
      xhr.ontimeout = () => {
        const error = new Error('请求超时');
        error.type = 'TimeoutError';
        reject(error);
      };

      // 监听中止
      xhr.onabort = () => {
        const error = new Error('请求被中止');
        error.type = 'AbortError';
        reject(error);
      };
    });

    // 将xhr实例附加到promise上，以便外部访问
    promise.xhr = xhr;

    return promise;
  }

  // 处理请求错误
  handleError(error) {
    console.error('HTTP Request Error:', error);

    if (error.type === 'TimeoutError' || error.type === 'AbortError') {
      throw new Error('请求超时，请稍后重试');
    }

    if (error.type === 'NetworkError') {
      throw new Error('网络连接失败，请检查网络设置');
    }

    if (!navigator.onLine) {
      throw new Error('网络连接异常，请检查网络设置');
    }

    if (error.status) {
      switch (error.status) {
        case 0:
          throw new Error('网络连接失败或被CORS策略阻止');
        case 400:
          throw new Error('请求参数错误');
        case 401:
          throw new Error('未授权访问');
        case 403:
          throw new Error('访问被拒绝');
        case 404:
          throw new Error('请求的资源不存在');
        case 500:
          throw new Error('服务器内部错误');
        case 502:
          throw new Error('网关错误');
        case 503:
          throw new Error('服务暂时不可用');
        default:
          throw new Error(error.data?.message || '请求失败，请稍后重试');
      }
    }

    throw error;
  }

  // GET请求
  async get(url, params = {}, options = {}) {
    try {
      const { url: requestUrl, config } = this.createRequestConfig(
        url,
        options
      );

      // 处理查询参数
      const urlObj = new URL(requestUrl, window.location.origin);
      Object.keys(params).forEach((key) => {
        if (params[key] !== undefined && params[key] !== null) {
          urlObj.searchParams.append(key, params[key]);
        }
      });

      const xhrPromise = this.createXHR('GET', urlObj.toString(), config);
      const xhr = xhrPromise.xhr;

      // 发送请求
      xhr.send();

      return await xhrPromise;
    } catch (error) {
      this.handleError(error);
    }
  }

  // POST请求
  async post(url, data = {}, options = {}) {
    try {
      const { url: requestUrl, config } = this.createRequestConfig(
        url,
        options
      );

      const xhrPromise = this.createXHR('POST', requestUrl, config);
      const xhr = xhrPromise.xhr;

      // 发送请求
      xhr.send(JSON.stringify(data));

      return await xhrPromise;
    } catch (error) {
      this.handleError(error);
    }
  }

  // PUT请求
  async put(url, data = {}, options = {}) {
    try {
      const { url: requestUrl, config } = this.createRequestConfig(
        url,
        options
      );

      const xhrPromise = this.createXHR('PUT', requestUrl, config);
      const xhr = xhrPromise.xhr;

      // 发送请求
      xhr.send(JSON.stringify(data));

      return await xhrPromise;
    } catch (error) {
      this.handleError(error);
    }
  }

  // DELETE请求
  async delete(url, options = {}) {
    try {
      const { url: requestUrl, config } = this.createRequestConfig(
        url,
        options
      );

      const xhrPromise = this.createXHR('DELETE', requestUrl, config);
      const xhr = xhrPromise.xhr;

      // 发送请求
      xhr.send();

      return await xhrPromise;
    } catch (error) {
      this.handleError(error);
    }
  }

  // 上传文件
  async upload(url, file, options = {}) {
    try {
      const { url: requestUrl, config } = this.createRequestConfig(url, {
        ...options,
        headers: {
          // 不设置Content-Type，让浏览器自动设置multipart/form-data
          ...options.headers,
        },
      });

      // 移除Content-Type，让浏览器自动设置
      delete config.headers['Content-Type'];

      const formData = new FormData();
      formData.append('file', file);

      // 添加额外的表单数据
      if (options.data) {
        Object.keys(options.data).forEach((key) => {
          formData.append(key, options.data[key]);
        });
      }

      const xhrPromise = this.createXHR('POST', requestUrl, config);
      const xhr = xhrPromise.xhr;

      // 监听上传进度（可选）
      if (options.onProgress && xhr.upload) {
        xhr.upload.onprogress = (event) => {
          if (event.lengthComputable) {
            const percentComplete = (event.loaded / event.total) * 100;
            options.onProgress(percentComplete, event);
          }
        };
      }

      // 发送请求
      xhr.send(formData);

      return await xhrPromise;
    } catch (error) {
      this.handleError(error);
    }
  }
}

// 检测是否为开发环境
const isDevelopment =
  window.location.hostname === 'localhost' ||
  window.location.hostname === '127.0.0.1' ||
  window.location.port === '5500' ||
  window.location.port === '5501' ||
  window.location.port === '5502';

// 创建默认的HTTP客户端实例
// 在开发环境中使用相对路径，避免CORS问题
const baseUrl = isDevelopment ? '' : 'https://www.flowfusion.cn';
const http = new HttpClient(baseUrl);

// 创建带有基础URL的API客户端
const createApiClient = (baseURL, options = {}) => {
  // 如果是开发环境且没有特别指定，使用相对路径
  if (isDevelopment && baseURL.startsWith('http')) {
    console.warn('开发环境下建议使用相对路径避免CORS问题');
  }
  return new HttpClient(baseURL, options);
};

// 添加请求中止功能
HttpClient.prototype.abort = function (requestPromise) {
  if (requestPromise && requestPromise.xhr) {
    requestPromise.xhr.abort();
  }
};

// 导出模块
if (typeof module !== 'undefined' && module.exports) {
  // Node.js环境
  module.exports = { HttpClient, http, createApiClient };
} else {
  // 浏览器环境
  window.HttpClient = HttpClient;
  window.http = http;
  window.createApiClient = createApiClient;
}
