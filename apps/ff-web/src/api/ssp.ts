import { httpAd } from '@/utils/http';

// SSP列表项类型
export interface SspListItem {
  id: number;
  ssp_name: string;
  company_name: string;
  mid?: number;
  ssp_key?: string;
  access_status: number; // 0-接入中 1-测试中 2-已上线 3-已下线
  timeout_threshold?: number;
  billing_rule?: number;
  deduction_ratio?: number;
  /** 扣费时间，YYYY-MM-DD HH:mm:ss */
  deduction_time?: string;
  /** 当前生效扣费比例 */
  current_deduction_ratio?: number;
  /** 当前生效扣费时间，YYYY-MM-DD HH:mm:ss */
  current_deduction_time?: string;
  updated_time: string;
  /** 接收请求QPS总量（仅当该SSP下开启的广告位限流方式一致且为QPS时展示） */
  receive_request_qps?: number;
  /** 接收请求量级总量，万（仅当该SSP下开启的广告位限流方式一致且为量级、或混合时统一折成量级展示） */
  receive_request_volume?: number;
  /** 接收请求QPS总量（新字段） */
  qps_limit?: number;
  /** 接收请求量级总量，万（新字段） */
  request_volume_limit?: number;
  /** 接收曝光量级总量（新字段） */
  exposure_limit?: number;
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
  include_rate_limits?: boolean;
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
  deduction_ratio: number; // 扣费比例（%），区间见 @/config/deductionRatioBounds
  /** 扣费时间，YYYY-MM-DD HH:mm:ss，必填 */
  deduction_time: string;
  operator_account?: string;
  operator_email?: string;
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
  /** 扣费时间；传空字符串可置空（需后端支持） */
  deduction_time?: string;
  billing_rule?: number;
  deduction_ratio?: number;
  timeout_threshold?: number;
  operator_account?: string;
  operator_email?: string;
}

// 更新SSP响应
export interface UpdateSspResponse {
  success: boolean;
}

// 删除SSP响应
export interface DeleteSspResponse {
  success: boolean;
}

/** 获取SSP列表（请求 /ad/v1/ssp/list，走 httpAd 即 ad_api） */
export function getSspList(
  params: GetSspListRequest = {}
): Promise<GetSspListResponse> {
  return httpAd.get<GetSspListResponse>('/ad/v1/ssp/list', { params });
}

/** 根据ID获取SSP详情 */
export function getSspById(id: number): Promise<SspDetail> {
  return httpAd.get<SspDetail>(`/ad/v1/ssp/${id}`);
}

/** 创建SSP */
export function createSsp(
  data: CreateSspRequest
): Promise<CreateSspResponse> {
  return httpAd.post<CreateSspResponse>('/ad/v1/ssp/create', data);
}

/** 更新SSP */
export function updateSsp(
  id: number,
  data: Omit<UpdateSspRequest, 'id'>
): Promise<UpdateSspResponse> {
  return httpAd.put<UpdateSspResponse>('/ad/v1/ssp/update', {
    id,
    ...data,
  });
}

/** 删除SSP */
export function deleteSsp(id: number): Promise<DeleteSspResponse> {
  return httpAd.delete<DeleteSspResponse>('/ad/v1/ssp/delete', {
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
  return httpAd.get<{ exists: boolean }>('/ad/v1/ssp/check-name', {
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
  return httpAd.get<{ exists: boolean }>('/ad/v1/ssp/check-company', {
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
  return httpAd.get<CheckSspQpsLimitResponse>('/ad/v1/ssp/check-qps', {
    params: { ssp_id: data.ssp_id, qps_limit: data.qps_limit },
  });
}

/** SSP操作日志扩展信息 */
export interface SspOperateLogExtInfo {
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  change_fields: string[];
}

/** SSP操作日志项 */
export interface SspOperateLogItem {
  id: number;
  operate_time: string;
  operator_account: string;
  operator_email: string;
  operate_type: number;
  ext_info?: SspOperateLogExtInfo;
}

/** 获取SSP操作日志响应 */
export interface GetSspOperateLogsResponse {
  ssp_name: string;
  ssp_id: number;
  list: SspOperateLogItem[];
}

/** 获取SSP操作日志 */
export function getSspOperateLogs(
  id: number
): Promise<GetSspOperateLogsResponse> {
  return httpAd.get<GetSspOperateLogsResponse>(`/ad/v1/ssp/${id}/operate-logs`);
}

