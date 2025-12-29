<template>
  <el-form-item label="视频类型" prop="material_config.video_types" required>
    <el-checkbox-group :model-value="modelValue" @update:model-value="handleChange">
      <el-checkbox v-for="type in VIDEO_TYPES" :key="type" :label="type" />
    </el-checkbox-group>
  </el-form-item>
</template>

<script setup lang="ts">
const VIDEO_TYPES = ['MP4', 'MOV', 'AVI', 'MKV'] as const;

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

