import { httpAd } from '@/utils/http';
import type { SspOperateLogItem } from './ssp';

// 请求SSP 单条：SSP名称、SSP广告位名称、SSP广告位ID（imp_id）
export interface RequestSspItem {
  ssp_name: string;
  ssp_ad_slot_name: string;
  ssp_ad_slot_id: string;
  ssp_ad_id_status: number;
}

// DSP广告位列表项类型
export interface DspAdslotListItem {
  id: number;
  cid: string; // DSP CID（系统自动生成的媒体ID）
  dsp_name: string;
  ad_slot_type: string;
  ad_slot_name: string;
  material_types: string[];
  ad_id: string;
  os: string;
  /** 限流方式：1-请求QPS 2-请求量级 3-曝光量级（未配置为0） */
  rate_limit_type?: number;
  /** 请求QPS总量（限流方式=1时有效） */
  qps_limit?: string | null;
  /** 请求量级总量，万次（限流方式=2时有效） */
  request_volume_limit?: number | null;
  /** 曝光量级总量（限流方式=3时有效） */
  exposure_limit?: number | null;
  status: number; // 0-关闭，1-启用
  ad_config_status: number; // 0-未配置，1-已配置
  /** DSP接入状态：0-已下线 1-已上线（0 时不允许广告位开启） */
  dsp_access_status?: number;
  updated_time: string;
  /** 请求该DSP广告位的SSP列表（来自SSP广告位管理-广告配置-请求DSP） */
  request_ssp?: RequestSspItem[];
}

// 获取DSP广告位列表请求参数
export interface GetDspAdslotListRequest {
  page?: number;
  page_size?: number;
  ad_slot_type?: string;
  ad_slot_name?: string;
  material_type?: string;
  dsp_name?: string;
  ad_id?: string;
  os?: string;
  status?: number;
  include_rate_limits?: boolean;
}

// 获取DSP广告位列表响应
export interface GetDspAdslotListResponse {
  list: DspAdslotListItem[];
  total: number;
  page: number;
  page_size: number;
}

// 素材配置类型（用于组件内部）
export interface MaterialConfig {
  material_types: string[]; // 素材类型
  image_types?: string[]; // 图片类型
  video_types?: string[]; // 视频类型
  material_sizes: string[]; // 素材尺寸
  custom_sizes?: string; // 自定义尺寸
  video_duration_min?: number | null; // 视频时长最小值
  video_duration_max?: number | null; // 视频时长最大值
}

// 创建DSP广告位请求参数
export interface CreateDspAdslotRequest {
  cid: string; // DSP CID（系统自动生成的媒体ID）
  ad_slot_type: string;
  ad_slot_name: string;
  ad_id: string;
  app_id?: string; // 应用编号（条件字段：仅当 DSP.need_split_media=1 时必填）
  os: string;
  material_types: string[];
  image_types?: string[];
  video_types?: string[];
  material_sizes: string[];
  custom_sizes?: string;
  video_duration_min?: number | null;
  video_duration_max?: number | null;
  interaction_types: number[]; // 交互类型（1-9）
  operator_account?: string;
  operator_email?: string;
}

// 创建DSP广告位响应
export interface CreateDspAdslotResponse {
  id: number;
}

// 更新DSP广告位请求参数（管理抽屉）
export interface UpdateDspAdslotRequest {
  id: number;
  ad_slot_name?: string;
  ad_id?: string; // 广告位ID（DSP给到的广告位ID），支持修改
  app_id?: string | null; // 应用编号（允许为 null，表示不拆分媒体时不生效）
  material_types?: string[];
  image_types?: string[];
  video_types?: string[];
  material_sizes?: string[];
  custom_sizes?: string;
  video_duration_min?: number | null;
  video_duration_max?: number | null;
  interaction_types?: number[];
  operator_account?: string;
  operator_email?: string;
}

// 更新DSP广告位响应
export interface UpdateDspAdslotResponse {
  success: boolean;
}

