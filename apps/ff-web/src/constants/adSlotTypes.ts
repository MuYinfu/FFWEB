// 广告位类型常量
// 外显使用 name，前后端交互和存库使用 value
export const AD_SLOT_TYPES = [
  { value: 'feed', name: '信息流' },
  { value: 'interstitial', name: '插屏' },
  { value: 'splash', name: '开屏' },
  { value: 'banner', name: 'Banner' },
  { value: 'reward', name: '激励视频' },
] as const;

// 根据 value 获取 name
export function getAdSlotTypeName(value: string): string {
  const type = AD_SLOT_TYPES.find(item => item.value === value);
  return type?.name || value;
}

// 根据 name 获取 value
export function getAdSlotTypeValue(name: string): string {
  const type = AD_SLOT_TYPES.find(item => item.name === name);
  return type?.value || name;
}

