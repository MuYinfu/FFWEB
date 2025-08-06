// 品牌管理相关类型定义

// 品牌状态枚举
export enum BrandStatus {
  ACTIVE = 'active', // 可用
  INACTIVE = 'inactive', // 停用
}

// 品牌行业枚举
export enum BrandIndustry {
  TECHNOLOGY = 'technology', // 科技
  FINANCE = 'finance', // 金融
  EDUCATION = 'education', // 教育
  HEALTHCARE = 'healthcare', // 医疗健康
  ECOMMERCE = 'ecommerce', // 电商零售
  ENTERTAINMENT = 'entertainment', // 娱乐
  TRAVEL = 'travel', // 旅游
  FOOD = 'food', // 餐饮
  AUTOMOTIVE = 'automotive', // 汽车
  REAL_ESTATE = 'real_estate', // 房地产
  FASHION = 'fashion', // 时尚
  SPORTS = 'sports', // 体育
  HOME_APPLIANCES = 'home_appliances', // 家电
  GAMING = 'gaming', // 游戏
  SOCIAL = 'social', // 社交
  NEWS = 'news', // 新闻资讯
  TOOLS = 'tools', // 工具
  LIFESTYLE = 'lifestyle', // 生活服务
  OTHER = 'other', // 其他
}

// 曝光频控类型
export interface ExposureFrequency {
  type: 'daily' | 'weekly' | 'monthly'; // 频控类型：日、周、月
  limit: number; // 频控次数
}

// 品牌信息接口
export interface BrandInfo {
  id: string;
  name: string; // 品牌名称
  industry: BrandIndustry; // 品牌行业
  status: BrandStatus; // 品牌状态
  logo: string; // 品牌logo URL
  exposureFrequency: ExposureFrequency; // 曝光频控
  createTime: string; // 创建时间
  updateTime?: string; // 更新时间
}

// 品牌列表查询参数
export interface BrandListParams {
  page?: number;
  size?: number;
  status?: BrandStatus; // 状态筛选
  name?: string; // 名称模糊搜索
  industry?: BrandIndustry; // 行业筛选
}

// 品牌列表响应
export interface BrandListResponse {
  brands: BrandInfo[];
  total: number;
}

// 创建品牌表单数据
export interface CreateBrandFormData {
  name: string;
  industry: BrandIndustry;
  logo: string;
  exposureFrequency: ExposureFrequency;
}

// 品牌状态显示映射
export const BrandStatusMap = {
  [BrandStatus.ACTIVE]: '可用',
  [BrandStatus.INACTIVE]: '停用',
};

// 品牌行业显示映射
export const BrandIndustryMap = {
  [BrandIndustry.TECHNOLOGY]: '科技',
  [BrandIndustry.FINANCE]: '金融',
  [BrandIndustry.EDUCATION]: '教育',
  [BrandIndustry.HEALTHCARE]: '医疗健康',
  [BrandIndustry.ECOMMERCE]: '电商零售',
  [BrandIndustry.ENTERTAINMENT]: '娱乐',
  [BrandIndustry.TRAVEL]: '旅游',
  [BrandIndustry.FOOD]: '餐饮',
  [BrandIndustry.AUTOMOTIVE]: '汽车',
  [BrandIndustry.REAL_ESTATE]: '房地产',
  [BrandIndustry.FASHION]: '时尚',
  [BrandIndustry.SPORTS]: '体育',
  [BrandIndustry.HOME_APPLIANCES]: '家电',
  [BrandIndustry.GAMING]: '游戏',
  [BrandIndustry.SOCIAL]: '社交',
  [BrandIndustry.NEWS]: '新闻资讯',
  [BrandIndustry.TOOLS]: '工具',
  [BrandIndustry.LIFESTYLE]: '生活服务',
  [BrandIndustry.OTHER]: '其他',
};

// 曝光频控类型显示映射
export const ExposureFrequencyTypeMap = {
  daily: '每日',
  weekly: '每周',
  monthly: '每月',
};