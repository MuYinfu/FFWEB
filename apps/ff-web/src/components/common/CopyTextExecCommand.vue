<script setup lang="ts">
import { copyTextExecCommand } from '@/utils/copyTextExecCommand';

const props = withDefaults(
  defineProps<{
    /** 要复制到剪贴板的文本 */
    text: string;
    /** 包裹插槽的根元素标签 */
    tag?: keyof HTMLElementTagNameMap;
  }>(),
  { tag: 'span' }
);

const emit = defineEmits<{
  success: [];
  error: [];
}>();

function activate() {
  if (copyTextExecCommand(props.text)) emit('success');
  else emit('error');
}
</script>

<template>
  <component
    :is="tag"
    class="copy-text-exec-command"
    role="button"
    tabindex="0"
    @click="activate"
    @keydown.enter.prevent="activate"
    @keydown.space.prevent="activate"
  >
    <slot />
  </component>
</template>

<style scoped lang="scss">
.copy-text-exec-command {
  cursor: pointer;
  outline: none;
}
</style>
