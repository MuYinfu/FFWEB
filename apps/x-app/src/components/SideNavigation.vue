<template>
  <div class="side-navigation" :class="{ collapsed: isCollapsed }">
    <div class="nav-menu">
      <NavMenuItem
        v-for="menu in navMenus"
        :key="menu.name"
        :menu="menu as RouteRecordNormalized"
        :is-collapsed="isCollapsed"
        :level="0"
      />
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
import { type RouteRecordNormalized, useRouter, useRoute } from 'vue-router';
import { Fold, Expand } from '@element-plus/icons-vue';
import NavMenuItem from './NavMenuItem.vue';

const router = useRouter();
const route = useRoute();
const isCollapsed = ref(false);

// 获取当前激活的一级路由
const currentPrimaryRoute = computed(() => {
  const mainRoute = router.getRoutes().find((r) => r.path === '/');
  if (mainRoute && mainRoute.children) {
    return mainRoute.children.find(child => 
      child.meta?.showInNav && 
      child.children && child.children?.length > 0 && 
      route.path.startsWith(child.path)
    );
  }
  return null;
});

// 从当前一级路由获取二三级菜单
const navMenus = computed(() => {
  if (currentPrimaryRoute.value && currentPrimaryRoute.value.children) {
    return currentPrimaryRoute.value.children.filter((child) => child.meta?.showInNav);
  }
  return [];
});

const toggleCollapse = () => {
  isCollapsed.value = !isCollapsed.value;
};

const setCollapsed = (collapsed: boolean) => {
  isCollapsed.value = collapsed;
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

.side-navigation.collapsed {
  .nav-footer {
    justify-content: center;
    padding: 0;
  }
}

// 响应式设计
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
