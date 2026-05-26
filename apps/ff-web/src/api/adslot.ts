import { httpAd } from '@/utils/http';
import type { SspOperateLogItem } from './ssp';

// 广告位类型枚举
export enum AdSlotType {
  FEED = '信息流',
  SPLASH = '开屏',
  INTERSTITIAL = '插屏',
  BANNER = 'Banner',
  REWARD_VIDEO = '激励视频',
}

// OS类型枚举
export enum OSType {
  ANDROID = 'android',
  IOS = 'iOS',
}

// 状态枚举
export enum AdSlotStatus {
  ENABLED = 1, // 启用
  DISABLED = 0, // 关闭
}

// 素材类型枚举（已废弃，请使用 constants/materialTypes.ts 中的常量）
// 保留用于向后兼容
export enum MaterialType {
  SINGLE_IMAGE = 'single_image',
  THREE_IMAGE = 'three_image',
  VIDEO = 'video',
  SINGLE_IMAGE_TEXT = 'single_image_text',
  THREE_IMAGE_TEXT = 'three_image_text',
  VIDEO_TEXT = 'video_text',
}

// 广告位列表项类型
export interface AdSlotListItem {
  id: number;
  ad_slot_type: string; // 广告位类型：信息流、开屏、插屏、Banner、激励视频
  ad_slot_name: string; // 广告位名称
  ssp_name: string; // SSP名称
  ssp_id?: number; // SSP ID
  imp_id: string; // 广告位ID
  os: string; // OS：android、iOS
  slot_attr?: number | null; // 1-正式 2-测试；运营创建为空
  create_source?: string; // 创建来源：运营、合作方
  status: number; // 状态：0-关闭，1-启用
  updated_time: string; // 修改时间
  material_types?: string[]; // 素材类型列表
  image_types?: string[]; // 图片类型列表
  video_types?: string[]; // 视频类型列表
  material_sizes?: string[]; // 素材尺寸列表
  custom_material_sizes?: string; // 自定义素材尺寸
  video_duration_min?: number; // 视频时长最小值
  video_duration_max?: number; // 视频时长最大值
  deduction_ratio?: number; // 扣费比例（统一扣费时）
  deduction_type?: 'unified' | 'tiered' | 'delete'; // 扣费类型：统一扣费 / 阶梯扣费 / 删除
  deduction_tiered_ranges?: { min_bid: number; max_bid: number; ratio: number }[]; // 阶梯扣费配置
  deduction_time?: string; // 扣费时间
  /** 当前生效扣费比例（统一扣费时） */
  current_deduction_ratio?: number;
  /** 当前生效扣费类型：unified-统一扣费 tiered-阶梯扣费 */
  current_deduction_type?: 'unified' | 'tiered';
  /** 当前生效阶梯扣费配置 */
  current_tiered_deduction?: { min_bid: number; max_bid: number; ratio: number }[];
  /** 当前生效扣费时间 */
  current_deduction_time?: string;
  interaction_types?: number[]; // 交互类型列表（1-9）
  // 广告配置相关字段
  request_dsp_type?: number; // 请求DSP类型：0-全部请求，1-定向请求
  dsp_target_configs?: DspTargetConfig[]; // DSP定向配置列表
  request_start_time?: string; // 接收请求开始时间
  request_end_time?: string; // 接收请求结束时间
  rate_limit_type?: number; // 限流方式：1-请求QPS，2-请求量级
  request_volume_limit?: number; // 请求量级，万次
  exposure_limit?: number; // 曝光量级
  freq_control_type?: number; // 频控方式：1-均匀接收，2-全量接收
  qps_limit?: number; // QPS限额
  ad_config_status?: number; // 广告配置状态：0-未配置，1-已配置
  created_time?: string; // 创建时间
  /** 请求该SSP广告位的DSP列表（来自广告配置-请求DSP） */
  request_dsp?: RequestDspItem[];
  /** SSP接入状态：0-接入中 1-测试中 2-已上线 3-已下线（3 时不允许广告位开启） */
  ssp_access_status?: number;
}

// 请求DSP 单条：DSP名称、DSP广告位名称、DSP广告位ID（ad_id）
export interface RequestDspItem {
  dsp_name: string;
  dsp_ad_slot_name: string;
  dsp_ad_slot_id: string;
  dsp_ad_id_status: number;
}

// 获取广告位列表请求参数
export interface GetAdSlotListRequest {
  page?: number;
  page_size?: number;
  ad_slot_type?: string; // 广告位类型
  ad_slot_name?: string; // 广告位名称
  ssp_name?: string; // SSP名称
  imp_id?: string; // 广告位ID
  os?: string; // OS类型
  status?: number; // 状态：0-关闭，1-启用
}

// 获取广告位列表响应
export interface GetAdSlotListResponse {
  list: AdSlotListItem[];
  total: number;
  page: number;
  page_size: number;
}

