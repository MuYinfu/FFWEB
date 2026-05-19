<template>
  <div
    class="main-layout"
    :class="{
      collapsed: sideNavCollapsed && !hideSideNav,
      mobile: isMobile,
      'no-sidebar': hideSideNav,
    }"
  >
    <TopNavigation
      @toggle-side-nav="handleToggleSideNav"
      @primary-route-change="handlePrimaryRouteChange"
    />
    <SideNavigation v-if="!hideSideNav" ref="sideNavRef" />
    <div class="main-content">
      <!--      <div class="content-header">-->
      <!--        <div class="breadcrumb">-->
      <!--          <span class="breadcrumb-item">{{ currentPageTitle }}</span>-->
      <!--        </div>-->
      <!--      </div>-->
      <div class="content-body">
        <router-view />
      </div>
    </div>
    <!-- 移动端遮罩层 -->
    <div
      v-if="isMobile && !sideNavCollapsed && !hideSideNav"
      class="mobile-overlay"
      @click="handleCloseSideNav"
    ></div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, onUnmounted } from 'vue';
import { useRoute } from 'vue-router';
import TopNavigation from './TopNavigation.vue';
import SideNavigation from './SideNavigation.vue';

const route = useRoute();

/** 欢迎页、SSP 顶栏单页模块：无左侧菜单；/ssp-media 子页走侧栏 */
const hideSideNav = computed(
  () =>
    route.path === '/welcome' ||
    route.name === 'Welcome' ||
    (/^\/ssp-/.test(route.path) && !route.path.startsWith('/ssp-media'))
);

const sideNavRef = ref();
const isMobile = ref(false);
const isTablet = ref(false);

// 检测屏幕尺寸
const checkScreenSize = () => {
  const width = window.innerWidth;
  isMobile.value = width < 768;
  isTablet.value = width >= 768 && width < 1024;

  // 移动端自动收起侧边栏
  if (isMobile.value && sideNavRef.value) {
    sideNavRef.value.setCollapsed(true);
  }
};

const sideNavCollapsed = computed(() => {
  return sideNavRef.value?.isCollapsed || false;
});

// 动态获取当前页面标题
// const currentPageTitle = computed(() => {
//   return route.meta?.title || '页面';
// });

const handleToggleSideNav = () => {
  if (hideSideNav.value || !sideNavRef.value) {
    return;
  }
  sideNavRef.value.setCollapsed(!sideNavRef.value.isCollapsed);
};

const handleCloseSideNav = () => {
  if (sideNavRef.value && isMobile.value) {
    sideNavRef.value.setCollapsed(true);
  }
};

const handlePrimaryRouteChange = (routePath: string) => {
  // 当一级路由改变时，可以在这里添加额外的逻辑
  console.log('Primary route changed to:', routePath);
};

onMounted(() => {
  checkScreenSize();
  window.addEventListener('resize', checkScreenSize);
});

onUnmounted(() => {
  window.removeEventListener('resize', checkScreenSize);
});
</script>

<style scoped lang="scss">
.main-layout {
  min-height: 100vh;
  background: $bg-light;
  padding-left: $sidebar-width;
  padding-top: $header-height;
  box-sizing: border-box;
  @include transition-smooth;

  &.collapsed {
    padding-left: $sidebar-collapsed-width;
  }

  &.no-sidebar {
    padding-left: 0;

    &.collapsed {
      padding-left: 0;
    }
  }
}

.main-content {
  @include transition-smooth;
  height: calc(100vh - #{$header-height});
}

.content-header {
  height: $content-header-height;
  background: $bg-white;
  border-bottom: 1px solid $border-color;
  @include flex-center;
  padding: 0 $spacing-large;
}

.breadcrumb {
  @include flex-center;
}

.breadcrumb-item {
  font-size: 14px;
  color: $text-light;
  font-weight: 500;
}

.content-body {
  padding: $spacing-large;
  // height: 100%;
}

// 响应式设计
// 平板端
@include tablet {
  .content-header {
    padding: 0 $spacing-medium;
  }

  .content-body {
    padding: $spacing-medium;
  }
}

// 移动端
@include mobile {
  .main-layout {
    padding-left: 0;
    padding-top: $mobile-header-height;

    &.collapsed {
      padding-left: 0;
    }
  }

  .main-content {
    height: calc(100vh - #{$mobile-header-height});
  }

  .content-header {
    height: 48px;
    padding: 0 $spacing-small;
  }

  .breadcrumb-item {
    font-size: 13px;
  }

  .content-body {
    padding: $spacing-small;
  }
}

// 超小屏幕
@include small-mobile {
  .content-header {
    padding: 0 $spacing-xs;
  }

  .content-body {
    padding: $spacing-xs;
  }
}

// 移动端遮罩层
.mobile-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  z-index: 999;
  display: none;

  @include mobile {
    display: block;
  }
}
</style>
