import { ref, watch, nextTick } from 'vue';
import type { MaterialConfig } from '@/api/dsp-adslot';
import { IMAGE_MATERIAL_TYPE_VALUES, VIDEO_MATERIAL_TYPE_VALUES } from '@/constants/materialTypes';
import { useAdSlotConfig } from './useAdSlotConfig';

/**
 * 创建默认的素材配置
 */
const createDefaultConfig = (): MaterialConfig => ({
  material_types: [],
  image_types: [],
  video_types: [],
  material_sizes: [],
  custom_sizes: '',
  video_duration_min: null,
  video_duration_max: null,
});

/**
 * 素材配置管理 composable
 */
export function useMaterialConfig(
  props: { modelValue: MaterialConfig | null; adSlotType: string },
  emit: (event: 'update:modelValue', value: MaterialConfig) => void
) {
  const localConfig = ref<MaterialConfig>(createDefaultConfig());
  const customSizeError = ref('');
  let isInternalUpdate = false;

  /**
   * 配置比较
   */
  const isConfigEqual = (a: MaterialConfig, b: MaterialConfig): boolean => {
    return (
      JSON.stringify(a.material_types || []) === JSON.stringify(b.material_types || []) &&
      JSON.stringify(a.image_types || []) === JSON.stringify(b.image_types || []) &&
      JSON.stringify(a.video_types || []) === JSON.stringify(b.video_types || []) &&
      JSON.stringify(a.material_sizes || []) === JSON.stringify(b.material_sizes || []) &&
      (a.custom_sizes || '') === (b.custom_sizes || '') &&
      a.video_duration_min === b.video_duration_min &&
      a.video_duration_max === b.video_duration_max
    );
  };

  /**
   * 重置配置
   */
  const resetConfig = () => {
    isInternalUpdate = true;
    localConfig.value = createDefaultConfig();
    emit('update:modelValue', { ...localConfig.value });
    nextTick(() => {
      isInternalUpdate = false;
    });
  };

  /**
   * 处理后端数据：将不在预定义选项中的尺寸提取到 custom_sizes
   */
  const processBackendData = (val: MaterialConfig): MaterialConfig => {
    const config = { ...val };
    const adSlotConfig = useAdSlotConfig(props.adSlotType);
    
    // 判断是否有图片类型的素材
    const hasImage = config.material_types?.some((t: string) =>
      IMAGE_MATERIAL_TYPE_VALUES.includes(t as any)
    );
    // 判断是否有视频类型的素材
    const hasVideo = config.material_types?.some((t: string) =>
      VIDEO_MATERIAL_TYPE_VALUES.includes(t as any)
    );
    
    // 收集所有预定义尺寸选项（图片和视频的合并）
    const allPredefinedSizes: string[] = [];
    if (hasImage && adSlotConfig.imageSizes) {
      adSlotConfig.imageSizes.forEach(size => {
        if (size !== '其他' && !allPredefinedSizes.includes(size)) {
          allPredefinedSizes.push(size);
        }
      });
    }
    if (hasVideo && adSlotConfig.videoSizes) {
      adSlotConfig.videoSizes.forEach(size => {
        if (!allPredefinedSizes.includes(size)) {
          allPredefinedSizes.push(size);
        }
      });
    }
    
    // 检查 material_sizes 中是否有不在预定义选项中的尺寸
    if (config.material_sizes && config.material_sizes.length > 0) {
      const customSizes: string[] = [];
      const standardSizes: string[] = [];
      
      config.material_sizes.forEach((size: string) => {
        if (size === '其他') {
          // 保留'其他'选项
          standardSizes.push(size);
        } else if (allPredefinedSizes.length > 0 && allPredefinedSizes.includes(size)) {
          // 在预定义选项中的尺寸
          standardSizes.push(size);
        } else {
          // 不在预定义选项中的尺寸，提取到 custom_sizes
          customSizes.push(size);
        }
      });
      
      // 如果有自定义尺寸，需要确保选中'其他'，并将这些尺寸放入 custom_sizes
      if (customSizes.length > 0) {
        if (!standardSizes.includes('其他')) {
          standardSizes.push('其他');
        }
        config.custom_sizes = customSizes.join(',');
      } else if (!standardSizes.includes('其他')) {
        // 如果没有自定义尺寸且不包含'其他'，清空 custom_sizes
        config.custom_sizes = '';
      }
      // 如果 standardSizes 包含'其他'但没有从 material_sizes 中提取到自定义尺寸，
      // 保留后端返回的 config.custom_sizes（如果有的话）
      
      config.material_sizes = standardSizes;
    }
    
    return config;
  };

  /**
   * 更新配置
   */
  const updateConfig = (val: MaterialConfig) => {
    isInternalUpdate = true;
    // 处理后端数据，将不在预定义选项中的尺寸提取到 custom_sizes
    const processedConfig = processBackendData(val);
    localConfig.value = processedConfig;
    nextTick(() => {
      isInternalUpdate = false;
    });
  };

  // 监听广告位类型变化，清空配置
  watch(
    () => props.adSlotType,
    (newType, oldType) => {
      if (oldType && newType && oldType !== newType) {
        resetConfig();
      }
    }
  );

  // 监听外部 modelValue 变化
  watch(
    () => props.modelValue,
    (val) => {
      if (isInternalUpdate) return;

      if (val) {
        // 使用深度比较避免不必要的更新
        if (!isConfigEqual(localConfig.value, val)) {
          updateConfig(val);
        }
      } else if (localConfig.value.material_types?.length > 0) {
        resetConfig();
      }
    },
    { immediate: true, deep: true }
  );

  // 监听内部配置变化，同步到外部
  watch(
    localConfig,
    (val) => {
      if (!isInternalUpdate) {
        isInternalUpdate = true;
        emit('update:modelValue', { ...val });
        nextTick(() => {
          isInternalUpdate = false;
        });
      }
    },
    { deep: true }
  );


  /**
   * 处理素材类型变化
   */
  const handleMaterialTypeChange = (
    hasImage: boolean,
    hasVideo: boolean,
    adSlotType: string
  ) => {
    if (adSlotType === 'feed') {
      // 信息流：图片和视频类型互斥
      if (hasImage) {
        // 选择图片类型时，移除视频类型并清空视频配置
        localConfig.value.material_types = localConfig.value.material_types?.filter(
          (t) => !VIDEO_MATERIAL_TYPE_VALUES.includes(t as any)
        ) || [];
        clearVideoConfig();
      }
      if (hasVideo) {
        // 选择视频类型时，移除图片类型并清空图片配置
        localConfig.value.material_types = localConfig.value.material_types?.filter(
          (t) => !IMAGE_MATERIAL_TYPE_VALUES.includes(t as any)
        ) || [];
        clearImageConfig();
      }
      // 清理未选中类型的配置
      if (!hasVideo) clearVideoConfig();
      if (!hasImage) clearImageConfig();
    } else {
      // 开屏、插屏：图片和视频互斥
      if (hasImage) clearVideoConfig();
      if (hasVideo) clearImageConfig();
      if (!hasVideo) clearVideoConfig();
      if (!hasImage) clearImageConfig();
    }
  };

  /**
   * 清空图片配置
   */
  const clearImageConfig = () => {
    localConfig.value.image_types = [];
  };

  /**
   * 清空视频配置
   */
  const clearVideoConfig = () => {
    localConfig.value.video_types = [];
    localConfig.value.video_duration_min = null;
    localConfig.value.video_duration_max = null;
  };

  /**
   * 处理自定义尺寸更新
   */
  const handleCustomSizesUpdate = (sizes: string[]) => {
    if (!sizes.includes('其他')) {
      localConfig.value.custom_sizes = '';
      customSizeError.value = '';
    }
  };

  /**
   * 验证自定义尺寸格式
   */
  const validateCustomSizes = () => {
    if (!localConfig.value.custom_sizes) {
      customSizeError.value = '';
      return;
    }

    const value = localConfig.value.custom_sizes.trim();
    // 支持：整数:整数、整数:小数（1-2位）、小数（1-2位）:整数、小数（1-2位）:小数（1-2位）
    const formatRegex = /^(\d+(\.\d{1,2})?):(\d+(\.\d{1,2})?)$/;
    
    // 如果是 banner 类型，支持两种格式：宽:高、宽*高dp/pt
    if (props.adSlotType === 'banner') {
      // 格式2: 宽*高dp、宽*高pt 或 宽*高dp/pt（例如 300*150dp、300*150pt 或 300*150dp/pt）
      // 支持：整数*整数dp、整数*整数pt、整数*整数dp/pt
      const format2Regex = /^(\d+)\*(\d+)(dp|pt|dp\/pt)$/;
      
      // 用逗号分割，验证每个尺寸
      const sizes = value.split(',').map(s => s.trim()).filter(s => s);
      
      // 验证每个尺寸，必须符合 formatRegex（宽:高）或 format2Regex（宽*高dp/pt）中的一种
      const isValid = sizes.every(size => {
        return formatRegex.test(size) || format2Regex.test(size);
      });
      
      if (!isValid) {
        customSizeError.value = '请按照规范输入正确的素材尺寸，格式为宽:高 或 宽*高dp/pt，多尺寸用英文逗号分隔';
        return;
      }
    } else {
      // 用逗号分割，验证每个尺寸
      const sizes = value.split(',').map(s => s.trim()).filter(s => s);
      for (const size of sizes) {
        if (!formatRegex.test(size)) {
          customSizeError.value = '请按照规范输入正确的素材尺寸，格式为宽:高';
          return;
        }
      }
    }

    customSizeError.value = '';
  };

  return {
    localConfig,
    customSizeError,
    handleMaterialTypeChange,
    validateCustomSizes,
    handleCustomSizesUpdate,
  };
}

export default useMaterialConfig;

