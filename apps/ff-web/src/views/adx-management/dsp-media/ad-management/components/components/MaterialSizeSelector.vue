<template>
  <el-form-item
    label="素材尺寸"
    prop="material_config.material_sizes"
    required
    :class="{ 'material-size-selector--has-custom': hasCustomSelected }"
  >
    <el-checkbox-group :model-value="modelValue" @update:model-value="handleChange">
      <el-checkbox v-for="size in sizes" :key="size" :label="size" />
    </el-checkbox-group>
  </el-form-item>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  modelValue?: string[];
  sizes: string[];
  showCustom?: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string[]];
  'update:customSizes': [value: string[]];
}>();

// 判断是否选中了"其他"
const hasCustomSelected = computed(() => {
  console.log('props.modelValue',props.modelValue);
  console.log('props.modelValue?.includes("其他")',props.modelValue?.includes('其他'));
  return props.modelValue?.includes('其他') ?? false;
});

const handleChange = (value: string[]) => {
  emit('update:modelValue', value);
  // 如果包含"其他"，触发自定义尺寸更新事件
  if (props.showCustom) {
    emit('update:customSizes', value);
  }
};
</script>

<style scoped lang="scss">
// 默认情况下，margin-bottom 为 28px
:deep(.el-form-item) {
  margin-bottom: 28px;
}

// 当选中"其他"时，margin-bottom 为 8px
.material-size-selector--has-custom {
  margin-bottom: 8px!important;
}
</style>
