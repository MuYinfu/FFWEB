import http from '@/utils/http';
import type { AppListRequest, AppListResponse } from '@/types/app';

/**
 * 获取应用列表
 */
export async function getAppList(data: AppListRequest): Promise<AppListResponse> {
  return await http.post<AppListResponse>('/api/v1/get_app_list', data);
}
