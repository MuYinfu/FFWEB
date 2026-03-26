<template>
  <div class="ssp-monitor">
    <div class="filter-area">
      <div class="filter-controls">
        <div class="filter-item">
          <label class="filter-label">日期:</label>
          <el-date-picker
            v-model="filterForm.date"
            type="date"
            value-format="YYYYMMDD"
            placeholder="请选择日期"
            class="filter-input"
          />
        </div>
        <div class="filter-item">
          <label class="filter-label">媒体ID:</label>
          <el-select
            v-model="filterForm.mid"
            placeholder="请选择或输入媒体ID"
            class="filter-select"
            clearable
            filterable
          >
            <el-option
              v-for="m in mediaOptions"
              :key="m.value"
              :label="m.label"
              :value="m.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">媒体广告位ID:</label>
          <el-select
            v-model="filterForm.imp_id"
            placeholder="请选择或输入媒体广告位ID"
            class="filter-select"
            clearable
            filterable
          >
            <el-option
              v-for="s in mediaSlotOptions"
              :key="s.value"
              :label="s.label"
              :value="s.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <el-button type="primary" @click="handleSearch" :loading="loading">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </div>
    </div>

    <div class="content-area">
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-请求数</h3>
        <v-chart class="response-chart" :option="requestChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-请求QPS</h3>
        <v-chart class="response-chart" :option="qpsChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-填充数</h3>
        <v-chart class="response-chart" :option="fillCountChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-填充率</h3>
        <v-chart class="response-chart" :option="responseChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-耗时</h3>
        <v-chart class="response-chart" :option="latencyChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-出价</h3>
        <v-chart class="response-chart" :option="priceChartOption" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import VChart from 'vue-echarts';
import type { EChartsOption } from 'echarts';
import { use } from 'echarts/core';
import { LineChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
} from 'echarts/components';
import { getMidList, getImpList, getMonitorAggregatedData } from '@/api/adx-dashboard';
import type {
  AggregatedDataPoint,
  MinuteAggregatedDataPoint,
} from '@/types/adx-dashboard';

use([
  LineChart,
  CanvasRenderer,
  GridComponent,
  TooltipComponent,
  LegendComponent,
  DataZoomComponent,
]);

function getDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

function toNumber(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  const num = parseInt(value, 10);
  return isNaN(num) ? undefined : num;
}

const filterForm = ref({
  date: getDateString(new Date()),
  mid: null as string | null,
  imp_id: null as string | null,
});

const loading = ref(false);
const mediaOptions = ref<Array<{ label: string; value: string }>>([]);
const mediaSlotOptions = ref<Array<{ label: string; value: string }>>([]);

const aggregatedData = ref<{
  requestData: AggregatedDataPoint[];
  fillData: AggregatedDataPoint[];
  rateData: AggregatedDataPoint[];
  qpsData: MinuteAggregatedDataPoint[];
  latencyData: MinuteAggregatedDataPoint[];
  priceData: MinuteAggregatedDataPoint[];
}>({
  requestData: [],
  fillData: [],
  rateData: [],
  qpsData: [],
  latencyData: [],
  priceData: [],
});

async function fetchAllData() {
  loading.value = true;
  try {
    const params: Record<string, number> = {};
    const midNum = toNumber(filterForm.value.mid);
    const impIdNum = toNumber(filterForm.value.imp_id);
    if (midNum != null) params.mid = midNum;
    if (impIdNum != null) params.imp_id = impIdNum;
    params.date = parseInt(filterForm.value.date || getDateString(new Date()), 10);

    const response = await getMonitorAggregatedData(params);
    if (response) {
      aggregatedData.value = {
        requestData: response.request_data || [],
        fillData: response.fill_data || [],
        rateData: response.rate_data || [],
        qpsData: response.qps_data || [],
        latencyData: response.latency_data || [],
        priceData: response.price_data || [],
      };
    } else {
      resetAggregatedData();
    }
  } catch (error) {
    console.error('获取SSP聚合数据失败:', error);
    resetAggregatedData();
  } finally {
    loading.value = false;
  }
}

function resetAggregatedData() {
  aggregatedData.value = {
    requestData: [],
    fillData: [],
    rateData: [],
    qpsData: [],
    latencyData: [],
    priceData: [],
  };
}

