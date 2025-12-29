<template>
  <el-form-item label="视频时长" prop="material_config.video_duration" required>
    <div class="video-duration-input">
      <el-input-number
        :model-value="min"
        :min="1"
        :max="30"
        class="video-duration-input__field"
        placeholder="最小值"
        @update:model-value="handleMinChange"
      />
      <span class="video-duration-input__unit">秒</span>
      <span class="video-duration-input__separator">至</span>
      <el-input-number
        :model-value="max"
        :min="1"
        :max="30"
        class="video-duration-input__field"
        placeholder="最大值"
        @update:model-value="handleMaxChange"
      />
      <span class="video-duration-input__unit">秒</span>
    </div>
  </el-form-item>
</template>

<script setup lang="ts">
const props = defineProps<{
  min?: number | null;
  max?: number | null;
}>();

const emit = defineEmits<{
  'update:min': [value: number | null];
  'update:max': [value: number | null];
}>();

const handleMinChange = (value: number | null) => {
  emit('update:min', value);
};

const handleMaxChange = (value: number | null) => {
  emit('update:max', value);
};
</script>

<style scoped lang="scss">
.video-duration-input {
  display: flex;
  align-items: center;
  gap: 8px;
  width: 100%;

  &__field {
    flex: 1;
  }

  &__unit {
    white-space: nowrap;
  }

  &__separator {
    white-space: nowrap;
  }
}
</style>

