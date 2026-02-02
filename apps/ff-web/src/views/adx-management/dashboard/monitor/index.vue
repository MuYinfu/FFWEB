<template>
  <div class="response-monitor">
    <div class="tab-header">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="SSP监控" name="ssp" />
        <el-tab-pane label="DSP监控" name="dsp" />
      </el-tabs>
    </div>
    <div v-if="activeTab === 'ssp'">
      <SspMonitor />
    </div>
    <div v-if="activeTab === 'dsp'">
      <DspMonitor />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import SspMonitor from './SspMonitor.vue';
import DspMonitor from './DspMonitor.vue';

const activeTab = ref<'ssp' | 'dsp'>('ssp');

function handleTabChange(name: string) {
  activeTab.value = name as 'ssp' | 'dsp';
}
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.response-monitor {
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

.filter-area {
  @include area-padding;
  @include border-bottom;
  .filter-controls {
    display: flex;
    gap: $spacing-medium;
    flex-wrap: wrap;
    .filter-item {
      display: flex;
      align-items: center;
      gap: $spacing-xs;
      width: 280px;
      .filter-label {
        white-space: nowrap;
        font-weight: 600;
        font-size: 15px;
        color: #606266;
      }
      .filter-input {
        flex: 1;
      }
      .filter-select {
        flex: 1;
      }
      :deep(.el-date-editor) {
        flex: 1;
      }
    }
  }
}

.content-area {
  background: $bg-white;
  padding: 24px;
}

.chart-section {
  padding: 0;
  margin-bottom: 32px;
  
  &:last-child {
    margin-bottom: 0;
  }
}

.chart-title {
  font-size: 16px;
  font-weight: 500;
  margin-bottom: 16px;
  color: $text-primary;
  text-align: center;
}

.response-chart {
  width: 100%;
  height: 500px;
}

@include tablet {
  .filter-area {
    .filter-controls {
      gap: $spacing-small;
      .filter-item {
        width: 240px;
      }
    }
  }
  .content-area {
    padding: 16px;
  }
}

@include mobile {
  .filter-area {
    .filter-controls {
      gap: $spacing-small;
      .filter-item {
        width: 200px;
      }
    }
  }
  .content-area {
    padding: 12px;
  }
}

@include small-mobile {
  .filter-area {
    .filter-controls {
      gap: $spacing-tiny;
      .filter-item {
        width: 180px;
      }
    }
  }
}
</style>

