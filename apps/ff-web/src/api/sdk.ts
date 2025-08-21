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