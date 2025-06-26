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
      <div class="logo">
        <img src="../assets/image/logo.png" alt="" />
      </div>
      <div class="nav-title">聚浪引擎</div>

      <!-- 一级路由导航 -->
      <div class="primary-nav">
        <div
          v-for="route in primaryRoutes"
          :key="route.name"
          class="nav-item"
          :class="{ active: isActiveRoute(route.path) }"
          @click="navigateToRoute(route.path)"
        >
          <span class="nav-text">{{ route.meta?.title }}</span>
        </div>
      </div>
    </div>
    <div class="nav-right">
      <el-dropdown
        trigger="hover"
        placement="bottom-end"
        @command="handleMenuClick"
      >
        <div class="user-info">
          <span class="username">开发者姓名</span>
          <span class="user-email">zhuimi@zhuimi.com</span>
        </div>
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><InfoFilled /></el-icon>
              基础信息
            </el-dropdown-item>
            <el-dropdown-item command="team">
              <el-icon><UserFilled /></el-icon>
              团队管理
            </el-dropdown-item>
            <el-dropdown-item command="logout" divided>
              <el-icon><SwitchButton /></el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import {
  Menu,
  InfoFilled,
  UserFilled,
  SwitchButton,
} from '@element-plus/icons-vue';

// 定义事件
const emit = defineEmits(['toggle-side-nav', 'primary-route-change']);

const router = useRouter();
const route = useRoute();

// 获取一级路由
const primaryRoutes = computed(() => {
  return (
    router
      .getRoutes()
      .find((r) => r.path === '/')
      ?.children?.filter(
        (child) =>
          child.meta?.showInNav && child.children && child.children?.length > 0
      ) || []
  );
});

// 判断当前激活的路由
const isActiveRoute = (routePath: string) => {
  return route.path.startsWith(routePath);
};

// 导航到指定路由
const navigateToRoute = (routePath: string) => {
  router.push(routePath);
  emit('primary-route-change', routePath);
};

const toggleSideNav = () => {
  emit('toggle-side-nav');
};

// 处理下拉菜单点击事件
const handleMenuClick = (command: string) => {
  switch (command) {
    case 'profile':
      console.log('查看基础信息');
      // 这里可以添加路由跳转或弹窗逻辑
      break;
    case 'team':
      console.log('团队管理');
      // 这里可以添加路由跳转逻辑
      break;
    case 'logout':
      console.log('退出登录');
      // 这里可以添加登出逻辑
      break;
  }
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

  .logo {
    width: 40px;
    height: 40px;
    @include flex-center;
    margin-right: 10px;

    img {
      width: 100%;
    }
  }
}

.nav-title {
  font-size: 18px;
  font-weight: 600;
  color: $text-dark;
  margin-right: $spacing-xl;
}

.primary-nav {
  @include flex-center;
  gap: 0;
  margin-left: $spacing-xl;

  @include mobile {
    display: none;
  }

  .nav-item {
    @include flex-center;
    gap: $spacing-xs;
    padding: $spacing-medium $spacing-large;
    cursor: pointer;
    @include transition-smooth;
    color: $text-medium;
    font-size: 14px;
    font-weight: 500;
    position: relative;
    border-bottom: 3px solid transparent;
    margin-right: $spacing-medium;

    &:hover {
      color: $text-dark;
    }

    &.active {
      color: $primary-color;
      border-bottom-color: $primary-color;

      .nav-icon {
        color: $primary-color;
      }
    }

    .nav-icon {
      font-size: 16px;
    }
  }
}

.nav-right {
  @include flex-center;
  gap: $spacing-large;
}

.user-info {
  cursor: pointer;
  display: flex;
  flex-direction: column;
  gap: $spacing-xs;
  padding: $spacing-small $spacing-medium;
  @include transition-smooth;
  outline: none;
  border: none;

  &:hover {
    background: $bg-hover;
  }

  &:focus {
    outline: none;
    border: none;
    box-shadow: none;
  }
}

// 下拉菜单样式
:deep(.el-dropdown) {
  outline: none;

  &:focus {
    outline: none;
    border: none;
    box-shadow: none;
  }
}

// 下拉菜单项样式
:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: $spacing-small;

  .el-icon {
    font-size: 16px;
  }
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
