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
  time?: number; // 时间戳（精确查询）
  time_start?: number; // 时间戳区间起始（区间查询）
  time_end?: number; // 时间戳区间结束（区间查询）
  mid?: number; // 媒体ID
  imp_id?: number; // 媒体广告位ID
  cid?: number; // 广告主ID（如果后端支持）
  adid?: number; // 广告主广告位ID（如果后端支持）
}

// 监控聚合数据点（按秒级时间戳聚合）
export interface AggregatedDataPoint {
  timestamp: number; // 时间戳（秒级）
  count: number; // 请求数
  fill_count: number; // 填充数
  rate: number; // 填充率（百分比）
}

// 监控聚合数据点（按分钟级时间戳聚合）
export interface MinuteAggregatedDataPoint {
  timestamp: number; // 时间戳（秒级，分钟级别）
  qps: number; // QPS（每秒请求数，整数）
  latency: number; // 平均耗时（毫秒）
  price: number; // 平均出价（元）
}

// 监控聚合数据请求参数
export interface MonitorAggregatedDataParams {
  date?: number; // 日期搜索，格式：YYYYMMDD
  mid?: number; // 媒体号搜索
  imp_id?: number; // 广告位ID搜索
}

// 监控聚合数据响应
export interface MonitorAggregatedDataResponse {
  request_data: AggregatedDataPoint[]; // 请求数数据（按秒聚合）
  fill_data: AggregatedDataPoint[]; // 填充数数据（按秒聚合）
  rate_data: AggregatedDataPoint[]; // 填充率数据（按秒聚合）
  qps_data: MinuteAggregatedDataPoint[]; // QPS数据（按分钟聚合）
  latency_data: MinuteAggregatedDataPoint[]; // 耗时数据（按分钟聚合）
  price_data: MinuteAggregatedDataPoint[]; // 出价数据（按分钟聚合）
}

// 按 mid + 小时维度聚合的请求参数
export interface AdTitleDataAggregatedByMidHourParams {
  page?: number;
  page_size?: number;
  date?: number; // YYYYMMDD 格式的数字
  time_start?: number; // 时间戳区间起始（区间查询）
  time_end?: number; // 时间戳区间结束（区间查询）
  mid?: number; // 媒体ID
  imp_id?: number; // 媒体广告位ID
}

// 按 mid + 小时维度聚合的数据项
export interface AggregatedByMidHourItem {
  date: number; // 日期，格式：YYYYMMDD
  hour: number; // 小时 (0-23)
  hour_timestamp: number; // 小时对应的时间戳（该小时的第一秒）
  mid: number; // 媒体ID
  count: number; // 请求量-SSP（聚合）
  full_count: number; // 填充量-SSP（聚合）
  latency: number; // 平均延迟（加权平均）
  price: number; // 平均出价（加权平均）
}

// 按 mid + 小时维度聚合的响应
export interface AdTitleDataAggregatedByMidHourResponse {
  list: AggregatedByMidHourItem[];
  total: number;
  page: number;
  page_size: number;
}

// 按 mid + 小时 + imp_id 维度聚合的请求参数
export interface AdTitleDataAggregatedByMidHourImpIdParams {
  date: number; // 日期搜索，格式：YYYYMMDD
  mid: number; // 媒体号
  hour: number; // 小时 (0-23)
  imp_id?: number; // 媒体广告位ID（可选，用于过滤）
}

// 按 mid + 小时 + imp_id 维度聚合的数据项
export interface AggregatedByMidHourImpIdItem {
  date: number; // 日期，格式：YYYYMMDD
  hour: number; // 小时 (0-23)
  hour_timestamp: number; // 小时对应的时间戳
  mid: number; // 媒体ID
  imp_id: number; // 媒体广告位ID
  count: number; // 请求量-SSP（聚合）
  full_count: number; // 填充量-SSP（聚合）
  latency: number; // 平均延迟（加权平均）
  price: number; // 平均出价（加权平均）
}

// 按 mid + 小时 + imp_id 维度聚合的响应
export interface AdTitleDataAggregatedByMidHourImpIdResponse {
  list: AggregatedByMidHourImpIdItem[];
}

// DSP 请求明细：按 cid + ad_id + 小时聚合的请求参数
export interface DspRequestDataAggregatedByCidHourParams {
  page?: number;
  page_size?: number;
  date?: number;
  time_start?: number;
  time_end?: number;
  cid?: string | null;
  adid?: string | null;
}

// DSP 请求明细：聚合项
export interface DspRequestDataAggregatedByCidHourItem {
  date: string;
  date_int: number;
  hour: number;
  hour_timestamp: number;
  cid: string;
  ad_id: string;
  dsp_request: number;
  dsp_fill: number;
  dsp_fill_rate: number;
  avg_latency: number;
  avg_price: number;
}

// DSP 请求明细：响应
export interface DspRequestDataAggregatedByCidHourResponse {
  list: DspRequestDataAggregatedByCidHourItem[];
  total: number;
  page: number;
  page_size: number;
}

// DSP 请求明细主表：按 cid + 小时聚合（不含 ad_id）请求参数
// 日期、时间、广告主ID、广告主广告位ID 仅用于检索筛选
export interface DspRequestDataAggregatedByCidHourOnlyParams {
  page?: number;
  page_size?: number;
  date?: number;
  time_start?: number;
  time_end?: number;
  cid?: string | null;
  ad_id?: string | null;
}

// DSP 请求明细主表：聚合项（无 ad_id）
export interface DspRequestDataAggregatedByCidHourOnlyItem {
  date: string;
  date_int: number;
  hour: number;
  hour_timestamp: number;
  cid: string;
  dsp_request: number;
  dsp_fill: number;
  dsp_fill_rate: number;
  avg_latency: number;
  avg_price: number;
}

// DSP 请求明细主表：响应
export interface DspRequestDataAggregatedByCidHourOnlyResponse {
  list: DspRequestDataAggregatedByCidHourOnlyItem[];
  total: number;
  page: number;
  page_size: number;
}

// DSP 请求明细子表：按 ad_id 聚合的请求参数（指定 date, cid, hour）
export interface DspRequestDataAggregatedByCidHourAdIdParams {
  date: number;
  cid: string;
  hour: number;
}
