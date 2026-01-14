<template>
  <div class="custom-size-input">
    <el-input
      :model-value="modelValue"
      :placeholder="placeholder"
      class="custom-size-input__field"
      @update:model-value="handleChange"
      @blur="handleValidate"
    />
    <div v-if="error" class="custom-size-input__error">{{ error }}</div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';

const props = defineProps<{
  modelValue?: string;
  error?: string;
  adSlotType?: string;
}>();

const emit = defineEmits<{
  'update:modelValue': [value: string];
  validate: [];
}>();

// 根据广告位类型设置占位符
const placeholder = computed(() => {
  if (props.adSlotType === 'banner') {
    return '请输入素材尺寸，格式为宽:高 或 宽*高dp/pt，多尺寸用英文逗号分隔';
  }
  return '请输入素材尺寸，格式为宽:高，多尺寸用英文逗号分隔';
});

const handleChange = (value: string) => {
  emit('update:modelValue', value);
};

const handleValidate = () => {
  emit('validate');
};
</script>

<style scoped lang="scss">
.custom-size-input {
  margin-left: 120px;
  margin-bottom: 28px;
  width: calc(100% - 120px);
  &__field {
    width: 100%;
  }

  &__error {
    color: #f56c6c;
    font-size: 12px;
    margin-top: 4px;
  }
}
</style>

