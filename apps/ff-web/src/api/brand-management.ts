import http from '@/utils/http';
import type {
  BrandInfo,
  BrandListParams,
  BrandListResponse,
  CreateBrandFormData,
  BrandStatus,
} from '@/types/brand';

/**
 * 获取品牌列表
 * @param params 查询参数
 */
export const getBrandList = (params: BrandListParams) => {
  return http.get<BrandListResponse>('/api/brands', { params });
};

/**
 * 获取品牌详情
 * @param id 品牌ID
 */
export const getBrandDetail = (id: string) => {
  return http.get<BrandInfo>(`/api/brands/${id}`);
};

/**
 * 创建品牌
 * @param data 品牌数据
 */
export const createBrand = (data: CreateBrandFormData) => {
  return http.post<BrandInfo>('/api/brands', data);
};

/**
 * 更新品牌状态
 * @param id 品牌ID
 * @param status 品牌状态
 */
export const updateBrandStatus = (id: string, status: BrandStatus) => {
  return http.patch<BrandInfo>(`/api/brands/${id}/status`, { status });
};

/**
 * 更新品牌信息
 * @param id 品牌ID
 * @param data 品牌数据
 */
export const updateBrand = (id: string, data: Partial<CreateBrandFormData>) => {
  return http.put<BrandInfo>(`/api/brands/${id}`, data);
};

/**
 * 删除品牌
 * @param id 品牌ID
 */
export const deleteBrand = (id: string) => {
  return http.delete(`/api/brands/${id}`);
};

/**
 * 上传品牌Logo
 * @param file 文件对象
 */
export const uploadBrandLogo = (file: File) => {
  const formData = new FormData();
  formData.append('file', file);
  return http.post<{ url: string }>('/api/upload/brand-logo', formData, {
    headers: {
      'Content-Type': 'multipart/form-data',
    },
  });
};