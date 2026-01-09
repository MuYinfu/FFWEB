// 广告看板：小时级别响应与请求类型
export type AdxMetric = 'imp' | 'click';

export interface AdxHourPoint {
  x: string; // 小时：00-23
  y: number; // 指标值
}

export interface AdxHourDay {
  day: string; // YYYYMMDD
  data: AdxHourPoint[];
}

export interface AdxHourResponse {
  data: AdxHourDay[];
}

export interface AdxHourParams {
  start: string; // YYYYMMDD
  end: string; // YYYYMMDD
  mid: string; // 广告主ID或'0'
  imp_id: string; // 广告主广告位或'0'
  cid: string; // 媒体ID或'0'
  ad_id: string; // 媒体广告位或空字符串
  b: AdxMetric; // 指标类型
}

// 天级别：按天汇总
export interface AdxDayPoint {
  x: string; // YYYYMMDD
  y: number;
}

export interface AdxDayResponse {
  data: AdxDayPoint[];
}

export type AdxDayParams = AdxHourParams;

// imp 列表（按广告主 mid 获取）
export interface ImpListResponse {
  data: string[]; // imp_id 列表
}

// cid 列表（媒体 ID 列表）
export interface CidListResponse {
  data: string[]; // cid 列表
}

// mid 列表（广告主 ID 列表）
export interface MidListResponse {
  data: string[]; // mid 列表
}

// adid 列表（媒体广告位列表，按媒体 cid 获取）
export interface AdidListResponse {
  data: string[]; // ad_id 列表
}

// 请求详情列表
export interface AdTitleDataItem {
  id: number;
  date: number; // YYYYMMDD 格式的数字
  time: number; // 时间戳
  count: number; // sspRequest
  mid: number; // 媒体ID
  imp_id: number; // 媒体广告位ID
  latency: number;
  full_count: number; // sspFill
  price: number;
}

export interface AdTitleDataListResponse {
  list: AdTitleDataItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface AdTitleDataListParams {
  page?: number;
  page_size?: number;
  date?: number; // YYYYMMDD 格式的数字
  time?: number; // 时间戳
  mid?: number; // 媒体ID
  imp_id?: number; // 媒体广告位ID
  cid?: number; // 广告主ID（如果后端支持）
  adid?: number; // 广告主广告位ID（如果后端支持）
}
