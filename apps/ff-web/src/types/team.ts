/** 与 ad_user.authorized_apps JSON 一致：[{ app_id, device_type: 'ios' | 'android' }] */
export interface AuthorizedAppGrant {
  app_id: number;
  device_type: string;
}

export interface TeamMemberItem {
  id: number;
  account_name: string;
  email: string;
  phone: string;
  role_id: number;
  role_name: string;
  /** list_kind=external_company 时由后端返回 */
  company_name?: string;
  initial_password_plain?: string;
  authorized_apps?: AuthorizedAppGrant[];
  create_time: string;
  last_login_time: string;
}

export interface TeamMemberListResponse {
  list: TeamMemberItem[];
}

export interface CreateTeamMemberRequest {
  company_name?: string;
  /** 有值写入 ad_user.username；不传则用户名留空（不再从邮箱推导） */
  account_name?: string;
  email: string;
  phone: string;
  role_id: number;
  password: string;
  authorized_apps?: AuthorizedAppGrant[];
}

export interface UpdateTeamMemberRequest {
  /** 不传则不更新手机号 */
  phone?: string;
  /** 不传则不更新角色 */
  role_id?: number;
  /** 空或不传则不重置密码 */
  password?: string;
  /** 不传则不更新 authorized_apps */
  authorized_apps?: AuthorizedAppGrant[];
}

export interface TeamSearchForm {
  username?: string;
  email?: string;
  /** 公司名称模糊筛选，对应查询参数 company_name */
  company_name?: string;
  /** 与后端 list_kind 一致：internal | ssp | external_company */
  list_kind?: 'internal' | 'ssp' | 'external_company';
}