/**
 * SSP广告位类型配置
 */
export interface SspAdSlotTypeConfig {
  materialType: 'image-only' | 'video-only' | 'both';
  materialTypes: Array<{ value: string; name: string } | string>;
  imageSizes?: string[];
  videoSizes?: string[];
  allowCustomSize?: boolean;
  // 信息流特殊配置：根据素材类型动态获取尺寸
  getImageSizes?: (materialTypes: string[]) => string[];
}

/**
 * 不同广告位类型的配置映射
 */
const SSP_AD_SLOT_CONFIGS: Record<string, SspAdSlotTypeConfig> = {
  // 信息流
  feed: {
    materialType: 'both',
    materialTypes: [
      { value: 'single_image_text', name: '单图+文字' },
      { value: 'three_image_text', name: '三图+文字' },
      { value: 'video_text', name: '视频+文字' },
      { value: 'video', name: '视频' },
    ],
    // 信息流的图片尺寸根据素材类型动态获取
    getImageSizes: (materialTypes: string[]) => {
      if (materialTypes.includes('single_image_text')) {
        return ['1.52:1', '0.55:1', '16:9', '9:16', '其他'];
      } else if (materialTypes.includes('three_image_text')) {
        return ['1.52:1', '其他'];
      }
      return [];
    },
    videoSizes: ['1.52:1', '1:1.52', '0.55:1', '16:9', '9:16'],
    allowCustomSize: true,
  },
  // Banner
  banner: {
    materialType: 'image-only',
    materialTypes: ['single_image'],
    imageSizes: [
      '300*150dp/pt',
      '300*200dp/pt',
      '300*250dp/pt',
      '300*130dp/pt',
      '300*45dp/pt',
      '300*75dp/pt',
      '320*50dp/pt',
      '345*195dp/pt',
      '其他',
    ],
    allowCustomSize: true,
  },
  // 开屏
  splash: {
    materialType: 'both',
    materialTypes: [
      { value: 'single_image', name: '单图' },
      { value: 'video', name: '视频' },
    ],
    imageSizes: ['1:1.52', '9:16', '其他'],
    videoSizes: ['1:1.52', '9:16'],
    allowCustomSize: true,
  },
  // 插屏
  interstitial: {
    materialType: 'both',
    materialTypes: [
      { value: 'single_image', name: '单图' },
      { value: 'video', name: '视频' },
    ],
    imageSizes: ['16:9', '9:16', '其他'],
    videoSizes: ['16:9', '9:16'],
    allowCustomSize: true,
  },
  // 激励视频
  reward: {
    materialType: 'video-only',
    materialTypes: [{ value: 'video', name: '视频' }],
    videoSizes: ['16:9', '9:16'],
    allowCustomSize: false,
  },
};

/**
 * 获取SSP广告位类型配置
 */
export function useSspAdSlotConfig(adSlotType: string): SspAdSlotTypeConfig {
  return SSP_AD_SLOT_CONFIGS[adSlotType] || {
    materialType: 'both',
    materialTypes: [],
    imageSizes: [],
    videoSizes: [],
    allowCustomSize: false,
  };
}

// 同时提供默认导出以支持不同的导入方式
export default useSspAdSlotConfig;

