// 广告管理相关类型定义

// 广告状态枚举
export enum AdStatus {
  ONLINE = 'online',
  OFFLINE = 'offline'
}

// 广告状态映射
export const AdStatusMap = {
  [AdStatus.ONLINE]: '在线',
  [AdStatus.OFFLINE]: '下线'
};

// 广告类型枚举
export enum AdType {
  IMAGE = 'image',
  VIDEO = 'video'
}

// 广告类型映射
export const AdTypeMap = {
  [AdType.IMAGE]: '图片',
  [AdType.VIDEO]: '视频'
};

// 设备类型枚举
export enum DeviceType {
  IOS = 'iOS',
  ANDROID = 'android'
}

// 设备类型映射
export const DeviceTypeMap = {
  [DeviceType.IOS]: 'iOS',
  [DeviceType.ANDROID]: 'android'
};

// 活动类型枚举
export enum ActivityType {
  YES = 'yes',
  NO = 'no'
}

// 活动类型映射
export const ActivityTypeMap = {
  [ActivityType.YES]: '是',
  [ActivityType.NO]: '否'
};

// 资源位置枚举（需要根据实际广告位整理）
export enum AdPosition {
  BANNER = 'banner',
  INTERSTITIAL = 'interstitial',
  NATIVE = 'native',
  SPLASH = 'splash'
}

// 资源位置映射
export const AdPositionMap = {
  [AdPosition.BANNER]: '横幅广告',
  [AdPosition.INTERSTITIAL]: '插屏广告',
  [AdPosition.NATIVE]: '原生广告',
  [AdPosition.SPLASH]: '开屏广告'
};

// 地域定向类型
export interface RegionTarget {
  type: 'unlimited' | 'region';
  provinces: string[];
  cities: string[];
  regions?: string[]; // 级联选择器选中的地域值
}

// 曝光频控接口
export interface ExposureControl {
  type: 'daily' | 'weekly' | 'monthly';
  limit: number;
}

// 同行频控接口
export interface CompetitorControl {
  enabled: boolean;
  limit: number;
}

// 广告信息接口
export interface AdInfo {
  id: string;
  brandId: string;
  brandName: string;
  title: string;
  content: string;
  adType: AdType;
  status: AdStatus;
  activity: ActivityType;
  deviceType: DeviceType;
  position: AdPosition;
  exposureControl: ExposureControl;
  competitorControl: CompetitorControl;
  startTime: string;
  endTime: string;
  regionTarget: RegionTarget;
  priority: number;
  jumpUrl: string;
  material: string; // 素材URL
  createTime: string;
  updateTime: string;
}

// 广告列表查询参数
export interface AdListParams {
  status?: AdStatus;
  brandName?: string;
  adType?: AdType;
  activity?: ActivityType;
  deviceType?: DeviceType;
  position?: AdPosition;
  page?: number;
  pageSize?: number;
}

// 广告列表响应
export interface AdListResponse {
  list: AdInfo[];
  total: number;
  page: number;
  pageSize: number;
}

// 创建广告表单数据
export interface CreateAdFormData {
  brandId: string;
  title: string;
  content: string;
  adType: AdType;
  activity: ActivityType;
  deviceType: DeviceType;
  position: AdPosition;
  exposureControl: ExposureControl;
  competitorControl: CompetitorControl;
  startTime: string;
  endTime: string;
  regionTarget: RegionTarget;
  priority: number;
  jumpUrl: string;
  material: File | null;
}

// 广告操作类型
export type AdAction = 'view' | 'online' | 'offline';