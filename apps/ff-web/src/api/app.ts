import http from '@/utils/http';
import type { AppListRequest, AppListResponse, CreateAppRequest, CreateAppResponse } from '@/types/app';

/**
 * 获取应用列表
 */
export function getAppList(
  data: AppListRequest
): Promise<AppListResponse> {
  return http.post<AppListResponse>('/api/v1/get_app_list', data);
}

/**
 * 应用列表下载
 */
export function downloadApp(data: {
  app_incr_ids: number[];
}): Promise<AppListResponse> {
  return http.post<AppListResponse>('/api/v1/download_app', data, {
    responseType: 'blob',
  });
}

/**
 * 创建应用
 */
export function createApp(
  data: CreateAppRequest
): Promise<CreateAppResponse> {
  return http.post<CreateAppResponse>('/api/v1/save_app', data);
}