// DSP定向配置项
export interface DspTargetConfig {
  cid?: string; // DSP CID（系统自动生成的媒体ID）
  ad_id?: string; // DSP广告位ID（运营输入的ad_id，不是数据库的id）
  traffic_ratio?: number; // 流量占比（1-100）
  bundle?: {
    allow?: string[];
    deny?: string[];
  };
  install_apps?: {
    allow?: string[];
  };
}

// SSP素材配置类型（用于组件内部）
export interface SspMaterialConfig {
  material_types: string[]; // 素材类型
  image_types?: string[]; // 图片类型
  video_types?: string[]; // 视频类型
  material_sizes: string[]; // 素材尺寸
  custom_material_sizes?: string; // 自定义尺寸
  video_duration_min?: number | null; // 视频时长最小值（1-60秒）
  video_duration_max?: number | null; // 视频时长最大值（1-60秒）
}

// 创建广告位请求参数
export interface CreateAdSlotRequest {
  ad_slot_type: string; // 广告位类型：信息流、banner、开屏、插屏、激励视频
  ad_slot_name: string; // 广告位名称
  ssp_id: number; // SSP ID
  os: string; // OS类型：android、iOS
  material_types?: string[]; // 素材类型列表
  image_types?: string[]; // 图片类型：JPG、PNG、GIF、JPEG
  video_types?: string[]; // 视频类型：MP4、MOV、AVI、MKV
  material_sizes?: string[]; // 素材尺寸列表（预定义尺寸）
  custom_material_sizes?: string; // 自定义素材尺寸，格式：宽:高,宽:高
  video_duration_min?: number; // 视频时长最小值（1-60秒）
  video_duration_max?: number; // 视频时长最大值（1-60秒）
  qps_limit?: number; // QPS限额，非必填
  deduction_ratio?: number; // 扣费比例（%），统一扣费时必填；区间见 @/config/deductionRatioBounds
  deduction_type?: 'unified' | 'tiered' | 'delete' | undefined; // 扣费类型：统一扣费 / 阶梯扣费 / 删除
  deduction_tiered_ranges?: { min_bid: number; max_bid: number; ratio: number }[]; // 阶梯扣费配置
  deduction_time: string | undefined; // 扣费时间，格式：YYYY-MM-DD HH:mm:ss
  interaction_types: number[]; // 交互类型列表（1-9）
  status: number; // 状态：0-关闭，1-启用
  // 启用状态下的配置
  ssp_template_ids?: string; // SSP模版ID，英文逗号分隔
  request_dsp_type?: number; // 请求DSP类型：0-全部请求，1-定向请求
  dsp_target_configs?: DspTargetConfig[]; // DSP定向配置列表（当request_dsp_type为1时）
  daily_request_limit?: number; // 接收请求量级（CPM），必填
  request_start_time?: string; // 接收请求开始时间，格式：YYYY-MM-DD HH:mm:ss
  request_end_time?: string; // 接收请求结束时间，格式：YYYY-MM-DD HH:mm:ss，非必填
  operator_account?: string;
  operator_email?: string;
}

// 创建广告位响应
export interface CreateAdSlotResponse {
  id: number;
  imp_id: string; // 系统自动生成的广告位ID
}

// 更新广告位请求参数
export interface UpdateAdSlotRequest {
  id: number;
  ad_slot_name?: string;
  os?: string;
  material_types?: string[];
  image_types?: string[]; // 图片类型：JPG、PNG、GIF、JPEG
  video_types?: string[]; // 视频类型：MP4、MOV、AVI、MKV
  material_sizes?: string[]; // 素材尺寸列表（预定义尺寸）
  custom_material_sizes?: string; // 自定义素材尺寸，格式：宽:高,宽:高
  video_duration_min?: number; // 视频时长最小值（1-60秒）
  video_duration_max?: number; // 视频时长最大值（1-60秒）
  deduction_ratio?: number | null; // 扣费比例（%），统一扣费时传；非统一时传 null
  deduction_type?: 'unified' | 'tiered' | 'delete' | null; // 扣费类型：统一扣费 / 阶梯扣费 / 删除；清空时传 null
  deduction_tiered_ranges?: { min_bid: number; max_bid: number; ratio: number }[] | null; // 阶梯扣费配置；非阶梯时传 null
  deduction_time?: string | null; // 扣费时间，格式：YYYY-MM-DD HH:mm:ss；清空时传 null
  interaction_types?: number[]; // 交互类型列表（1-9）
  // 广告配置相关字段
  request_dsp_type?: number; // 请求DSP类型：0-全部请求，1-定向请求
  dsp_target_configs?: DspTargetConfig[]; // DSP定向配置列表（当request_dsp_type为1时）
  request_start_time?: string; // 接收请求开始时间，格式：YYYY-MM-DD HH:mm:ss
  request_end_time?: string; // 接收请求结束时间，格式：YYYY-MM-DD HH:mm:ss，非必填
  rate_limit_type?: number; // 限流方式：1-请求QPS，2-请求量级，必填
  request_volume_limit?: number; // 请求量级，万次（仅 rate_limit_type=2 时必填）
  freq_control_type?: number; // 频控方式：1-均匀接收，2-全量接收（仅 rate_limit_type=2 时必填）
  qps_limit?: number; // QPS限额（仅 rate_limit_type=1 时必填）
  operator_account?: string;
  operator_email?: string;
}

