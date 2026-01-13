import { ref, watch, nextTick } from 'vue';
import type { SspMaterialConfig } from '@/api/adslot';
import { IMAGE_MATERIAL_TYPE_VALUES, VIDEO_MATERIAL_TYPE_VALUES } from '@/constants/materialTypes';

/**
 * 创建默认的SSP素材配置
 */
const createDefaultConfig = (): SspMaterialConfig => ({
  material_types: [],
  image_types: [],
  video_types: [],
  material_sizes: [],
  custom_material_sizes: '',
  video_duration_min: null,
  video_duration_max: null,
});

/**
 * SSP素材配置管理 composable
 */
export function useSspMaterialConfig(
  props: { modelValue: SspMaterialConfig | null; adSlotType: string },
  emit: (event: 'update:modelValue', value: SspMaterialConfig) => void
) {
  const localConfig = ref<SspMaterialConfig>(createDefaultConfig());
  const customSizeError = ref('');
  let isInternalUpdate = false;

  /**
   * 配置比较
   */
  const isConfigEqual = (a: SspMaterialConfig, b: SspMaterialConfig): boolean => {
    return (
      JSON.stringify(a.material_types || []) === JSON.stringify(b.material_types || []) &&
      JSON.stringify(a.image_types || []) === JSON.stringify(b.image_types || []) &&
      JSON.stringify(a.video_types || []) === JSON.stringify(b.video_types || []) &&
      JSON.stringify(a.material_sizes || []) === JSON.stringify(b.material_sizes || []) &&
      (a.custom_material_sizes || '') === (b.custom_material_sizes || '') &&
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
   * 更新配置
   */
  const updateConfig = (val: SspMaterialConfig) => {
    isInternalUpdate = true;
    localConfig.value = { ...val };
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
    localConfig.value.material_sizes = [];
    localConfig.value.custom_material_sizes = '';
  };

  /**
   * 清空视频配置
   */
  const clearVideoConfig = () => {
    localConfig.value.video_types = [];
    localConfig.value.material_sizes = [];
    localConfig.value.video_duration_min = null;
    localConfig.value.video_duration_max = null;
  };

  /**
   * 处理自定义尺寸更新
   */
  const handleCustomSizesUpdate = (sizes: string[]) => {
    if (!sizes.includes('其他')) {
      localConfig.value.custom_material_sizes = '';
      customSizeError.value = '';
    }
  };

  const validateCustomSizes = () => {
    if (!localConfig.value.custom_material_sizes) {
      customSizeError.value = '';
      return;
    }

    const value = localConfig.value.custom_material_sizes.trim();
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

export default useSspMaterialConfig;

