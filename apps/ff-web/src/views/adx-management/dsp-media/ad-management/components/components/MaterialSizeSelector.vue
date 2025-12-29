<template>
  <el-form-item label="素材尺寸" prop="material_config.material_sizes" required>
    <el-checkbox-group :model-value="modelValue" @update:model-value="handleChange">
      <el-checkbox v-for="size in sizes" :key="size" :label="size" />
    </el-checkbox-group>
  </el-form-item>
</template>

<script setup lang="ts">
const props = defineProps<{
  modelValue?: string[];
  sizes: string[];
  showCustom?: boolean;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string[]];
  'update:customSizes': [value: string[]];
}>();

const handleChange = (value: string[]) => {
  emit('update:modelValue', value);
  // 如果包含"其他"，触发自定义尺寸更新事件
  if (props.showCustom) {
    emit('update:customSizes', value);
  }
};
</script>

