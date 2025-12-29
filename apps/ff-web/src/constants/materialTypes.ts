// 素材类型常量
// 外显使用 name，前后端交互和存库使用 value
export const MATERIAL_TYPES = [
  { value: 'three_image_text', name: '三图+文字' },
  { value: 'single_image_text', name: '单图+文字' },
  { value: 'video_text', name: '视频+文字' },
  { value: 'video', name: '视频' },
  { value: 'single_image', name: '单图' },
  { value: 'three_image', name: '三图' },
] as const;

// 根据 value 获取 name
export function getMaterialTypeName(value: string): string {
  const type = MATERIAL_TYPES.find(item => item.value === value);
  return type?.name || value;
}

// 根据 name 获取 value
export function getMaterialTypeValue(name: string): string {
  const type = MATERIAL_TYPES.find(item => item.name === name);
  return type?.value || name;
}

// 获取所有素材类型的 value 数组
export function getMaterialTypeValues(): string[] {
  return MATERIAL_TYPES.map(item => item.value);
}

// 获取所有素材类型的 name 数组
export function getMaterialTypeNames(): string[] {
  return MATERIAL_TYPES.map(item => item.name);
}

// 信息流支持的素材类型
export const FEED_MATERIAL_TYPES = [
  { value: 'single_image_text', name: '单图+文字' },
  { value: 'three_image_text', name: '三图+文字' },
  { value: 'video_text', name: '视频+文字' },
  { value: 'video', name: '视频' },
] as const;

// 图片相关的素材类型 value
export const IMAGE_MATERIAL_TYPE_VALUES = [
  'single_image_text',
  'three_image_text',
  'single_image',
  'three_image',
] as const;

// 视频相关的素材类型 value
export const VIDEO_MATERIAL_TYPE_VALUES = [
  'video_text',
  'video',
] as const;

