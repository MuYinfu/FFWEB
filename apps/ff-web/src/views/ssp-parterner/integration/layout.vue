<template>
  <div class="ssp-integration-layout">
    <p class="ssp-integration-layout__title">聚浪引擎广告对接文档</p>
    <el-button type="primary" @click="openDoc">查看文档</el-button>
  </div>
</template>

<script setup lang="ts">
import { ElButton } from 'element-plus';

const openDoc = () => {
  window.open('https://dreametech.feishu.cn/docx/EfaTd5U9jocQBtxhcnkclsDZnJ3', '_blank');
};

</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;

.ssp-integration-layout {
  padding: $spacing-large $spacing-xl;
  min-height: calc(100vh - 64px);
}
.ssp-integration-layout__title {
  font-size: 22px;
  font-weight: 600;
  color: $text-dark;
  margin-bottom: $spacing-medium;
}
</style>
