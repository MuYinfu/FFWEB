// 应用管理相关类型定义

// 应用类型枚举
export enum AppType {
  IOS = 'iOS',
  ANDROID = 'Android',
  WEB = 'Web',
  HYBRID = 'Hybrid',
  RIDE_HAILING = 'ride_hailing',
  TRAVEL = 'travel',
  AVIATION = 'aviation',
  ENTERTAINMENT = 'entertainment',
  FINANCE = 'finance',
  EDUCATION = 'education',
  TELECOM = 'telecom',
  GAME = 'game',
  READING = 'reading'
}

// 操作系统枚举
export enum OSType {
  IOS = 'ios',
  ANDROID = 'android',
  WEB = 'web'
}

// 应用状态枚举
export enum AppStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  SUSPENDED = 'suspended'
}

// 地区标签枚举
export enum RegionTab {
  CHINA = 'china',
  OVERSEAS = 'overseas'
}

// 应用基础信息接口
export interface App {
  id: string;
  name: string;
  type: AppType;
  os: OSType;
  packageName: string;
  icon: string;
  status?: AppStatus;
  createTime?: string;
  updateTime?: string;
  description?: string;
}

// 搜索表单接口
export interface AppSearchForm {
  appName: string;
  appType: AppType | '';
  os: OSType | '';
  packageName: string;
  status?: AppStatus;
}

// 创建应用表单数据接口
export interface CreateAppFormData {
  appName: string;
  appType: AppType;
  os: OSType;
  packageName: string;
  region: RegionTab;
  appUrl?: string;
  googlePlayUrl?: string;
  appStoreUrl?: string;
  appId?: string;
  iosStatus?: string;
  androidStatus?: string;
  currency?: string;
  timezone?: string;
  country?: string;
  channelName?: string;
  description?: string;
  icon?: string;
}

// 应用ID输入表单接口
export interface AppIdFormData {
  appsFlyer: {
    appId: string;
    devKey: string;
  };
  facebook: {
    appId: string;
    token: string;
    installReferrerKey: string;
  };
  max: {
    sdkKey: string;
    rewardUnitId: string;
    interstitialUnitId: string;
    bannerUnitId: string;
    nativeUnitId: string;
    admobUnitId: string;
  };
  gameAnalytics: {
    gameKey: string;
    secretKey: string;
  };
  // 中国区域广告平台
  pangle?: {
    appId: string;
    rewardUnitId: string;
    interstitialUnitId: string;
    bannerUnitId: string;
  };
  gdt?: {
    appId: string;
    rewardUnitId: string;
  };
  kuaishou?: {
    appId: string;
    rewardUnitId: string;
  };
  baidu?: {
    appId: string;
  };
  integratedADN: string[];
  integratedADNChina?: string[];
}

// 应用选项接口
export interface AppOption {
  label: string;
  value: string;
  disabled?: boolean;
}

// 分页信息接口
export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  total: number;
}

// 应用操作类型
export type AppAction = 'view' | 'edit' | 'delete' | 'download' | 'integration';

// SDK下载信息接口
export interface SDKDownloadInfo {
  appId: string;
  platform: OSType;
  version: string;
  downloadUrl: string;
  size: string;
}

// 集成指南信息接口
export interface IntegrationGuide {
  appId: string;
  platform: OSType;
  steps: string[];
  codeExamples: Record<string, string>;
  documentation: string;
}

// 平台字段配置接口
export interface PlatformField {
  key: string;
  label: string;
  value: string;
}

// 平台配置接口
export interface PlatformConfig {
  id: string;
  name: string;
  region: RegionTab[];
  fields: PlatformField[];
}

// 输入字段配置接口
export interface InputPlatformField {
  key: string;
  label: string;
  placeholder: string;
  maxlength: number;
  readonly?: boolean;
  editingKey: string;
}

// 输入平台配置接口
export interface InputPlatformConfig {
  id: string;
  name: string;
  region: RegionTab[];
  fields: InputPlatformField[];
}

// 平台数据类型 - 用于动态访问平台字段
export type PlatformData = Record<string, string>;

// AppIdFormData中平台的联合类型
export type AppIdPlatformKey = keyof AppIdFormData;
export type AppIdPlatformValue = AppIdFormData[AppIdPlatformKey];