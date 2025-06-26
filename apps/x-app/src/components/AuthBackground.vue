<template>
  <div class="auth-background">
    <div class="auth-container">
      <slot />
    </div>
  </div>
</template>

<script setup lang="ts">
// 认证页面背景容器组件
// 用于登录、注册、找回密码等页面
</script>

<style scoped lang="scss">

.auth-background {
  @include flex-center-all;
  width: 100%;
  height: 100vh;
  background-image: url('@/assets/image/auth-bg.jpg');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
}

.auth-container {
  width: 100%;
  border-radius: $border-radius-small;
  box-shadow: $shadow-medium;
  backdrop-filter: $blur-light;
  background: rgba(255, 255, 255, 0.95);
}
</style>
