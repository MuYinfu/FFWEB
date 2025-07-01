// 团队管理相关类型定义

// 用户角色枚举
export enum UserRole {
  ADMIN = '管理员',
  APP_OWNER = '应用负责人'
}

// 应用选项接口
export interface AppOption {
  label: string;
  value: string;
  description?: string;
}

// 成员基础信息接口
export interface Member {
  id: string;
  accountName: string;
  email: string;
  phone: string;
  role: UserRole;
  createTime: string;
  lastLoginTime: string;
  authorizedApps?: string[];
  ios?: boolean;
  android?: boolean;
}

// 成员表单数据接口
export interface MemberFormData {
  email: string;
  phone: string;
  role: UserRole;
  authorizedApps: string[];
  password: string;
  ios: boolean;
  android: boolean;
}

// 搜索表单接口
export interface SearchForm {
  keyword: string;
  role?: UserRole;
  status?: 'active' | 'inactive';
}

// 角色选项接口
export interface RoleOption {
  label: string;
  value: UserRole;
  description?: string;
}

// 成员操作类型
export type MemberAction = 'create' | 'edit' | 'delete' | 'view';

// 成员状态
export enum MemberStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending'
}