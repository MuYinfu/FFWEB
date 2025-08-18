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
  READING = 'reading',
  // 中国版应用类型
  ECOMMERCE = 'ecommerce', // 电商零售
  GAME_ENTERTAINMENT = 'game_entertainment', // 游戏娱乐
  FINANCE_LENDING = 'finance_lending', // 金融借贷
  TRAVEL_TRANSPORT = 'travel_transport', // 旅游出行
  ONLINE_EDUCATION = 'online_education', // 在线教育
  NOVEL_READING = 'novel_reading', // 小说阅读
  OTHER_INDUSTRY = 'other_industry', // 其他行业
}

// 操作系统枚举
export enum OSType {
  IOS = 'ios',
  ANDROID = 'android',
  WEB = 'web',
}

// 应用状态枚举
export enum AppStatus {
  ACTIVE = 'active',
  INACTIVE = 'inactive',
  PENDING = 'pending',
  SUSPENDED = 'suspended',
}

// 地区标签枚举
export enum RegionTab {
  CHINA = 'china',
  OVERSEAS = 'overseas',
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
  // iOS App Store Connect API 相关字段
  privateKey?: string;
  keyId?: string;
  issuerId?: string;
  // iOS 待批准/未发布时的Bundle字段
  bundle?: string;
}

// 应用ID输入表单接口
export interface AppIdFormData {
  adjust: {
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
  appStoreConnect: {
    privateKey: string;
    keyId: string;
    issuerId: string;
  };
  // 中国区域平台
  talkingData?: {
    appId: string;
  };
  taku?: {
    appId: string;
    appKey: string;
    nativeUnitId: string;
    rewardUnitId: string;
    bannerUnitId: string;
    interstitialUnitId: string;
    splashUnitId: string;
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
  copy?: boolean;
  update?: boolean;
  updateCallback?: () => void;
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

// AppIdFormData中平台的联合类型
export type AppIdPlatformKey = keyof AppIdFormData;
export type AppIdPlatformValue = AppIdFormData[AppIdPlatformKey];

// 中国区ADN配置接口
export interface ChinaADNConfig {
  default: string[];
  optional: string[];
}

// ADN配置类型
export type ADNConfig = {
  [RegionTab.CHINA]: ChinaADNConfig;
  [RegionTab.OVERSEAS]: string[];
};

// 查看应用ID数据接口
export interface ViewAppData {
  // 应用基础信息
  os?: OSType;

  // 聚浪引擎数据
  julangEngineAppId?: string;

  // TalkingData 数据
  talkingDataAppId?: string;

  // Taku 数据
  takuAppId?: string;
  takuAppKey?: string;
  takuNativeUnitId?: string;
  takuRewardUnitId?: string;
  takuBannerUnitId?: string;
  takuInterstitialUnitId?: string;
  takuSplashUnitId?: string;

  // App Store Connect 数据（仅iOS）
  appStoreConnectPrivateKey?: string;
  appStoreConnectKeyId?: string;
  appStoreConnectIssuerId?: string;

  // 海外版平台数据
  // appsFlyerAppId?: string;
  // appsFlyerDevKey?: string;
  adjustAppId?: string;
  adjustDevKey?: string;
  facebookAppId?: string;
  facebookToken?: string;
  facebookInstallReferrerKey?: string;
  maxSdkKey?: string;
  maxRewardUnitId?: string;
  maxInterstitialUnitId?: string;
  maxBannerUnitId?: string;
  maxNativeUnitId?: string;
  maxAdmobUnitId?: string;
  gameAnalyticsGameKey?: string;
  gameAnalyticsSecretKey?: string;

  // 集成ADN选择情况
  integratedADN?: string[];
  integratedADNChina?: string[];
}

// 验证应用表单数据接口
export interface VerifyAppFormData {
  appId: string;
  appToken: string;
  privateKey: string;
  keyId: string;
  issuerId: string;
}
