import { httpAd } from '@/utils/http';
import type { DspTargetConfig } from '@/api/adslot';
import type { DspListItem } from '@/api/adslot';
import type { DspAdslotListItem } from '@/api/dsp-adslot';

export interface SspPortalMediaRow {
  media_name: string;
  media_id: number;
  access_mode: string;
  audit_status: number;
  audit_label: string;
  created_date: string;
  ssp_id: number;
  ssp_name: string;
  company_name: string;
}

export function sspPortalMediaList(params: {
  page?: number;
  page_size?: number;
  name?: string;
  mid?: string;
  audit_status?: number;
}): Promise<{
  list: SspPortalMediaRow[];
  total: number;
  page: number;
  page_size: number;
}> {
  return httpAd.get('/ad/v1/ssp-portal/media/list', { params });
}

export interface SspPortalAdslotRow {
  id: number;
  ssp_id: number;
  ad_slot_type: string;
  ad_slot_name: string;
  imp_id: string;
  imp_id_raw: string;
  os: string;
  slot_attr: number;
  status: number;
  created_time: string;
  updated_time: string;
  request_dsp_type?: number;
  dsp_target_configs?: DspTargetConfig[];
  request_start_time?: string;
  request_end_time?: string;
  ad_config_status?: number;
}

export function sspPortalAdslotList(params: {
  page?: number;
  page_size?: number;
  ad_slot_type?: string;
  ad_slot_name?: string;
  imp_id?: string;
  os?: string;
  status?: number;
  slot_attr?: number;
  created_from?: string;
  created_to?: string;
}): Promise<{
  list: SspPortalAdslotRow[];
  total: number;
  page: number;
  page_size: number;
}> {
  return httpAd.get('/ad/v1/ssp-portal/adslot/list', { params });
}

export function sspPortalAdslotCreate(data: {
  ad_slot_type: string;
  os: string;
  ad_slot_name: string;
  slot_attr: number;
  status?: number;
}): Promise<{ id: number; imp_id: string }> {
  return httpAd.post('/ad/v1/ssp-portal/adslot/create', data);
}

export function sspPortalAdslotGet(
  id: number
): Promise<SspPortalAdslotRow> {
  return httpAd.get(`/ad/v1/ssp-portal/adslot/${id}`);
}

export function sspPortalAdslotUpdate(data: {
  id: number;
  ad_slot_name: string;
  status?: number;
}): Promise<{ success: boolean }> {
  return httpAd.put('/ad/v1/ssp-portal/adslot/update', data);
}

export function sspPortalAdslotAdConfigUpdate(data: {
  id: number;
  request_dsp_type?: number;
  dsp_target_configs?: DspTargetConfig[];
  request_start_time?: string;
  request_end_time?: string;
}): Promise<{ success: boolean }> {
  return httpAd.put('/ad/v1/ssp-portal/adslot/ad-config', data);
}

export function sspPortalAdConfigOptions(): Promise<{
  dsp_list: DspListItem[];
  dsp_adslot_list: DspAdslotListItem[];
}> {
  return httpAd.get('/ad/v1/ssp-portal/adslot/ad-config/options');
}
