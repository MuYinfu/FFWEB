<template>
  <div class="side-navigation" :class="{ collapsed: isCollapsed }">
    <div class="nav-menu">
      <template v-for="menu in navMenus" :key="menu.name">
        <el-tooltip
          v-if="isCollapsed"
          :content="menu.meta?.title"
          placement="right"
          :disabled="!isCollapsed"
        >
          <div
            class="menu-item"
            :class="{ active: isActive(menu.path) }"
            @click="navigateTo(menu.path)"
          >
            <el-icon class="menu-icon">
              <component :is="menu.meta?.icon" />
            </el-icon>
            <span v-show="!isCollapsed" class="menu-text">{{
              menu.meta?.title
            }}</span>
          </div>
        </el-tooltip>
        <div
          v-else
          class="menu-item"
          :class="{ active: isActive(menu.path) }"
          @click="navigateTo(menu.path)"
        >
          <el-icon class="menu-icon">
            <component :is="menu.meta?.icon" />
          </el-icon>
          <span v-show="!isCollapsed" class="menu-text">{{
            menu.meta?.title
          }}</span>
        </div>
      </template>
    </div>
    <div class="nav-footer">
      <el-button
        :icon="isCollapsed ? Expand : Fold"
        @click="toggleCollapse"
        type="text"
        class="collapse-btn"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { Fold, Expand } from '@element-plus/icons-vue';

const router = useRouter();
const route = useRoute();
const isCollapsed = ref(false);

// 从路由配置中获取导航菜单
const navMenus = computed(() => {
  const mainRoute = router.getRoutes().find((r) => r.path === '/');
  if (mainRoute && mainRoute.children) {
    return mainRoute.children.filter((child) => child.meta?.showInNav);
  }
  return [];
});

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const setCollapsed = (collapsed: boolean) => {
  isCollapsed.value = collapsed;
};

const navigateTo = (path: string) => {
  router.push(path);
};

const isActive = (path: string) => {
  return route.path === path;
};

defineExpose({
  isCollapsed,
  setCollapsed,
});
</script>

<style scoped lang="scss">

.side-navigation {
  width: $sidebar-width;
  height: calc(100vh - #{$header-height});
  background: $bg-white;
  border-right: 1px solid $border-color;
  position: fixed;
  left: 0;
  top: $header-height;
  z-index: 999;
  transition: width 0.3s ease;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  &.collapsed {
    width: $sidebar-collapsed-width;
  }
}

.nav-menu {
  flex: 1;
  background: $bg-white;
}

.nav-footer {
  height: $nav-footer-height;
  @include flex-center;
  padding: 0 $spacing-large;
  border-top: 1px solid $border-light;
  background: $bg-white;
}

.collapse-btn {
  color: $text-secondary;
  font-size: 16px;

  &:hover {
    color: $text-dark;
    background: $bg-hover;
  }
}

.menu-item {
  height: $menu-item-height;
  display: flex;
  align-items: center;
  padding: $spacing-small $spacing-large;
  cursor: pointer;
  @include transition-smooth;
  position: relative;
  color: $text-primary;

  &:hover {
    background: $bg-hover;
  }

  &.active {
    background: $bg-active;
    color: $primary-color;

    &::before {
      content: '';
      position: absolute;
      left: 0;
      top: 0;
      bottom: 0;
      width: $active-border-width;
      background: $primary-color;
    }
  }
}

.menu-icon {
  font-size: $icon-size;
  min-width: $icon-size;
}

.menu-text {
  margin-left: $spacing-medium;
  font-size: 14px;
  font-weight: 500;
  white-space: nowrap;
}

.side-navigation.collapsed {
  .menu-item {
    justify-content: center;
    padding: 0;
  }

  .menu-text {
    display: none;
  }

  .nav-footer {
    justify-content: center;
    padding: 0;
  }
}

// 响应式设计
// 平板端自动收起
@include tablet {
  .side-navigation {
    width: $sidebar-collapsed-width;
  }
}

// 移动端样式
@include mobile {
  .side-navigation {
    position: fixed;
    top: $mobile-header-height;
    left: 0;
    height: calc(100vh - #{$mobile-header-height});
    width: $sidebar-mobile-width;
    z-index: 1000;
    transform: translateX(-100%);
    transition: transform 0.3s ease;
    box-shadow: 2px 0 8px rgba(0, 0, 0, 0.15);

    &:not(.collapsed) {
      transform: translateX(0);

      &::before {
        content: '';
        position: fixed;
        top: 0;
        left: 0;
        right: 0;
        bottom: 0;
        background: rgba(0, 0, 0, 0.5);
        z-index: -1;
      }
    }

    &.collapsed {
      width: $sidebar-mobile-width;
      transform: translateX(-100%);
    }
  }
}
</style>
