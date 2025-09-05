// SDK管理相关类型定义

// SDK状态枚举
export enum SDKStatus {
  ONLINE = 0, // 上线
  OFFLINE = 1, // 下线
}

// 操作系统类型枚举
export enum OSType {
  IOS = 1,
  ANDROID = 2,
}

// 地区标签枚举
export enum RegionTab {
  CHINA = '中国',
  OVERSEAS = '海外',
}

// SDK接口
export interface SDK {
  id: number;
  region: string; // "中国" | "海外"
  version: string;
  os: number; // 1: iOS, 2: Android
  status: number; // 0: 上线, 1: 下线
  sdk_url: string;
  owner: string[];
  created_time: string;
  updated_time: string;
}

// SDK搜索表单接口
export interface SDKSearchForm {
  region: string[];
  os: number[];
  version: string[];
  status: number[];
  page_size: number;
  page_num: number;
  no_page: boolean;
}

// SDK列表响应接口
export interface SDKListResponse {
  sdk_list: SDK[];
  total_count: number;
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
  fileUrl?: string;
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

// 保存SDK请求接口
export interface SaveSDKRequest {
  sdk: {
    id?: number;
    region: string;
    os: number;
    version: string;
    status: number;
    sdk_url: string;
  };
}

// 更新SDK请求接口
export interface UpdateSDKRequest {
  sdk: {
    id: number;
    status: number;
  };
}

// 保存SDK响应接口
export interface SaveSDKResponse {
  code: number;
  message: string;
  data: {
    sdk: {
      id: number;
      region: string;
      os: number;
      version: string;
      status: number;
      sdk_url: string;
      owner: string | null;
      created_time: string;
      updated_time: string;
    };
  };
}
