// SDK管理相关类型定义

// SDK状态枚举
export enum SDKStatus {
  ONLINE = 'online',
  OFFLINE = 'offline',
}

// 操作系统类型枚举
export enum OSType {
  IOS = 'ios',
  ANDROID = 'android',
}

// 地区标签枚举
export enum RegionTab {
  CHINA = 'china',
  OVERSEAS = 'overseas',
}

// SDK接口
export interface SDK {
  id: string;
  region: RegionTab;
  version: string;
  os: OSType;
  status: SDKStatus;
  createTime: string;
  updateTime?: string;
  downloadUrl?: string;
  description?: string;
  size?: string;
}

// SDK搜索表单接口
export interface SDKSearchForm {
  version: string;
  os: OSType | '';
  status: SDKStatus | '';
}

// 创建SDK表单数据接口
export interface CreateSDKFormData {
  region: RegionTab;
  version: string;
  os: OSType;
  status: SDKStatus;
  description?: string;
  file?: File;
  fileName?: string;
}

// 分页信息接口
export interface PaginationInfo {
  currentPage: number;
  pageSize: number;
  total: number;
}

// SDK下载信息接口
export interface SDKDownloadInfo {
  version: string;
  os: OSType;
  downloadUrl: string;
  size: string;
}