// 更新广告位状态请求参数
export interface UpdateAdSlotStatusRequest {
  id: number;
  status: number; // 0-关闭，1-启用
}

// 更新广告位状态响应
export interface UpdateAdSlotStatusResponse {
  success: boolean;
}

/**
 * 获取广告位列表
 */
export function getAdSlotList(
  params: GetAdSlotListRequest = {}
): Promise<GetAdSlotListResponse> {
  return httpAd.get<GetAdSlotListResponse>('/ad/v1/ssp/adslot/list', { params });
}

/**
 * 创建广告位
 */
export function createAdSlot(
  data: CreateAdSlotRequest
): Promise<CreateAdSlotResponse> {
  return httpAd.post<CreateAdSlotResponse>('/ad/v1/ssp/adslot/create', data);
}

/**
 * 更新广告位
 */
export function updateAdSlot(
  id: number,
  data: Omit<UpdateAdSlotRequest, 'id'>
): Promise<{ success: boolean }> {
  return httpAd.put<{ success: boolean }>('/ad/v1/ssp/adslot/update', {
    id,
    ...data,
  });
}

/**
 * 更新广告位状态
 */
export function updateAdSlotStatus(
  id: number,
  status: number
): Promise<UpdateAdSlotStatusResponse> {
  return httpAd.put<UpdateAdSlotStatusResponse>('/ad/v1/ssp/adslot/update-status', {
    id,
    status,
  });
}

/**
 * 根据ID获取广告位详情
 */
export function getAdSlotById(id: number): Promise<AdSlotListItem> {
  return httpAd.get<AdSlotListItem>(`/ad/v1/ssp/adslot/${id}`);
}

/** SSP广告位操作日志项 */
export type SspAdslotOperateLogItem = SspOperateLogItem;

/** 获取SSP广告位操作日志响应 */
export interface GetSspAdslotOperateLogsResponse {
  ad_slot_name: string;
  imp_id: string;
  list: SspAdslotOperateLogItem[];
}

/** 获取SSP广告位操作日志 */
export function getSspAdslotOperateLogs(
  id: number
): Promise<GetSspAdslotOperateLogsResponse> {
  return httpAd.get<GetSspAdslotOperateLogsResponse>(
    `/ad/v1/ssp/adslot/${id}/operate-logs`
  );
}

// DSP列表项类型
export interface DspListItem {
  id: number;
  dsp_name: string;
  cid?: string; // DSP CID（系统自动生成的媒体ID）
  ad_slots?: DspAdSlotItem[]; // DSP对应的广告位列表
  /** 接入状态：0-已下线 1-已上线（与媒体侧 DSP 列表一致时由接口返回） */
  access_status?: number;
}

// DSP广告位项类型
export interface DspAdSlotItem {
  id: number;
  ad_slot_name: string;
  ad_slot_type: string; // 广告位类型
}

// 获取DSP列表请求参数
export interface GetDspListRequest {
}

// 获取DSP列表响应
export interface GetDspListResponse {
  list: DspListItem[];
}

/**
 * 获取DSP列表（包含对应广告位）
 * 注意：此API可能需要后端实现
 */
export function getDspList(
  params: GetDspListRequest = {}
): Promise<GetDspListResponse> {
  return httpAd.get<GetDspListResponse>('/ad/v1/dsp/list', { params });
}

/**
 * 检查SSP的QPS限额
 * 检查同一SSP下所有广告位配置的QPS限额累加值是否超过SSP总QPS限额
 */
export interface CheckQpsLimitRequest {
  ssp_id: number;
  qps_limit?: number; // 当前广告位的QPS限额
  exclude_adslot_id?: number; // 排除的广告位ID（编辑时使用）
}

export interface CheckQpsLimitResponse {
  valid: boolean; // 是否有效（未超过上限）
  total_qps: number; // 当前所有广告位的QPS总和
  ssp_qps_limit?: number; // SSP总QPS限额
  remaining_qps?: number; // 剩余QPS数量
  message?: string; // 错误信息（如果超过上限）
}

export function checkQpsLimit(
  data: CheckQpsLimitRequest
): Promise<CheckQpsLimitResponse> {
  return httpAd.post<CheckQpsLimitResponse>('/ad/v1/ssp/adslot/check-qps', data);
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
  return httpAd.get<{ exists: boolean }>('/ad/v1/ssp/adslot/check-name', {
    params: { 
      ad_slot_name: adSlotName, 
      ad_slot_type: adSlotType,
      os: os,
      exclude_id: excludeId 
    },
  });
}

