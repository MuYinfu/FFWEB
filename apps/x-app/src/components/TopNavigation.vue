<template>
  <div class="top-navigation">
    <div class="nav-left">
      <el-button
        class="menu-toggle"
        :icon="Menu"
        @click="toggleSideNav"
        type="text"
        size="large"
      />
      <div class="nav-title">趣领智言</div>
    </div>
    <div class="nav-right">
      <div class="user-info">
        <span class="username">姓名</span>
        <span class="user-email">zhuimi@zhuimi.com</span>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Menu } from '@element-plus/icons-vue';

// 定义事件
const emit = defineEmits(['toggle-side-nav']);

const toggleSideNav = () => {
  emit('toggle-side-nav');
};
</script>

<style scoped lang="scss">
.top-navigation {
  height: $header-height;
  background: $bg-white;
  border-bottom: 1px solid $border-color;
  @include flex-center;
  justify-content: space-between;
  padding: 0 $spacing-xl;
  box-shadow: $shadow-light;
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  z-index: 1000;
  box-sizing: border-box;
}

.nav-left {
  @include flex-center;
}

.nav-title {
  font-size: 18px;
  font-weight: 600;
  color: $text-dark;
}

.nav-right {
  @include flex-center;
  gap: $spacing-large;
}

.user-info {
  display: flex;
  flex-direction: column;
  align-items: flex-end;
  gap: $spacing-xs;
}

.username {
  font-size: 14px;
  font-weight: 500;
  color: $text-dark;
}

.user-email {
  font-size: 12px;
  color: $text-secondary;
}

.menu-toggle {
  display: none;
  margin-right: $spacing-medium;
  color: $text-secondary;

  &:hover {
    color: $text-hover;
    background: $bg-hover;
  }
}

// 响应式设计
// 移动端显示汉堡菜单
@include mobile {
  .top-navigation {
    height: $mobile-header-height;
    padding: 0 $spacing-medium;
  }

  .menu-toggle {
    display: flex;
  }

  .nav-title {
    font-size: 16px;
  }

  .user-info {
    display: none;
  }

  .nav-right {
    gap: $spacing-small;
  }
}

// 超小屏幕
@include small-mobile {
  .top-navigation {
    padding: 0 $spacing-small;
  }

  .nav-title {
    font-size: 15px;
  }
}
</style>