// 限流方式枚举
export const RATE_LIMIT_TYPE_QPS = 1;
export const RATE_LIMIT_TYPE_REQUEST_VOLUME = 2;
export const RATE_LIMIT_TYPE_EXPOSURE = 3;
// QPS限流时段
export const QPS_TIME_SEGMENT_NO_SPLIT = 0;
export const QPS_TIME_SEGMENT_SPLIT = 1;
// 频控方式：时段控制
export const FREQ_CONTROL_SEGMENT = 2;
// 设备频控模式
export const DEVICE_LIMIT_MODE_REQ = 'req';
export const DEVICE_LIMIT_MODE_IMP = 'imp';

// QPS分时段项（不含前端用的 id）
export interface QpsSegmentItem {
  start_hour: number;
  end_hour: number;
  pct_qps: number;
}
// 请求量级分时段项
export interface RequestVolumeSegmentItem {
  start_hour: number;
  end_hour: number;
  pct_volume: number;
}

// 更新DSP广告位配置请求参数（广告配置抽屉）
export interface UpdateDspAdslotConfigRequest {
  id: number;
  floor_price_type?: 'unified' | 'segmented';
  floor_price?: number | null;
  floor_price_segments?: Array<{ start_hour: number; end_hour: number; floor_price: number }>;
  request_start_time?: string;
  request_end_time?: string;
  rate_limit_type: number;
  qps_limit?: string | null;
  qps_time_segment_type?: number | null;
  qps_segments?: Array<{ start_hour: number; end_hour: number; pct_qps: number }> | null;
  request_volume_limit?: number | null;
  freq_control_type?: number | null;
  request_volume_segments?: Array<{ start_hour: number; end_hour: number; pct_volume: number }> | null;
  exposure_limit?: number | null;
  qps_peak_limit?: number | null;
  device_limit_mode?: string | null;
  device_limit_value?: number | null;
  operator_account?: string;
  operator_email?: string;
}

// 更新DSP广告位配置响应
export interface UpdateDspAdslotConfigResponse {
  success: boolean;
}

// 更新DSP广告位状态请求参数
export interface UpdateDspAdslotStatusRequest {
  id: number;
  status: number; // 0-关闭，1-启用
  operator_account?: string;
  operator_email?: string;
}

// 更新DSP广告位状态响应
export interface UpdateDspAdslotStatusResponse {
  success: boolean;
}

// DSP广告位详情
export interface DspAdslotDetail {
  id: number;
  cid: string;
  dsp_name: string;
  ad_slot_type: string;
  ad_slot_name: string;
  ad_id: string;
  app_id?: string | null;
  os: string;
  status: number;
  material_types: string[];
  image_types?: string[];
  video_types?: string[];
  material_sizes: string[];
  custom_sizes?: string;
  video_duration_min?: number | null;
  video_duration_max?: number | null;
  interaction_types: number[]; // 交互类型（1-9）
  floor_price_type?: string;
  floor_price?: number;
  floor_price_segments?: Array<{ start_hour: number; end_hour: number; floor_price: number }>;
  request_start_time?: string;
  request_end_time?: string;
  rate_limit_type?: number;
  qps_limit?: string;
  qps_time_segment_type?: number;
  qps_segments?: Array<{ start_hour: number; end_hour: number; pct_qps: number }>;
  request_volume_limit?: number;
  freq_control_type?: number;
  request_volume_segments?: Array<{ start_hour: number; end_hour: number; pct_volume: number }>;
  exposure_limit?: number;
  qps_peak_limit?: number;
  device_limit_mode?: string | null;
  device_limit_value?: number | null;
  created_time: string;
  updated_time: string;
}

export type DspAdslotOperateLogItem = SspOperateLogItem;

export interface GetDspAdslotOperateLogsResponse {
  ad_slot_name: string;
  ad_id: string;
  list: DspAdslotOperateLogItem[];
}

/**
 * 获取 DSP 广告位操作日志
 */
