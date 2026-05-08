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

// 应用列表请求参数接口
export interface AppListRequest {
  region: string[]; // 地区：["中国", "海外"]
  os: number[]; // 操作系统：1-iOS, 2-Android
  app_search: string[]; // 应用id，名称模糊查询
  app_type: string[]; // 应用类型
  page_size: number; // 每页数量
  page_num: number; // 页码
  no_page: boolean; // 不分页，下载等场景
}

// 第三方平台配置接口
export interface AdjustConfig {
  app_id: string;
  identity_code: string;
}

export interface FacebookConfig {
  app_id: string;
  token: string;
  install_ref_key: string;
}

export interface MaxConfig {
  sdk_key: string;
  incentive_unit_id: string;
  interstitial_unit_id: string;
  banner_unit_id: string;
  native_unit_id: string;
  admob_unit_id: string;
}

export interface GameAnalyticsConfig {
  game_key: string;
  secret_key: string;
}

export interface AppStoreConnectConfig {
  private_key: string;
  key_id: string;
  issuer_id: string;
}

export interface TalkingDataConfig {
  app_id: string;
}

export interface TakuConfig {
  app_id: string;
  app_key: string;
  native_unit_id: string;
  incentive_unit_id: string;
  interstitial_unit_id: string;
  open_screen_unit_id: string;
  banner_unit_id: string;
}

/** 门户应用表 portal_app（/ad/v1/apps） */
export interface PortalAppRecord {
  app_id: number;
  company_id: number;
  region: string;
  os: number;
  app_name: string;
  app_type: string;
  status: number;
  package_name: string;
  icon: string;
  create_time: string;
  update_time: string;
}

export interface PortalAppListData {
  list: PortalAppRecord[];
  total: number;
  page: number;
  page_size: number;
}

// 应用详细信息接口
export interface AppDetail {
  id: number; // 自增id
  app_name: string; // 应用名称
  package_name: string; // 包名
  region: string; // 地区
  os: number; // 系统，1: iOS 2: Android
  app_type: string; // 应用类型,行业细分
  adjust: AdjustConfig; // Adjust应用信息
  facebook: FacebookConfig; // Facebook应用信息
  max: MaxConfig; // max应用信息
  game_analytics: GameAnalyticsConfig; // GameAnalytics 应用信息
  app_store_connect: AppStoreConnectConfig; // AppStoreConnect应用信息
  talking_data: TalkingDataConfig; // TalkingData应用信息
  taku: TakuConfig; // taku应用信息
  adns: Record<string, unknown>; // 集成ADN
  online_status: number; // 应用上线状态
  image_url: string; // 图片链接
  package_url: string; // 应用包链接
  currency_symbol: string;
  is_delete: number; // 是否删除，0:正常，1:已删除
  channnel_name: string; // 渠道名称
  owner: string[]; // 应用负责人
  created_time: string;
  updated_time: string;
}

// 应用列表响应接口
export interface AppListResponse {
  app_list: AppDetail[];
  total_count: number;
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

  // 智讯蜂巢数据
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

// 创建应用请求接口
export interface CreateAppRequest {
  app: {
    id?: string | number;
    is_delete?: number;
    app_name?: string;
    package_name?: string;
    region?: string;
    os?: number; // 1: iOS, 2: Android
    app_type?: string;
    online_status?: number;
    image_url?: string;
    currency_symbol?: string;
    channnel_name?: string;
    package_url?: string;
  };
}

// 创建应用响应接口
export interface CreateAppResponse {
  code: number;
  message: string;
  data: {
    app: AppDetail;
  };
}
