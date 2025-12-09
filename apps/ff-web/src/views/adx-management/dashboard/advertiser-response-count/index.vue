<template>
  <div class="bpr-page">
    <!-- 筛选区，与广告请求明细一致 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-date-picker
          v-model="dateRange"
          type="date"
          value-format="YYYYMMDD"
          placeholder="请选择日期"
          class="filter-input"
        />
        <el-date-picker
          v-model="createdTime"
          type="datetime"
          value-format="YYYY-MM-DD HH:mm:ss"
          format="YYYY-MM-DD HH:mm:ss"
          placeholder="请选择时间"
          class="filter-input"
        />
        <el-select v-model="media" placeholder="媒体" class="filter-select" clearable>
          <el-option v-for="m in mediaOptions" :key="m.value" :label="m.label" :value="m.value" />
        </el-select>
        <el-select v-model="mediaSlot" placeholder="媒体广告位" class="filter-select" clearable>
          <el-option v-for="s in mediaSlotOptions" :key="s.value" :label="s.label" :value="s.value" />
        </el-select>
        <el-select v-model="advertiser" placeholder="广告主" class="filter-select" clearable>
          <el-option v-for="a in advertiserOptions" :key="a.value" :label="a.label" :value="a.value" />
        </el-select>
        <el-select v-model="adSlot" placeholder="广告主广告位" class="filter-select" clearable>
          <el-option v-for="sa in advertiserSlotOptions" :key="sa.value" :label="sa.label" :value="sa.value" />
        </el-select>
        <el-select v-model="os" placeholder="OS" class="filter-select" clearable>
          <el-option label="全部" value="all" />
          <el-option label="iOS" value="ios" />
          <el-option label="Android" value="android" />
        </el-select>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <div class="content-area">
      <div class="chart-title">广告主响应数</div>
      <div class="chart-section">
        <v-chart class="bpr-chart" :option="chartOption" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import VChart from 'vue-echarts';
import type { EChartsOption } from 'echarts';
import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import { GridComponent, TooltipComponent, LegendComponent } from 'echarts/components';
use([LineChart, CanvasRenderer, GridComponent, TooltipComponent, LegendComponent]);

// 筛选模型（与广告请求明细一致）
const dateRange = ref<string | null>(null); // YYYYMMDD
const createdTime = ref<string | null>(null); // YYYY-MM-DD HH:mm:ss
const media = ref<string | null>(null);
const mediaSlot = ref<string | null>(null);
const advertiser = ref<string | null>(null);
const adSlot = ref<string | null>(null);
const os = ref<string>('all');

// 选项与级联（示例）
const mediaOptions = ref([
  { label: '媒体A', value: 'mediaA' },
  { label: '媒体B', value: 'mediaB' },
]);
const mediaSlotMap: Record<string, Array<{ label: string; value: string }>> = {
  mediaA: [
    { label: '广告位A1', value: 'slotA1' },
    { label: '广告位A2', value: 'slotA2' },
  ],
  mediaB: [
    { label: '广告位B1', value: 'slotB1' },
    { label: '广告位B2', value: 'slotB2' },
  ],
};
const mediaSlotOptions = computed(() => {
  if (!media.value) return [];
  return mediaSlotMap[media.value] || [];
});

const advertiserOptions = ref([
  { label: '广告主X', value: 'advX' },
  { label: '广告主Y', value: 'advY' },
]);
const advertiserSlotMap: Record<string, Array<{ label: string; value: string }>> = {
  advX: [
    { label: '广告位X1', value: 'advSlotX1' },
    { label: '广告位X2', value: 'advSlotX2' },
  ],
  advY: [
    { label: '广告位Y1', value: 'advSlotY1' },
    { label: '广告位Y2', value: 'advSlotY2' },
  ],
};
const advertiserSlotOptions = computed(() => {
  if (!advertiser.value) return [];
  return advertiserSlotMap[advertiser.value] || [];
});

