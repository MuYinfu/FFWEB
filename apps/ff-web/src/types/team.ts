export interface TeamMemberItem {
  id: number;
  account_name: string;
  email: string;
  phone: string;
  role_id: number;
  role_name: string;
  initial_password_plain?: string;
  create_time: string;
  last_login_time: string;
}

export interface TeamMemberListResponse {
  list: TeamMemberItem[];
}

export interface CreateTeamMemberRequest {
  company_name?: string;
  email: string;
  phone: string;
  role_id: number;
  password: string;
  authorized_apps?: number[];
  device_types?: string[];
}

export interface UpdateTeamMemberRequest {
  phone: string;
  role_id: number;
  password?: string;
  authorized_apps?: number[];
  device_types?: string[];
}

export interface TeamSearchForm {
  username: string;
  email: string;
  /** 与后端 list_kind 一致：internal | ssp */
  list_kind?: 'internal' | 'ssp';
}