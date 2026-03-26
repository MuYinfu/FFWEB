<template>
  <div class="dsp-monitor">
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
          <label class="filter-label">广告主ID:</label>
          <el-select
            v-model="filterForm.cid"
            placeholder="请选择或输入广告主ID"
            class="filter-select"
            clearable
            filterable
          >
            <el-option
              v-for="c in advertiserOptions"
              :key="c.value"
              :label="c.label"
              :value="c.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">广告主广告位ID:</label>
          <el-select
            v-model="filterForm.ad_id"
            placeholder="请选择或输入广告主广告位ID"
            class="filter-select"
            clearable
            filterable
          >
            <el-option
              v-for="a in advertiserSlotOptions"
              :key="a.value"
              :label="a.label"
              :value="a.value"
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
        <h3 class="chart-title">DSP请求监控-请求数</h3>
        <v-chart class="response-chart" :option="requestChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">DSP请求监控-请求QPS</h3>
        <v-chart class="response-chart" :option="qpsChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">DSP请求监控-填充数</h3>
        <v-chart class="response-chart" :option="fillChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">DSP请求监控-填充率</h3>
        <v-chart class="response-chart" :option="fillRateChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">DSP请求监控-耗时</h3>
        <v-chart class="response-chart" :option="latencyChartOption" autoresize />
      </div>

      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">DSP请求监控-出价</h3>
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
  DataZoomComponent,
} from 'echarts/components';
import { getCidList, getAdidList, getDspMonitorAggregatedData } from '@/api/adx-dashboard';
import type {
  AggregatedDataPoint,
  MinuteAggregatedDataPoint,
} from '@/types/adx-dashboard';

use([
  LineChart,
  CanvasRenderer,
  GridComponent,
  TooltipComponent,
  DataZoomComponent,
]);

function getDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

const filterForm = ref({
  date: getDateString(new Date()),
  cid: null as string | null,
  ad_id: null as string | null,
});

const loading = ref(false);
const advertiserOptions = ref<Array<{ label: string; value: string }>>([]);
const advertiserSlotOptions = ref<Array<{ label: string; value: string }>>([]);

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
    const params: Record<string, number | string | null | undefined> = {};
    params.date = parseInt(filterForm.value.date || getDateString(new Date()), 10);
    if (filterForm.value.cid) params.cid = filterForm.value.cid;
    if (filterForm.value.ad_id) params.ad_id = filterForm.value.ad_id;

    const response = await getDspMonitorAggregatedData(params);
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
    console.error('获取DSP监控聚合数据失败:', error);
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
const dataZoomConfig = (color: string) => ({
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
  const { timeLabels, values } = buildChartData(aggregatedData.value.requestData, 'count');
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoomConfig('#409EFF')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '请求数 次/分' },
    series: [{ name: '请求数', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#409EFF' }, lineStyle: { color: '#409EFF' } }],
  } as EChartsOption;
});

const qpsChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildMinuteChartData(aggregatedData.value.qpsData, 'qps', formatMinuteTimestamp);
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoomConfig('#00BCD4')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: 'QPS /秒' },
    series: [{ name: 'QPS', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#00BCD4' }, lineStyle: { color: '#00BCD4' } }],
  } as EChartsOption;
});

const fillChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildChartData(aggregatedData.value.fillData, 'fill_count');
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoomConfig('#9C27B0')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '填充数 次/分' },
    series: [{ name: '填充数', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#9C27B0' }, lineStyle: { color: '#9C27B0' } }],
  } as EChartsOption;
});

const fillRateChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildChartData(aggregatedData.value.rateData, 'rate');
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoomConfig('#67C23A')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '填充率(%)', axisLabel: { formatter: '{value}%' } },
    series: [{ name: '填充率', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#67C23A' }, lineStyle: { color: '#67C23A' } }],
  } as EChartsOption;
});

const latencyChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildMinuteChartData(aggregatedData.value.latencyData, 'latency', formatMinuteTimestamp);
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoomConfig('#E6A23C')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '耗时(ms)' },
    series: [{ name: '平均耗时', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#E6A23C' }, lineStyle: { color: '#E6A23C' } }],
  } as EChartsOption;
});

const priceChartOption = computed<EChartsOption>(() => {
  const { timeLabels, values } = buildMinuteChartData(aggregatedData.value.priceData, 'price', formatMinuteTimestamp);
  return {
    tooltip: { trigger: 'axis' },
    grid: chartGrid,
    dataZoom: [dataZoomConfig('#F56C6C')],
    xAxis: { type: 'category', data: timeLabels, boundaryGap: false, axisLabel: { rotate: 45 } },
    yAxis: { type: 'value', name: '出价(元)' },
    series: [{ name: '平均出价', type: 'line', data: values, smooth: false, showSymbol: false, itemStyle: { color: '#F56C6C' }, lineStyle: { color: '#F56C6C' } }],
  } as EChartsOption;
});

watch(
  () => filterForm.value.cid,
  async (newCid) => {
    filterForm.value.ad_id = null;
    advertiserSlotOptions.value = [];
    if (newCid) {
      try {
        const res = await getAdidList(newCid);
        if (res?.data) {
          advertiserSlotOptions.value = res.data.map((item) => ({ label: item, value: item }));
        }
      } catch (error) {
        console.error('获取广告主广告位列表失败:', error);
      }
    }
  }
);

onMounted(async () => {
  try {
    const cidResponse = await getCidList();
    if (cidResponse?.data) {
      advertiserOptions.value = cidResponse.data.map((item) => ({ label: item, value: item }));
    }
  } catch (error) {
    console.error('获取广告主列表失败:', error);
  }
  await fetchAllData();
});

async function handleSearch() {
  await fetchAllData();
}

async function handleReset() {
  filterForm.value = {
    date: getDateString(new Date()),
    cid: null,
    ad_id: null,
  };
  await fetchAllData();
}
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.dsp-monitor {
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
