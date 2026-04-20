<template>
  <div class="welcome-page">
    <div class="welcome-card">
      <el-icon class="welcome-icon" :size="56"><Promotion /></el-icon>
      <h1 class="welcome-title">欢迎使用智讯蜂巢</h1>
      <p class="welcome-desc">
        当前账号暂无业务菜单权限。若需使用应用管理、ADX 等功能，请联系企业管理员在「角色权限」中为您开通相应权限。
      </p>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Promotion } from '@element-plus/icons-vue';
</script>

<style scoped lang="scss">
.welcome-page {
  min-height: calc(100vh - #{$header-height} - 32px);
  @include flex-center-all;
  padding: $spacing-xl;
  box-sizing: border-box;
  background: linear-gradient(
    180deg,
    rgba(102, 126, 234, 0.06) 0%,
    $bg-light 40%
  );
}

.welcome-card {
  max-width: 520px;
  text-align: center;
  padding: $spacing-xxl $spacing-xl;
  background: $bg-white;
  border-radius: $border-radius-large;
  box-shadow: $shadow-medium;
}

.welcome-icon {
  color: $primary-color;
  margin-bottom: $spacing-large;
}

.welcome-title {
  margin: 0 0 $spacing-medium;
  font-size: 22px;
  font-weight: 600;
  color: $text-dark;
}

.welcome-desc {
  margin: 0;
  font-size: 15px;
  line-height: 1.7;
  color: $text-medium;
}
</style>
