<template>
  <div class="material-config-form">
    <!-- 素材类型选择 -->
    <el-form-item label="素材类型" prop="material_config.material_types" required>
      <el-checkbox-group v-model="localConfig.material_types" @change="handleMaterialTypeChange">
        <el-checkbox
          v-for="type in materialTypeOptions"
          :key="type.value"
          :label="type.value"
          :disabled="type.disabled"
        >
          {{ type.name }}
        </el-checkbox>
      </el-checkbox-group>
    </el-form-item>

    <!-- 图片类型配置 -->
    <template v-if="shouldShowImageConfig">
      <ImageTypeSelector v-model="localConfig.image_types" />
      <MaterialSizeSelector
        v-model="localConfig.material_sizes"
        :sizes="imageSizeOptions"
        :show-custom="showCustomSize"
        @update:customSizes="handleCustomSizesUpdate"
      />
      <CustomSizeInput
        v-if="localConfig.material_sizes?.includes('其他')"
        v-model="localConfig.custom_material_sizes"
        :error="customSizeError"
        :ad-slot-type="adSlotType"
        @validate="validateCustomSizes"
      />
    </template>

    <!-- 视频类型配置 -->
    <template v-if="shouldShowVideoConfig">
      <VideoTypeSelector v-model="localConfig.video_types" />
      <MaterialSizeSelector
        v-model="localConfig.material_sizes"
        :sizes="videoSizeOptions"
      />
      <VideoDurationInput
        v-model:min="localConfig.video_duration_min"
        v-model:max="localConfig.video_duration_max"
      />
    </template>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import type { SspMaterialConfig } from '@/api/adslot';
import {
  FEED_MATERIAL_TYPES,
  IMAGE_MATERIAL_TYPE_VALUES,
  VIDEO_MATERIAL_TYPE_VALUES,
} from '@/constants/materialTypes';
import { useSspMaterialConfig } from './composables/useSspMaterialConfig.ts';
import { useSspAdSlotConfig } from './composables/useAdSlotConfig.ts';
import ImageTypeSelector from '../../../dsp-media/ad-management/components/components/ImageTypeSelector.vue';
import VideoTypeSelector from '../../../dsp-media/ad-management/components/components/VideoTypeSelector.vue';
import MaterialSizeSelector from '../../../dsp-media/ad-management/components/components/MaterialSizeSelector.vue';
import CustomSizeInput from '../../../dsp-media/ad-management/components/components/CustomSizeInput.vue';
import VideoDurationInput from '../../../dsp-media/ad-management/components/components/VideoDurationInput.vue';

const props = defineProps<{
  modelValue: SspMaterialConfig | null;
  adSlotType: string;
  isEditMode?: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: SspMaterialConfig];
}>();

// 使用 composable 管理配置状态和双向绑定
const {
  localConfig,
  customSizeError,
  handleMaterialTypeChange: baseHandleMaterialTypeChange,
  validateCustomSizes,
  handleCustomSizesUpdate,
} = useSspMaterialConfig(props, emit);

// 获取广告位类型配置
const adSlotConfig = computed(() => useSspAdSlotConfig(props.adSlotType));

// 素材类型选项（带禁用状态）
const materialTypeOptions = computed(() => {
  const config = adSlotConfig.value;
  if (!config.materialTypes) return [];

  return config.materialTypes.map((type: string | { value: string; name: string }) => {
    if (typeof type === 'string') {
      return {
        value: type,
        name: getMaterialTypeName(type),
        disabled: false,
      };
    }
    return {
      ...type,
      disabled: computeMaterialTypeDisabled(type.value),
    };
  });
});

// 计算素材类型的禁用状态
const computeMaterialTypeDisabled = (typeValue: string): boolean => {
  // three_image_text 始终禁用
  if (typeValue === 'three_image_text') {
    return true;
  }
  if (props.adSlotType === 'feed') {
    const isImageType = IMAGE_MATERIAL_TYPE_VALUES.includes(typeValue as any);
    return isImageType ? hasVideo.value : hasImage.value;
  }
  // 开屏、插屏：图片和视频互斥
  if (props.adSlotType === 'splash' || props.adSlotType === 'interstitial') {
    const isImageType = typeValue === 'single_image';
    return isImageType ? hasVideo.value : hasImage.value;
  }
  return false;
};

// 获取素材类型名称
const getMaterialTypeName = (value: string): string => {
  if (value === 'single_image') return '单图';
  if (value === 'video') return '视频';
  const feedType = FEED_MATERIAL_TYPES.find((t) => t.value === value);
  return feedType?.name || value;
};

// 图片/视频状态计算
const hasImage = computed(() => {
  return localConfig.value.material_types?.some((t: string) =>
    IMAGE_MATERIAL_TYPE_VALUES.includes(t as any)
  );
});

const hasVideo = computed(() => {
  return localConfig.value.material_types?.some((t: string) =>
    VIDEO_MATERIAL_TYPE_VALUES.includes(t as any)
  );
});

// 是否显示图片配置
const shouldShowImageConfig = computed(() => {
  const config = adSlotConfig.value;
  if (config.materialType === 'image-only') return true;
  if (config.materialType === 'both' && hasImage.value) return true;
  return false;
});

// 是否显示视频配置
const shouldShowVideoConfig = computed(() => {
  const config = adSlotConfig.value;
  if (config.materialType === 'video-only') return true;
  if (config.materialType === 'both' && hasVideo.value) return true;
  return false;
});

// 图片尺寸选项（信息流需要根据素材类型动态获取）
const imageSizeOptions = computed(() => {
  const config = adSlotConfig.value;
  if (props.adSlotType === 'feed' && config.getImageSizes) {
    return config.getImageSizes(localConfig.value.material_types || []);
  }
  return config.imageSizes || [];
});

// 视频尺寸选项
const videoSizeOptions = computed(() => {
  return adSlotConfig.value.videoSizes || [];
});

// 是否显示自定义尺寸
const showCustomSize = computed(() => {
  return adSlotConfig.value.allowCustomSize ?? false;
});

// 处理素材类型变化（增强版）
const handleMaterialTypeChange = () => {
  baseHandleMaterialTypeChange(hasImage.value, hasVideo.value, props.adSlotType);
};

// 暴露给父组件的方法和状态
defineExpose({
  customSizeError,
  validateCustomSizes,
});
</script>


