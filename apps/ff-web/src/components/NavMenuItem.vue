<template>
  <div class="nav-menu-item">
    <!-- 有子菜单的情况 -->
    <template v-if="hasChildren">
      <el-tooltip
        v-if="isCollapsed"
        :content="menu.meta?.title"
        placement="right"
        :disabled="!isCollapsed"
      >
        <div
          class="menu-item"
          :class="{
            active: isActive(menu.path),
            'parent-active': isParentActive(menu.path),
            'has-children': hasChildren,
            expanded: isExpanded,
          }"
          :style="{ paddingLeft: `${16 + level * 20}px` }"
          @click="toggleExpand"
        >
          <el-icon class="menu-icon">
            <component :is="menu.meta?.icon" />
          </el-icon>
          <span v-show="!isCollapsed" class="menu-text">
            {{ menu.meta?.title }}
          </span>
          <el-icon
            v-show="!isCollapsed"
            class="expand-icon"
            :class="{ rotated: isExpanded }"
          >
            <ArrowRight />
          </el-icon>
        </div>
      </el-tooltip>
      <div
        v-else
        class="menu-item"
        :class="{
          active: isActive(menu.path),
          'parent-active': isParentActive(menu.path),
          'has-children': hasChildren,
          expanded: isExpanded,
        }"
        :style="{ paddingLeft: `${16 + level * 20}px` }"
        @click="toggleExpand"
      >
        <el-icon class="menu-icon">
          <component :is="menu.meta?.icon" />
        </el-icon>
        <span v-show="!isCollapsed" class="menu-text">
          {{ menu.meta?.title }}
        </span>
        <el-icon
          v-show="!isCollapsed"
          class="expand-icon"
          :class="{ rotated: isExpanded }"
        >
          <ArrowRight />
        </el-icon>
      </div>

      <!-- 子菜单 -->
      <el-collapse-transition>
        <div v-show="isExpanded && !isCollapsed" class="sub-menu">
          <NavMenuItem
            v-for="child in children"
            :key="child.name"
            :menu="child as RouteRecordNormalized"
            :is-collapsed="isCollapsed"
            :level="level + 1"
          />
        </div>
      </el-collapse-transition>
    </template>

    <!-- 没有子菜单的情况 -->
    <template v-else>
      <el-tooltip
        v-if="isCollapsed"
        :content="menu.meta?.title"
        placement="right"
        :disabled="!isCollapsed"
      >
        <div
          class="menu-item"
          :class="{ active: isActive(menu.path) }"
          :style="{ paddingLeft: `${16 + level * 20}px` }"
          @click="navigateTo(menu.path)"
        >
          <el-icon class="menu-icon">
            <component :is="menu.meta?.icon" />
          </el-icon>
          <span v-show="!isCollapsed" class="menu-text">
            {{ menu.meta?.title }}
          </span>
        </div>
      </el-tooltip>
      <div
        v-else
        class="menu-item"
        :class="{ active: isActive(menu.path) }"
        :style="{ paddingLeft: `${16 + level * 20}px` }"
        @click="navigateTo(menu.path)"
      >
        <el-icon class="menu-icon">
          <component :is="menu.meta?.icon" />
        </el-icon>
        <span v-show="!isCollapsed" class="menu-text">
          {{ menu.meta?.title }}
        </span>
      </div>
    </template>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { useRouter, useRoute, type RouteRecordNormalized } from 'vue-router';
import { ArrowRight } from '@element-plus/icons-vue';
import { authManager } from '@/utils/auth';
import {
  canAccessRouteTree,
  getFirstAccessibleChildPath,
  isRouteVisibleInSideNav,
  normalizeRoleIdForNav,
} from '@/utils/route-permission';

interface Props {
  menu: RouteRecordNormalized;
  isCollapsed: boolean;
  level: number;
}

const props = defineProps<Props>();
const router = useRouter();
const route = useRoute();
const isExpanded = ref(false);
const userPermissions = computed(() => authManager.getUserInfo()?.permissions || []);
const userRoleId = computed(() =>
  normalizeRoleIdForNav(authManager.getUserInfo()?.role_id)
);

