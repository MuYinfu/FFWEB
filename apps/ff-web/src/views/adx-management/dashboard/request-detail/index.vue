<template>
  <div class="request-detail">
    <div class="tab-header">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="SSP请求明细" name="ssp" />
        <el-tab-pane label="DSP请求明细" name="dsp" />
      </el-tabs>
    </div>

    <!-- 默认展示 SSP -->
    <SspRequestDetail v-if="activeTab === 'ssp'" />
    <DspRequestDetail v-if="activeTab === 'dsp'" />
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import SspRequestDetail from './SspRequestDetail.vue';
import DspRequestDetail from './DspRequestDetail.vue';

// 默认进入展示 SSP
const activeTab = ref<'ssp' | 'dsp'>('ssp');

function handleTabChange() {
  // 切换 tab 时由各自子组件按需加载数据（子组件 onMounted 或激活时已处理）
}
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.request-detail {
  background: $bg-white;
}

.tab-header {
  @include area-padding;
  @include border-bottom;
  :deep(.el-tabs__header) {
    margin-bottom: 0;
  }
  :deep(.el-tabs__item) {
    font-size: 15px;
    font-weight: 600;
  }
  :deep(.el-tabs__nav-wrap::after) {
    height: 1px;
  }
}
</style>