function formatTimestamp(timestamp: number): string {
  const dateTime = new Date(timestamp * 1000);
  const hours = String(dateTime.getHours()).padStart(2, '0');
  const minutes = String(dateTime.getMinutes()).padStart(2, '0');
  const seconds = String(dateTime.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

function formatMinuteTimestamp(timestamp: number): string {
  const dateTime = new Date(timestamp * 1000);
  const hours = String(dateTime.getHours()).padStart(2, '0');
  const minutes = String(dateTime.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

function buildChartData<T extends { timestamp: number }>(
  data: T[],
  valueKey: keyof T
): { timeLabels: string[]; values: number[] } {
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  const filtered = (data as Array<{ timestamp: number } & Record<string, number>>)
    .filter((item) => item.timestamp <= oneMinuteAgo)
    .sort((a, b) => a.timestamp - b.timestamp);
  return {
    timeLabels: filtered.map((item) => formatTimestamp(item.timestamp)),
    values: filtered.map((item) => item[valueKey as string]),
  };
}

function buildMinuteChartData<T>(
  data: T[],
  valueKey: keyof T,
  formatTime: (ts: number) => string
): { timeLabels: string[]; values: number[] } {
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  const filtered = (data as Array<{ timestamp: number } & Record<string, number>>)
    .filter((item) => item.timestamp <= oneMinuteAgo)
    .sort((a, b) => a.timestamp - b.timestamp);
  return {
    timeLabels: filtered.map((item) => formatTime(item.timestamp)),
    values: filtered.map((item) => item[valueKey as string]),
  };
}

const chartGrid = { left: 48, right: 48, top: 72, bottom: 80 };
const dataZoom = (color: string) => ({
  type: 'slider' as const,
  show: true,
  bottom: 10,
  start: 0,
  end: 100,
  height: 24,
  minValueSpan: 10,
  handleStyle: { color: '#FFFFFF' },
  dataBackground: { lineStyle: { color: '#D9D9D9' } },
  selectedDataBackground: { lineStyle: { color, opacity: 0.5 } },
  fillerColor: `rgba(64,158,255,0.1)`,
});

const requestChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildChartData(
    aggregatedData.value.requestData,
    'count'
  );
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoom('#409EFF')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '请求数 次/分' },
    series: [{ name: '请求数', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#409EFF' }, lineStyle: { color: '#409EFF' } }],
  } as EChartsOption;
});

const fillCountChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildChartData(
    aggregatedData.value.fillData,
    'fill_count'
  );
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoom('#9C27B0')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '填充数 次/分' },
    series: [{ name: '填充数', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#9C27B0' }, lineStyle: { color: '#9C27B0' } }],
  } as EChartsOption;
});

const qpsChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildMinuteChartData(
    aggregatedData.value.qpsData,
    'qps',
    formatMinuteTimestamp
  );
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoom('#00BCD4')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: 'QPS /秒' },
    series: [{ name: 'QPS', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#00BCD4' }, lineStyle: { color: '#00BCD4' } }],
  } as EChartsOption;
});

const responseChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildChartData(
    aggregatedData.value.rateData,
    'rate'
  );
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoom('#67C23A')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '填充率(%)', axisLabel: { formatter: '{value}%' } },
    series: [{ name: '填充率', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#67C23A' }, lineStyle: { color: '#67C23A' } }],
  } as EChartsOption;
});

const latencyChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildMinuteChartData(
    aggregatedData.value.latencyData,
    'latency',
    formatMinuteTimestamp
  );
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoom('#E6A23C')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '耗时(ms)' },
    series: [{ name: '平均耗时', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#E6A23C' }, lineStyle: { color: '#E6A23C' } }],
  } as EChartsOption;
});

const priceChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildMinuteChartData(
    aggregatedData.value.priceData,
    'price',
    formatMinuteTimestamp
  );
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoom('#F56C6C')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '出价(元)' },
    series: [{ name: '平均出价', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#F56C6C' }, lineStyle: { color: '#F56C6C' } }],
  } as EChartsOption;
});

watch(
  () => filterForm.value.mid,
  async (newMid) => {
    filterForm.value.imp_id = null;
    mediaSlotOptions.value = [];
    if (newMid) {
      try {
        const response = await getImpList(newMid);
        if (response?.data) {
          mediaSlotOptions.value = response.data.map((item) => ({ label: item, value: item }));
        }
      } catch (error) {
        console.error('获取媒体广告位列表失败:', error);
      }
    }
  }
);

onMounted(async () => {
  try {
    const midResponse = await getMidList();
    if (midResponse?.data) {
      mediaOptions.value = midResponse.data.map((item) => ({ label: item, value: item }));
    }
  } catch (error) {
    console.error('获取媒体列表失败:', error);
  }
  await fetchAllData();
});

async function handleSearch() {
  await fetchAllData();
}

async function handleReset() {
  filterForm.value = {
    date: getDateString(new Date()),
    mid: null,
    imp_id: null,
  };
  await fetchAllData();
}
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.ssp-monitor {
  background: $bg-white;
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
      .filter-input,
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
</style>
