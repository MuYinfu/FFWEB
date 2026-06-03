import { httpAd } from '@/utils/http';

export interface SspPartnerListItem {
  user_id: number;
  username: string;
  email: string;
  initial_password_plain?: string;
  ssp_name?: string;
  company_name: string;
  timeout_threshold?: number | null;
  billing_rule?: number | null;
  deduction_ratio?: number | null;
  deduction_time?: string;
  create_time: string;
  last_login_time: string;
  ssp_id: number;
}

export function listSspPartners(params: {
  username?: string;
  email?: string;
}): Promise<{ list: SspPartnerListItem[] }> {
  return httpAd.get<{ list: SspPartnerListItem[] }>('/ad/v1/ssp-partners', {
    params,
  });
}

export type CreateSspPartnerBody = {
  email?: string;
  username: string;
  password: string;
  ssp_name: string;
  company_name: string;
  timeout_threshold?: number;
  billing_rule?: number;
  deduction_ratio?: number;
  deduction_time: string;
  ssp_key?: string;
};

export function createSspPartner(
  data: CreateSspPartnerBody
): Promise<{ user_id: number; ssp_id: number }> {
  return httpAd.post<{ user_id: number; ssp_id: number }>(
    '/ad/v1/ssp-partners',
    data
  );
}

export type UpdateSspPartnerBody = {
  username?: string;
  password?: string;
  ssp_name?: string;
  company_name?: string;
  timeout_threshold?: number | null;
  billing_rule?: number;
  deduction_ratio?: number;
  deduction_time?: string;
};

export function updateSspPartner(
  userId: number,
  data: UpdateSspPartnerBody
): Promise<{ ok: boolean }> {
  return httpAd.put<{ ok: boolean }>(`/ad/v1/ssp-partners/${userId}`, data);
}
