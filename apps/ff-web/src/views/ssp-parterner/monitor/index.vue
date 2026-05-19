<template>
  <div class="ssp-monitor-placeholder">
    <div class="ssp-monitor-placeholder__inner">
      <p class="ssp-monitor-placeholder__title">敬请期待！</p>
    </div>
  </div>
</template>

<script setup lang="ts"></script>

<style scoped lang="scss">
@use '@/styles/variables' as *;

.ssp-monitor-placeholder {
  padding: $spacing-large $spacing-xl;
  min-height: calc(100vh - 64px);
  display: flex;
  align-items: flex-start;
  justify-content: center;
  box-sizing: border-box;
}

.ssp-monitor-placeholder__inner {
  text-align: center;
  max-width: 480px;
}

.ssp-monitor-placeholder__title {
  margin-top: 60px;
  font-size: 22px;
  font-weight: 600;
  color: $text-dark;
}
</style>