// 模拟图表数据：响应数（整数）
interface Row { date: string; created_time: string; dsp1: number; dsp1Open: number; dsp2: number; dsp2Open: number }
const chartData = ref<Row[]>([
  { date: '2025-01-01', created_time: '2025-01-01 00:00:19.0', dsp1: 936, dsp1Open: 26, dsp2: 22, dsp2Open: 19 },
  { date: '2025-01-02', created_time: '2025-01-02 08:15:42.0', dsp1: 295, dsp1Open: 22, dsp2: 87, dsp2Open: 29 },
  { date: '2025-01-03', created_time: '2025-01-03 12:03:30.0', dsp1: 374, dsp1Open: 83, dsp2: 900, dsp2Open: 11 },
  { date: '2025-01-04', created_time: '2025-01-04 09:40:10.0', dsp1: 426, dsp1Open: 16, dsp2: 778, dsp2Open: 8 },
  { date: '2025-01-05', created_time: '2025-01-05 18:20:05.0', dsp1: 493, dsp1Open: 20, dsp2: 605, dsp2Open: 10 },
]);

// 过滤
const filteredData = computed(() => {
  let rows = chartData.value;
  if (dateRange.value) {
    rows = rows.filter((r) => r.date.replace(/-/g, '') === dateRange.value);
  }
  if (createdTime.value) {
    rows = rows.filter((r) => r.created_time.replace(/\.\d+$/, '') === createdTime.value);
  }
  return rows;
});

// 图表配置
const chartOption = computed<EChartsOption>(() => {
  const dates = filteredData.value.map((r) => r.date);
  const dsp1 = filteredData.value.map((r) => r.dsp1);
  const dsp1Open = filteredData.value.map((r) => r.dsp1Open);
  const dsp2 = filteredData.value.map((r) => r.dsp2);
  const dsp2Open = filteredData.value.map((r) => r.dsp2Open);
  return {
    tooltip: { trigger: 'axis' },
    legend: { data: ['DSP1', 'DSP1开屏', 'DSP2', 'DSP2-开屏'], top: 8, left: 'center' },
    grid: { left: 24, right: 24, top: 72, bottom: 48 },
    xAxis: { type: 'category', data: dates },
    yAxis: { type: 'value' },
    series: [
      { name: 'DSP1', type: 'line', data: dsp1, smooth: true },
      { name: 'DSP1开屏', type: 'line', data: dsp1Open, smooth: true },
      { name: 'DSP2', type: 'line', data: dsp2, smooth: true },
      { name: 'DSP2-开屏', type: 'line', data: dsp2Open, smooth: true },
    ],
  } as EChartsOption;
});

function handleSearch() {}
function handleReset() {
  dateRange.value = null;
  createdTime.value = null;
  media.value = null;
  mediaSlot.value = null;
  advertiser.value = null;
  adSlot.value = null;
  os.value = 'all';
}
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.bpr-page { background: $bg-white; }

.filter-area {
  @include area-padding;
  @include border-bottom;
  .filter-controls { @include display-flex; gap: $spacing-medium; flex-wrap: wrap; }
  .filter-input, .filter-select { width: 200px; }
  :deep(.el-date-editor) { width: 200px !important; }
}

.content-area { background: $bg-white; padding: 24px; }
.chart-title { text-align: center; font-weight: 600; padding: 8px 0; color: $text-dark; }
.bpr-chart { width: 100%; height: 380px; }

@include tablet {
  .filter-area .filter-controls { gap: $spacing-small; }
  .filter-area .filter-input, .filter-area .filter-select { width: 160px; }
  .filter-area :deep(.el-date-editor) { width: 160px !important; }
  .content-area { padding: 16px; }
}
@include mobile {
  .filter-area .filter-controls { gap: $spacing-small; }
  .filter-area .filter-input, .filter-area .filter-select { width: 140px; }
  .filter-area :deep(.el-date-editor) { width: 140px !important; }
  .content-area { padding: 12px; }
}
@include small-mobile {
  .filter-area .filter-controls { gap: $spacing-tiny; }
  .filter-area .filter-input, .filter-area .filter-select { width: 120px; }
  .filter-area :deep(.el-date-editor) { width: 120px !important; }
}
</style>
