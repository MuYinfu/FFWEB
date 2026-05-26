import { httpAd } from '@/utils/http';

// DSP列表项类型
export interface DspListItem {
  id: number;
  dsp_name: string;
  company_name: string;
  dsp_id?: string;
  dsp_key?: string;
  access_status: number; // 0-已下线 1-已上线
  updated_time: string;
  request_url?: string;
  cid?: string; // 系统自动生成的媒体ID
  m_cid?: string; // DSP给到的媒体ID（不拆分OS）
  split_os_m_cid?: number; // DSP媒体ID是否按OS拆分：0-不拆分OS 1-拆分OS
  m_cid_ios?: string; // iOS媒体ID
  m_cid_android?: string; // Android媒体ID
  need_split_media?: number; // 拆分媒体投放：0-否 1-是
  auth_params?: string;
  qps_limit?: number;
  timeout_threshold?: number;
  billing_rule?: number;
  /** 该DSP下「开启」状态广告位的请求QPS总量（空/0 显示 -） */
  total_qps_request?: number | null;
  /** 该DSP下「开启」状态广告位的请求量级总量，万（空/0 显示 -） */
  total_request_volume?: number | null;
  /** 该DSP下「开启」状态广告位的曝光量级总量（空/0 显示 -） */
  total_exposure_limit?: number | null;
}

// DSP详情类型
export interface DspDetail extends DspListItem {
  created_time: string;
}

// 获取DSP列表请求参数
export interface GetDspListRequest {
  page?: number;
  page_size?: number;
  dsp_name?: string;
  access_status?: number;
  include_rate_limits?: boolean;
}

// 获取DSP列表响应
export interface GetDspListResponse {
  list: DspListItem[];
  total: number;
  page: number;
  page_size: number;
}

// 创建DSP请求参数
export interface CreateDspRequest {
  dsp_name: string;
  company_name: string;
  request_url: string;
  need_split_media: number; // 拆分媒体投放：0-否 1-是
  split_os_m_cid?: number; // DSP媒体ID是否按OS拆分：0-不拆分OS 1-拆分OS，默认0
  m_cid?: string | null; // 媒体ID（不拆分OS，非必填）
  m_cid_ios?: string | null; // iOS媒体ID（拆分OS，非必填）
  m_cid_android?: string | null; // Android媒体ID（拆分OS，非必填）
  auth_params?: string | null; // 鉴权参数（非必填）
  qps_limit?: number | null; // QPS限额，非必填
  timeout_threshold?: number | null; // 超时阈值（ms），非必填
  billing_rule: number; // 计费规则：1-最高价计费，2-次高价计费
  operator_account?: string;
  operator_email?: string;
}

// 创建DSP响应
export interface CreateDspResponse {
  id: number;
}

// 更新DSP请求参数
export interface UpdateDspRequest {
  id: number;
  dsp_name?: string;
  company_name?: string;
  request_url?: string;
  need_split_media?: number;
  split_os_m_cid?: number;
  m_cid?: string | null;
  m_cid_ios?: string | null;
  m_cid_android?: string | null;
  auth_params?: string | null;
  qps_limit?: number | null;
  timeout_threshold?: number | null;
  billing_rule?: number;
  access_status?: number;
  operator_account?: string;
  operator_email?: string;
}

// 更新DSP响应
export interface UpdateDspResponse {
  success: boolean;
}

// 删除DSP响应
export interface DeleteDspResponse {
  success: boolean;
}

/**
 * 获取DSP列表
 * 请求 /ad/v1/dsp/list
 */
export function getDspList(
  params: GetDspListRequest = {}
): Promise<GetDspListResponse> {
  return httpAd.get<GetDspListResponse>('/ad/v1/dsp/list', { params });
}

/**
 * 根据ID获取DSP详情
 * 请求 /ad/v1/dsp/:id
 */
export function getDspById(id: number): Promise<DspDetail> {
  return httpAd.get<DspDetail>(`/ad/v1/dsp/${id}`);
}

/**
 * 创建DSP
 * 请求 /ad/v1/dsp/create
 */
