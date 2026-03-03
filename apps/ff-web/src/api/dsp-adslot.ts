import http from '@/utils/http';

// 请求SSP 单条：SSP名称、SSP广告位名称、SSP广告位ID（imp_id）
export interface RequestSspItem {
  ssp_name: string;
  ssp_ad_slot_name: string;
  ssp_ad_slot_id: string;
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
  status: number; // 0-关闭，1-启用
  ad_config_status: number; // 0-未配置，1-已配置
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
  os: string;
  material_types: string[];
  image_types?: string[];
  video_types?: string[];
  material_sizes: string[];
  custom_sizes?: string;
  video_duration_min?: number | null;
  video_duration_max?: number | null;
  interaction_types: string[];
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
  material_types?: string[];
  image_types?: string[];
  video_types?: string[];
  material_sizes?: string[];
  custom_sizes?: string;
  video_duration_min?: number | null;
  video_duration_max?: number | null;
  interaction_types?: string[];
}

// 更新DSP广告位响应
export interface UpdateDspAdslotResponse {
  success: boolean;
}

// 更新DSP广告位配置请求参数（广告配置抽屉）
export interface UpdateDspAdslotConfigRequest {
  id: number;
  floor_price?: number; // 底价设置
  request_start_time?: string; // 请求开始时间
  request_end_time?: string; // 请求结束时间
  exposure_limit?: number; // 曝光量级
  qps_limit?: string; // QPS限额
}

// 更新DSP广告位配置响应
export interface UpdateDspAdslotConfigResponse {
  success: boolean;
}

// 更新DSP广告位状态请求参数
export interface UpdateDspAdslotStatusRequest {
  id: number;
  status: number; // 0-关闭，1-启用
}

// 更新DSP广告位状态响应
export interface UpdateDspAdslotStatusResponse {
  success: boolean;
}

// DSP广告位详情
export interface DspAdslotDetail {
  id: number;
  cid: string; // DSP CID（系统自动生成的媒体ID）
  dsp_name: string;
  ad_slot_type: string;
  ad_slot_name: string;
  ad_id: string;
  os: string;
  status: number;
  material_types: string[];
  image_types?: string[];
  video_types?: string[];
  material_sizes: string[];
  custom_sizes?: string;
  video_duration_min?: number | null;
  video_duration_max?: number | null;
  interaction_types: string[];
  floor_price?: number;
  request_start_time?: string;
  request_end_time?: string;
  exposure_limit?: number;
  qps_limit?: string;
  created_time: string;
  updated_time: string;
}

/**
 * 获取DSP广告位列表
 */
export function getDspAdslotList(
  params: GetDspAdslotListRequest = {}
): Promise<GetDspAdslotListResponse> {
  return http.get<GetDspAdslotListResponse>('/ad/v1/dsp/adslot/list', { params });
}

/**
 * 根据ID获取DSP广告位详情
 */
export function getDspAdslotById(id: number): Promise<DspAdslotDetail> {
  return http.get<DspAdslotDetail>(`/ad/v1/dsp/adslot/${id}`);
}

/**
 * 创建DSP广告位
 */
export function createDspAdslot(
  data: CreateDspAdslotRequest
): Promise<CreateDspAdslotResponse> {
  return http.post<CreateDspAdslotResponse>('/ad/v1/dsp/adslot/create', data);
}

/**
 * 更新DSP广告位（管理抽屉）
 */
export function updateDspAdslot(
  id: number,
  data: Omit<UpdateDspAdslotRequest, 'id'>
): Promise<UpdateDspAdslotResponse> {
  return http.put<UpdateDspAdslotResponse>('/ad/v1/dsp/adslot/update', {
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
  return http.put<UpdateDspAdslotConfigResponse>('/ad/v1/dsp/adslot/config', {
    id,
    ...data,
  });
}

/**
 * 更新DSP广告位状态
 */
export function updateDspAdslotStatus(
  id: number,
  status: number
): Promise<UpdateDspAdslotStatusResponse> {
  return http.put<UpdateDspAdslotStatusResponse>('/ad/v1/dsp/adslot/update-status', {
    id,
    status,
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
  return http.post<CheckQpsLimitResponse>('/ad/v1/dsp/adslot/check-qps', data);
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
  return http.get<{ exists: boolean }>('/ad/v1/dsp/adslot/check-name', {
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
  return http.get<{ exists: boolean }>('/ad/v1/dsp/adslot/check-ad-id', {
    params: { 
      cid: cid,
      ad_slot_type: adSlotType,
      os: os,
      ad_id: adId,
      exclude_id: excludeId 
    },
  });
}

