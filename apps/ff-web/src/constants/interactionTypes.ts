// 交互类型常量
// 外显使用 name，前后端交互和存库使用 value（数字 1-9）
export const INTERACTION_TYPES = [
  { value: 1, name: 'App内Webview打开' },
  { value: 2, name: '浏览器Webview打开' },
  { value: 3, name: 'DeepLink调起App' },
  { value: 4, name: 'UniversalLink调起iOS app' },
  { value: 5, name: '上报302下载（限安卓）' },
  { value: 6, name: '安卓应用商店下载应用' },
  { value: 7, name: '打开微信小程序' },
  { value: 8, name: 'App Store下载iOS应用' },
  { value: 9, name: '打开快应用' },
] as const;

// 根据 value 获取 name
export function getInteractionTypeName(value: number): string {
  const type = INTERACTION_TYPES.find(item => item.value === value);
  return type?.name ?? String(value);
}

// 根据 name 获取 value
export function getInteractionTypeValue(name: string): number | undefined {
  const type = INTERACTION_TYPES.find(item => item.name === name);
  return type?.value;
}

// 获取所有交互类型的 value 数组
export function getInteractionTypeValues(): number[] {
  return INTERACTION_TYPES.map(item => item.value);
}

// 获取所有交互类型的 name 数组
export function getInteractionTypeNames(): string[] {
  return INTERACTION_TYPES.map(item => item.name);
}
