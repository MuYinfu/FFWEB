// 交互类型常量
// 外显使用 name，前后端交互和存库使用 value
export const INTERACTION_TYPES = [
  { value: 'app_webview', name: 'App内Webview打开' },
  { value: 'browser_webview', name: '浏览器Webview打开' },
  { value: 'deeplink', name: 'DeepLink调起App' },
  { value: '302_download', name: '上报302下载' },
  { value: '302_redirect', name: '上报302跳转' },
  { value: 'store_download', name: '商店下载应用' },
  { value: 'wechat_miniprogram', name: '打开微信小程序' },
] as const;

// 根据 value 获取 name
export function getInteractionTypeName(value: string): string {
  const type = INTERACTION_TYPES.find(item => item.value === value);
  return type?.name || value;
}

// 根据 name 获取 value
export function getInteractionTypeValue(name: string): string {
  const type = INTERACTION_TYPES.find(item => item.name === name);
  return type?.value || name;
}

// 获取所有交互类型的 value 数组
export function getInteractionTypeValues(): string[] {
  return INTERACTION_TYPES.map(item => item.value);
}

// 获取所有交互类型的 name 数组
export function getInteractionTypeNames(): string[] {
  return INTERACTION_TYPES.map(item => item.name);
}