export function getDspAdslotOperateLogs(
  id: number
): Promise<GetDspAdslotOperateLogsResponse> {
  return httpAd.get<GetDspAdslotOperateLogsResponse>(
    `/ad/v1/dsp/adslot/${id}/operate-logs`
  );
}

/**
 * 获取DSP广告位列表
 */
export function getDspAdslotList(
  params: GetDspAdslotListRequest = {}
): Promise<GetDspAdslotListResponse> {
  return httpAd.get<GetDspAdslotListResponse>('/ad/v1/dsp/adslot/list', { params });
}

/**
 * 根据ID获取DSP广告位详情
 */
export function getDspAdslotById(id: number): Promise<DspAdslotDetail> {
  return httpAd.get<DspAdslotDetail>(`/ad/v1/dsp/adslot/${id}`);
}

/**
 * 创建DSP广告位
 */
export function createDspAdslot(
  data: CreateDspAdslotRequest
): Promise<CreateDspAdslotResponse> {
  return httpAd.post<CreateDspAdslotResponse>('/ad/v1/dsp/adslot/create', data);
}

/**
 * 更新DSP广告位（管理抽屉）
 */
export function updateDspAdslot(
  id: number,
  data: Omit<UpdateDspAdslotRequest, 'id'>
): Promise<UpdateDspAdslotResponse> {
  return httpAd.put<UpdateDspAdslotResponse>('/ad/v1/dsp/adslot/update', {
    id,
    ...data,
  });
}

/**
 * 更新DSP广告位配置（广告配置抽屉）
 */
export function updateDspAdslotConfig(
  id: number,
  data: Omit<UpdateDspAdslotConfigRequest, 'id'>
): Promise<UpdateDspAdslotConfigResponse> {
  return httpAd.put<UpdateDspAdslotConfigResponse>('/ad/v1/dsp/adslot/config', {
    id,
    ...data,
  });
}

/**
 * 更新DSP广告位状态
 */
export function updateDspAdslotStatus(
  id: number,
  status: number,
  operator?: { operator_account?: string; operator_email?: string }
): Promise<UpdateDspAdslotStatusResponse> {
  return httpAd.put<UpdateDspAdslotStatusResponse>('/ad/v1/dsp/adslot/update-status', {
    id,
    status,
    ...operator,
  });
}

// 检查QPS限额请求参数
export interface CheckQpsLimitRequest {
  cid: string; // DSP CID（系统自动生成的媒体ID）
  qps_limit?: number;
  exclude_adslot_id?: number;
}

// 检查QPS限额响应
export interface CheckQpsLimitResponse {
  valid: boolean;
  message: string;
  remaining_qps?: number;
  dsp_qps_limit?: number;
  total_qps: number;
}

/**
 * 检查QPS限额
 */
export function checkQpsLimit(
  data: CheckQpsLimitRequest
): Promise<CheckQpsLimitResponse> {
  return httpAd.post<CheckQpsLimitResponse>('/ad/v1/dsp/adslot/check-qps', data);
}

/**
 * 检查广告位名称是否已存在
 */
export function checkAdSlotNameExists(
  adSlotName: string,
  adSlotType: string,
  os: string,
  excludeId?: number
): Promise<{ exists: boolean }> {
  return httpAd.get<{ exists: boolean }>('/ad/v1/dsp/adslot/check-name', {
    params: { 
      ad_slot_name: adSlotName, 
      ad_slot_type: adSlotType,
      os: os,
      exclude_id: excludeId 
    },
  });
}

/**
 * 检查广告位ID是否已存在
 */
export function checkAdSlotIdExists(
  cid: string,
  adSlotType: string,
  os: string,
  adId: string,
  excludeId?: number
): Promise<{ exists: boolean }> {
  return httpAd.get<{ exists: boolean }>('/ad/v1/dsp/adslot/check-ad-id', {
    params: { 
      cid: cid,
      ad_slot_type: adSlotType,
      os: os,
      ad_id: adId,
      exclude_id: excludeId 
    },
  });
}

