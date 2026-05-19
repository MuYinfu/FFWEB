<template>
  <div class="ssp-media-layout">
    <div class="ssp-media-layout__tabs">
      <router-link
        to="/ssp-media/info"
        class="ssp-media-layout__tab"
        active-class="is-active"
      >
        媒体列表
      </router-link>
      <router-link
        to="/ssp-media/adslot"
        class="ssp-media-layout__tab"
        active-class="is-active"
      >
        广告位管理
      </router-link>
    </div>
    <div v-if="isMediaInfo" class="ssp-media-layout__crumb">
      <span class="muted">媒体信息</span>
      <span class="sep">/</span>
      <span>媒体列表</span>
    </div>
    <router-view />
  </div>
</template>

<script setup lang="ts">
import { computed } from 'vue';
import { useRoute } from 'vue-router';

const route = useRoute();
const isMediaInfo = computed(() => route.path.startsWith('/ssp-media/info'));
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;

.ssp-media-layout {
  padding: $spacing-large $spacing-xl;
  min-height: calc(100vh - 64px);
}

.ssp-media-layout__tabs {
  display: flex;
  gap: $spacing-medium;
  margin-bottom: $spacing-medium;
  border-bottom: 1px solid #ebeef5;
  padding-bottom: $spacing-small;
}

.ssp-media-layout__tab {
  padding: 8px 16px;
  border-radius: 4px 4px 0 0;
  color: $text-medium;
  text-decoration: none;
  font-size: 14px;
  font-weight: 500;
  &.is-active {
    color: $primary-color;
    background: rgba(64, 158, 255, 0.08);
  }
  &:hover:not(.is-active) {
    color: $text-dark;
  }
}

.ssp-media-layout__crumb {
  font-size: 13px;
  color: $text-medium;
  margin-bottom: $spacing-medium;
  .muted {
    color: #909399;
  }
  .sep {
    margin: 0 6px;
    color: #c0c4cc;
  }
}
</style>
