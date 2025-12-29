<template>
  <el-form-item label="图片类型" prop="material_config.image_types" required>
    <el-checkbox-group :model-value="modelValue" @update:model-value="handleChange">
      <el-checkbox v-for="type in IMAGE_TYPES" :key="type" :label="type" />
    </el-checkbox-group>
  </el-form-item>
</template>

<script setup lang="ts">
const IMAGE_TYPES = ['JPG', 'PNG', 'GIF', 'JPEG'] as const;

const props = defineProps<{
  modelValue?: string[];
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string[]];
}>();

const handleChange = (value: string[]) => {
  emit('update:modelValue', value);
};
</script>

