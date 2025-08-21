import http from '@/utils/http';
import type { SDKSearchForm, SDKListResponse } from '@/types/sdk';

/**
 * 获取SDK列表
 * @param params 搜索参数
 * @returns SDK列表响应
 */
export const getSdkList = (params: SDKSearchForm) => {
  return http.post<SDKListResponse>('/api/v1/get_sdk_list', params);
};

/**
 * 上传SDK文件
 * @param file 要上传的文件
 * @returns 上传响应，包含文件URL
 */
export const uploadSdkFile = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  
  return http.post<{ url: string }>('/api/v1/upload_file', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};