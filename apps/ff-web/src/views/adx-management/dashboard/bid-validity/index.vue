<template>
  <div class="adx-page">
    <div class="page-header">
      <h2 class="page-title">竞价有效性</h2>
      <p class="page-desc">评估竞价过程的有效性与质量。</p>
    </div>
    <div class="page-content">此页面内容待接入图表与数据查询。</div>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;
.adx-page {
  padding: $spacing-xl;
  background: $bg-white;
  border-radius: $border-radius-xs;
}
.page-header {
  margin-bottom: $spacing-xl;
  .page-title {
    margin: 0;
    font-size: 20px;
    font-weight: 600;
    color: $text-dark;
  }
  .page-desc {
    margin: $spacing-tiny 0 0;
    color: $text-medium;
    font-size: 14px;
  }
}
</style>

