import http from '@/utils/http';
import { httpAd } from '@/utils/http';
import type {
  AppListRequest,
  AppListResponse,
  CreateAppRequest,
  CreateAppResponse,
  PortalAppListData,
  PortalAppRecord,
} from '@/types/app';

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

/** 门户应用列表 GET /ad/v1/apps */
export function listPortalApps(params: {
  page?: number;
  page_size?: number;
  region?: string;
  os?: number;
  app_name?: string;
  app_type?: string;
  package_name?: string;
  status?: number;
  company_id?: number;
}): Promise<PortalAppListData> {
  return httpAd.get<PortalAppListData>('/ad/v1/apps', { params });
}

export type CreatePortalAppBody = {
  region: string;
  os: number;
  app_name: string;
  app_type: string;
  status: number;
  package_name: string;
  icon: string;
  company_id?: number;
};

/** 创建门户应用 POST /ad/v1/apps */
export function createPortalApp(
  data: CreatePortalAppBody
): Promise<PortalAppRecord> {
  return httpAd.post<PortalAppRecord>('/ad/v1/apps', data);
}

/** 更新门户应用 PUT /ad/v1/apps/:id */
export function updatePortalApp(
  id: number,
  data: Partial<CreatePortalAppBody>
): Promise<PortalAppRecord> {
  return httpAd.put<PortalAppRecord>(`/ad/v1/apps/${id}`, data);
}

/** 删除门户应用 DELETE /ad/v1/apps/:id */
export function deletePortalApp(id: number): Promise<{ app_id: number }> {
  return httpAd.delete<{ app_id: number }>(`/ad/v1/apps/${id}`);
}

/** 单条门户应用 GET /ad/v1/apps/:id */
export function getPortalApp(id: number): Promise<PortalAppRecord> {
  return httpAd.get<PortalAppRecord>(`/ad/v1/apps/${id}`);
}