export function createDsp(
  data: CreateDspRequest
): Promise<CreateDspResponse> {
  return httpAd.post<CreateDspResponse>('/ad/v1/dsp/create', data);
}

/**
 * 更新DSP
 * 请求 /ad/v1/dsp/update
 */
export function updateDsp(
  id: number,
  data: Omit<UpdateDspRequest, 'id'>
): Promise<UpdateDspResponse> {
  return httpAd.put<UpdateDspResponse>('/ad/v1/dsp/update', {
    id,
    ...data,
  });
}

/**
 * 切换DSP接入状态（仅更新 access_status，不影响其他配置）
 * @router /ad/v1/dsp/update-access-status [PUT]
 */
export function updateDspAccessStatus(
  id: number,
  access_status: number,
  operator?: { operator_account?: string; operator_email?: string }
): Promise<UpdateDspResponse> {
  return httpAd.put<UpdateDspResponse>('/ad/v1/dsp/update-access-status', {
    id,
    access_status,
    ...operator,
  });
}

/**
 * 删除DSP
 * 请求 /ad/v1/dsp/delete
 */
export function deleteDsp(id: number): Promise<DeleteDspResponse> {
  return httpAd.delete<DeleteDspResponse>('/ad/v1/dsp/delete', {
    data: { id },
  } as any);
}

/**
 * 检查DSP名称是否已存在
 */
export function checkDspNameExists(
  dspName: string,
  excludeId?: number
): Promise<{ exists: boolean }> {
  return httpAd.get<{ exists: boolean }>('/ad/v1/dsp/check-name', {
    params: { dsp_name: dspName, exclude_id: excludeId },
  });
}

/**
 * 检查DSP公司名称是否已存在
 */
export function checkDspCompanyNameExists(
  companyName: string,
  excludeId?: number
): Promise<{ exists: boolean }> {
  return httpAd.get<{ exists: boolean }>('/ad/v1/dsp/check-company', {
    params: { company_name: companyName, exclude_id: excludeId },
  });
}

/**
 * 检查请求地址是否已存在
 */
export function checkRequestURLExists(
  requestURL: string,
  excludeId?: number
): Promise<{ exists: boolean }> {
  return httpAd.get<{ exists: boolean }>('/ad/v1/dsp/check-request-url', {
    params: { request_url: requestURL, exclude_id: excludeId },
  });
}

/**
 * 检查DSP QPS限额请求参数
 */
export interface CheckDspQpsLimitRequest {
  dsp_id: number;
  qps_limit?: number | string;
}

/**
 * 检查DSP QPS限额响应
 */
export interface CheckDspQpsLimitResponse {
  valid: boolean; // 是否有效（未超过上限）
  message: string; // 错误信息（如果超过上限）
  remaining_qps?: number | null; // 剩余QPS数量
  dsp_qps_limit?: number | null; // DSP总QPS限额
  total_qps: number; // 当前所有广告位的QPS总和
}

/**
 * 检查DSP QPS限额是否小于关联广告位的总QPS限额
 */
export function checkDspQpsLimit(
  data: CheckDspQpsLimitRequest
): Promise<CheckDspQpsLimitResponse> {
  return httpAd.get<CheckDspQpsLimitResponse>('/ad/v1/dsp/check-qps', {
    params: { dsp_id: data.dsp_id, qps_limit: data.qps_limit },
  });
}

/** DSP操作日志扩展信息 */
export interface DspOperateLogExtInfo {
  before: Record<string, unknown>;
  after: Record<string, unknown>;
  change_fields: string[];
}

/** DSP操作日志项 */
export interface DspOperateLogItem {
  id: number;
  operate_time: string;
  operator_account: string;
  operator_email: string;
  operate_type: number;
  ext_info?: DspOperateLogExtInfo;
}

/** 获取DSP操作日志响应 */
export interface GetDspOperateLogsResponse {
  dsp_name: string;
  dsp_id: string;
  list: DspOperateLogItem[];
}

/** 获取DSP操作日志 */
export function getDspOperateLogs(
  id: number
): Promise<GetDspOperateLogsResponse> {
  return httpAd.get<GetDspOperateLogsResponse>(`/ad/v1/dsp/${id}/operate-logs`);
}

