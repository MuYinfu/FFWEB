import http from '@/utils/http';

// SSP列表项类型
export interface SspListItem {
  id: number;
  ssp_name: string;
  company_name: string;
  mid?: number;
  ssp_key?: string;
  access_status: number; // 0-接入中 1-测试中 2-已上线 3-已下线
  qps_limit?: number;
  timeout_threshold?: number;
  billing_rule?: number;
  deduction_ratio?: number;
  updated_time: string;
  /** 接收请求QPS总量（仅当该SSP下开启的广告位限流方式一致且为QPS时展示） */
  receive_request_qps?: number;
  /** 接收请求量级总量，万（仅当该SSP下开启的广告位限流方式一致且为量级、或混合时统一折成量级展示） */
  receive_request_volume?: number;
}

// SSP详情类型
export interface SspDetail extends SspListItem {
  created_time: string;
}

// 获取SSP列表请求参数
export interface GetSspListRequest {
  page?: number;
  page_size?: number;
  ssp_name?: string;
  access_status?: number;
}

// 获取SSP列表响应
export interface GetSspListResponse {
  list: SspListItem[];
  total: number;
  page: number;
  page_size: number;
}

// 创建SSP请求参数
export interface CreateSspRequest {
  ssp_name: string;
  company_name: string;
  ssp_key: string;
  access_status: number; // 0-接入中 1-测试中 2-已上线 3-已下线
  qps_limit?: number; // QPS限额，非必填
  timeout_threshold?: number; // 超时阈值（ms），非必填
  billing_rule: number; // 计费规则：1-最高价计费，2-次高价计费
  deduction_ratio: number; // 扣费比例（0-100），必填
}

// 创建SSP响应
export interface CreateSspResponse {
  id: number;
}

// 更新SSP请求参数
export interface UpdateSspRequest {
  id: number;
  ssp_name?: string;
  company_name?: string;
  mid?: number;
  ssp_key?: string;
  access_status?: number;
}

// 更新SSP响应
export interface UpdateSspResponse {
  success: boolean;
}

// 删除SSP响应
export interface DeleteSspResponse {
  success: boolean;
}

/**
 * 获取SSP列表
 * 注意：由于http.ts中baseURL是'/api'，实际请求路径是 /api/ad/v1/ssp/list
 */
export function getSspList(
  params: GetSspListRequest = {}
): Promise<GetSspListResponse> {
  return http.get<GetSspListResponse>('/ad/v1/ssp/list', { params });
}

/**
 * 根据ID获取SSP详情
 * 注意：由于http.ts中baseURL是'/api'，实际请求路径是 /api/ad/v1/ssp/:id
 */
export function getSspById(id: number): Promise<SspDetail> {
  return http.get<SspDetail>(`/ad/v1/ssp/${id}`);
}

/**
 * 创建SSP
 * 注意：由于http.ts中baseURL是'/api'，实际请求路径是 /api/ad/v1/ssp/create
 */
export function createSsp(
  data: CreateSspRequest
): Promise<CreateSspResponse> {
  return http.post<CreateSspResponse>('/ad/v1/ssp/create', data);
}

/**
 * 更新SSP
 * 注意：由于http.ts中baseURL是'/api'，实际请求路径是 /api/ad/v1/ssp/update
 */
export function updateSsp(
  id: number,
  data: Omit<UpdateSspRequest, 'id'>
): Promise<UpdateSspResponse> {
  return http.put<UpdateSspResponse>('/ad/v1/ssp/update', {
    id,
    ...data,
  });
}

/**
 * 删除SSP
 * 注意：由于http.ts中baseURL是'/api'，实际请求路径是 /api/ad/v1/ssp/delete
 */
export function deleteSsp(id: number): Promise<DeleteSspResponse> {
  return http.delete<DeleteSspResponse>('/ad/v1/ssp/delete', {
    data: { id },
  } as any);
}

/**
 * 检查SSP名称是否已存在
 */
export function checkSspNameExists(
  sspName: string,
  excludeId?: number
): Promise<{ exists: boolean }> {
  return http.get<{ exists: boolean }>('/ad/v1/ssp/check-name', {
    params: { ssp_name: sspName, exclude_id: excludeId },
  });
}

/**
 * 检查SSP公司名称是否已存在
 */
export function checkCompanyNameExists(
  companyName: string,
  excludeId?: number
): Promise<{ exists: boolean }> {
  return http.get<{ exists: boolean }>('/ad/v1/ssp/check-company', {
    params: { company_name: companyName, exclude_id: excludeId },
  });
}

/**
 * 检查SSP QPS限额请求参数
 */
export interface CheckSspQpsLimitRequest {
  ssp_id: number; // 这是 ssp_list 表的 id（主键），不是 mid
  qps_limit?: number | string;
}

/**
 * 检查SSP QPS限额响应
 */
export interface CheckSspQpsLimitResponse {
  valid: boolean; // 是否有效（未超过上限）
  message: string; // 错误信息（如果超过上限）
  remaining_qps?: number | null; // 剩余QPS数量
  ssp_qps_limit?: number | null; // SSP总QPS限额
  total_qps: number; // 当前所有广告位的QPS总和
}

/**
 * 检查SSP QPS限额是否小于关联广告位的总QPS限额
 */
export function checkSspQpsLimit(
  data: CheckSspQpsLimitRequest
): Promise<CheckSspQpsLimitResponse> {
  return http.get<CheckSspQpsLimitResponse>('/ad/v1/ssp/check-qps', {
    params: { ssp_id: data.ssp_id, qps_limit: data.qps_limit },
  });
}

