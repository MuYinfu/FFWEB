import http from '@/utils/http';
import type { AppListRequest, AppListResponse } from '@/types/app';

/**
 * 获取应用列表
 */
export async function getAppList(
  data: AppListRequest
): Promise<AppListResponse> {
  return await http.post<AppListResponse>('/api/v1/get_app_list', data);
}

/**
 * 应用列表下载
 */
export async function downloadApp(data: {
  app_incr_ids: number[];
}): Promise<AppListResponse> {
  return await http.post<AppListResponse>('/api/v1/download_app', data, {
    responseType: 'blob',
  });
}
