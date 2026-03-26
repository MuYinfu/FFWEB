import { httpAd } from '@/utils/http';
import type {
  AdxHourParams,
  AdxHourResponse,
  AdxDayParams,
  AdxDayResponse,
  ImpListResponse,
  CidListResponse,
  MidListResponse,
  AdidListResponse,
  AdTitleDataListParams,
  AdTitleDataListResponse,
  MonitorAggregatedDataParams,
  MonitorAggregatedDataResponse,
  AdTitleDataAggregatedByMidHourParams,
  AdTitleDataAggregatedByMidHourResponse,
  AdTitleDataAggregatedByMidHourImpIdParams,
  AdTitleDataAggregatedByMidHourImpIdResponse,
  DspRequestDataAggregatedByCidHourParams,
  DspRequestDataAggregatedByCidHourResponse,
  DspRequestDataAggregatedByCidHourOnlyParams,
  DspRequestDataAggregatedByCidHourOnlyResponse,
} from '@/types/adx-dashboard';

// 广告看板：小时级别数据（与mock结构一致）
export function getAdxHour(params: AdxHourParams) {
  return httpAd.get<AdxHourResponse>('/ad/v1/data/callback/hour', { params });
}

// 广告看板：天级别数据（与mock结构一致）
export function getAdxDay(params: AdxDayParams) {
  return httpAd.get<AdxDayResponse>('/ad/v1/data/callback/day', { params });
}

// 获取广告主的 imp 列表
export function getImpList(mid: string) {
  return httpAd.get<ImpListResponse>('/ad/v1/imp/list', { params: { mid } });
}

// 获取媒体 cid 列表
export function getCidList() {
  return httpAd.get<CidListResponse>('/ad/v1/cid/list');
}

// 获取广告主 mid 列表
export function getMidList() {
  return httpAd.get<MidListResponse>('/ad/v1/mid/list');
}

// 获取媒体广告位 adid 列表
export function getAdidList(cid: string) {
  return httpAd.get<AdidListResponse>('/ad/v1/adid/list', { params: { cid } });
}

// 获取请求详情列表
export function getAdTitleDataList(params: AdTitleDataListParams) {
  return httpAd.get<AdTitleDataListResponse>('/ad/v1/ad_title_data/list', { params });
}

// 获取监控聚合数据
export function getMonitorAggregatedData(params: MonitorAggregatedDataParams) {
  return httpAd.get<MonitorAggregatedDataResponse>('/ad/v1/monitor/aggregated', { params });
}

// DSP 监控聚合数据请求参数（分钟级别）
export interface DspMonitorAggregatedDataParams {
  date?: number; // YYYYMMDD
  cid?: string | null;
  ad_id?: string | null;
}

// 获取 DSP 监控聚合数据（分钟级别，与 SSP monitor/aggregated 结构一致）
export function getDspMonitorAggregatedData(params: DspMonitorAggregatedDataParams) {
  return httpAd.get<MonitorAggregatedDataResponse>('/ad/v1/monitor/dsp_aggregated', { params });
}

// 获取按 mid + 小时维度聚合的数据（主表格）
export function getAdTitleDataAggregatedByMidHour(params: AdTitleDataAggregatedByMidHourParams) {
  return httpAd.get<AdTitleDataAggregatedByMidHourResponse>('/ad/v1/ad_title_data/aggregated_by_mid_hour', { params });
}

// 获取按 mid + 小时 + imp_id 维度聚合的数据（子表格）
export function getAdTitleDataAggregatedByMidHourImpId(params: AdTitleDataAggregatedByMidHourImpIdParams) {
  return httpAd.get<AdTitleDataAggregatedByMidHourImpIdResponse>('/ad/v1/ad_title_data/aggregated_by_mid_hour_imp_id', { params });
}

// 获取 DSP 请求明细（按 cid + ad_id + 小时聚合）
export function getDspRequestDataAggregatedByCidHour(params: DspRequestDataAggregatedByCidHourParams) {
  return httpAd.get<DspRequestDataAggregatedByCidHourResponse>('/ad/v1/dsp_request_data/aggregated_by_cid_hour', { params });
}

// 获取 DSP 请求明细主表（按 cid + 小时聚合，不含 ad_id）
export function getDspRequestDataAggregatedByCidHourOnly(params: DspRequestDataAggregatedByCidHourOnlyParams) {
  return httpAd.get<DspRequestDataAggregatedByCidHourOnlyResponse>('/ad/v1/dsp_request_data/aggregated_by_cid_hour_only', { params });
}

// 获取 DSP 请求明细子表（指定 date/cid/hour，按 ad_id 聚合）
export function getDspRequestDataAggregatedByCidHourAdId(params: {
  date: number;
  cid: string;
  ad_id?: string | null;
  os?: string | null;
  hour: number;
}) {
  return httpAd.get<DspRequestDataAggregatedByCidHourResponse>('/ad/v1/dsp_request_data/aggregated_by_cid_hour_ad_id', { params });
}