// 检查是否有子菜单
const hasChildren = computed(() => {
  return props.menu.children && props.menu.children.length > 0;
});

// 获取显示在导航中的子菜单
const children = computed(() => {
  if (!props.menu.children) return [];
  return props.menu.children.filter(
    (child) =>
      child.meta?.showInNav &&
      isRouteVisibleInSideNav(child) &&
      canAccessRouteTree(child, userPermissions.value, userRoleId.value)
  );
});

// 检查当前路由是否激活（只有最后一级路由才显示active样式）
const isActive = (path: string) => {
  // 如果有子菜单，则不显示active样式，只改变颜色
  if (hasChildren.value) {
    return false;
  }
  // 只有最后一级路由才显示完整的active样式
  return route.path === path;
};

// 检查父级路由是否应该有颜色变化
const isParentActive = (path: string) => {
  if (!hasChildren.value) {
    return false;
  }
  return route.path === path || route.path.startsWith(path + '/');
};

// 导航到指定路径
const navigateTo = (path: string) => {
  if (hasChildren.value) {
    // 如果有子菜单，导航到第一个子菜单
    const firstChildPath = getFirstAccessibleChildPath(
      props.menu,
      userPermissions.value,
      userRoleId.value
    );
    if (firstChildPath) {
      router.push(firstChildPath);
    }
  } else {
    router.push(path);
  }
};

// 切换展开状态
const toggleExpand = () => {
  if (hasChildren.value && !props.isCollapsed) {
    isExpanded.value = !isExpanded.value;
  } else if (hasChildren.value && props.isCollapsed) {
    // 折叠状态下点击有子菜单的项目，导航到第一个子菜单
    navigateTo(props.menu.path);
  }
};

// 监听路由变化，自动展开包含当前路由的菜单
const checkAndExpand = () => {
  if (hasChildren.value) {
    const isCurrentMenuActive = children.value.some(
      (child) =>
        route.path === child.path || route.path.startsWith(child.path + '/')
    );
    if (isCurrentMenuActive) {
      isExpanded.value = true;
    }
  }
};

// 初始化时检查
checkAndExpand();

// 监听路由变化
watch(() => route.path, checkAndExpand);
</script>

<style scoped lang="scss">
.nav-menu-item {
  .menu-item {
    height: $menu-item-height;
    display: flex;
    align-items: center;
    cursor: pointer;
    @include transition-smooth;
    position: relative;
    color: rgba(0, 0, 0, 0.65);

    &:hover {
      background: $bg-hover;
    }

    &.active {
      background: rgba(102, 126, 234, 0.15);
      color: #2196F3;
      position: relative;

      &::before {
        content: '';
        position: absolute;
        left: 0;
        top: 0;
        bottom: 0;
        width: 3px;
        background: #2196F3;
      }

      .menu-icon {
        color: $primary-color;
      }
    }

    &.parent-active {
      color: $primary-color;

      .menu-icon {
        color: $primary-color;
      }
    }

    &.has-children {
      .expand-icon {
        margin-left: auto;
        margin-right: 16px;
        transition: transform 0.3s ease;

        &.rotated {
          transform: rotate(90deg);
        }
      }
    }
  }

  .menu-icon {
    font-size: $icon-size;
    min-width: $icon-size;
    margin-right: $spacing-medium;
  }

  .menu-text {
    font-size: 14px;
    font-weight: 500;
    white-space: nowrap;
    flex: 1;
  }

  .sub-menu {
    .menu-item {
      &:hover {
        background: $bg-hover;
      }

      &.active {
        background: rgba(102, 126, 234, 0.15);
        color: $primary-color;
        position: relative;

        &::before {
          content: '';
          position: absolute;
          left: 0;
          top: 0;
          bottom: 0;
          width: 3px;
          background: $primary-color;
        }

        .menu-icon {
          color: $primary-color;
        }
      }
    }
  }
}

// 折叠状态下的样式
.side-navigation.collapsed {
  .nav-menu-item {
    .menu-item {
      justify-content: center;
      padding: 0 !important;

      .menu-icon {
        margin-right: 0;
      }
    }

    .menu-text,
    .expand-icon {
      display: none;
    }
  }
}
</style>
