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

<style scoped>
.auth-background {
  min-height: 100vh;
  background-image: url('@/assets/image/bg.png');
  background-size: cover;
  background-position: center;
  background-repeat: no-repeat;
  display: flex;
  align-items: center;
  justify-content: center;
}

.auth-container {
  width: 100%;
  border-radius: 12px;
  box-shadow: 0 8px 32px rgba(0, 0, 0, 0.1);
  backdrop-filter: blur(10px);
  box-sizing: border-box;
}
</style>
