<template>
  <div class="response-monitor">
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
            placeholder="请选择媒体ID"
            class="filter-select"
            clearable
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
            placeholder="请选择媒体广告位ID"
            class="filter-select"
            clearable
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
      <!-- 广告请求接收层监控 -->
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-请求数</h3>
        <v-chart class="response-chart" :option="requestChartOption" autoresize />
      </div>
      
      <!-- 广告接收层QPS -->
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-请求QPS</h3>
        <v-chart class="response-chart" :option="qpsChartOption" autoresize />
      </div>

      <!-- 填充数 -->
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-填充数</h3>
        <!-- 图表 -->
        <v-chart class="response-chart" :option="fillCountChartOption" autoresize />
      </div>
      
      <!-- 广告结果返回层监控 -->
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-填充率</h3>
        <v-chart class="response-chart" :option="responseChartOption" autoresize />
      </div>
      
      <!-- 耗时监控 -->
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">SSP请求监控-耗时</h3>
        <v-chart class="response-chart" :option="latencyChartOption" autoresize />
      </div>
      
      <!-- 出价监控 -->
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
import {
  getMidList,
  getImpList,
  getMonitorAggregatedData,
} from '@/api/adx-dashboard';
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

// 获取日期字符串（YYYYMMDD）
function getDateString(date: Date): string {
  const year = date.getFullYear();
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

// 将字符串转换为数字
function toNumber(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  const num = parseInt(value, 10);
  return isNaN(num) ? undefined : num;
}

// 筛选表单数据，默认日期为当天（去除了 cid、adid、os）
const filterForm = ref({
  date: getDateString(new Date()), // 默认当天 YYYYMMDD 格式字符串
  mid: null as string | null,
  imp_id: null as string | null,
});

const loading = ref(false);

const mediaOptions = ref<Array<{ label: string; value: string }>>([]);
const mediaSlotOptions = ref<Array<{ label: string; value: string }>>([]);

// 聚合数据存储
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

// 获取聚合数据
async function fetchAllData() {
  loading.value = true;

  try {
    // 构建请求参数
    const params: Record<string, any> = {};
    const fieldMappings: Array<{
      key: string;
      value: any;
      transform?: (val: any) => any;
    }> = [
      { key: 'mid', value: filterForm.value.mid, transform: toNumber },
      { key: 'imp_id', value: filterForm.value.imp_id, transform: toNumber },
    ];

    fieldMappings.forEach(({ key, value, transform }) => {
      const transformedValue = transform ? transform(value) : value;
      if (transformedValue !== null && transformedValue !== undefined) {
        params[key] = transformedValue;
      }
    });

    // 使用表单中的日期（默认已经是当天）
    const queryDateStr = filterForm.value.date || getDateString(new Date());
    params.date = parseInt(queryDateStr, 10);

    // 获取聚合数据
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
      aggregatedData.value = {
        requestData: [],
        fillData: [],
        rateData: [],
        qpsData: [],
        latencyData: [],
        priceData: [],
      };
    }
  } catch (error) {
    console.error('获取聚合数据失败:', error);
    aggregatedData.value = {
      requestData: [],
      fillData: [],
      rateData: [],
      qpsData: [],
      latencyData: [],
      priceData: [],
    };
  } finally {
    loading.value = false;
  }
}

// 将时间戳转换为时间字符串（HH:mm:ss）
function formatTimestamp(timestamp: number): string {
  const dateTime = new Date(timestamp * 1000);
  const hours = String(dateTime.getHours()).padStart(2, '0');
  const minutes = String(dateTime.getMinutes()).padStart(2, '0');
  const seconds = String(dateTime.getSeconds()).padStart(2, '0');
  return `${hours}:${minutes}:${seconds}`;
}

// 将时间戳转换为时间字符串（HH:mm，用于分钟级数据）
function formatMinuteTimestamp(timestamp: number): string {
  const dateTime = new Date(timestamp * 1000);
  const hours = String(dateTime.getHours()).padStart(2, '0');
  const minutes = String(dateTime.getMinutes()).padStart(2, '0');
  return `${hours}:${minutes}`;
}

// 图表配置 - 广告请求接收层监控（count 数据）
const requestChartOption = computed<EChartsOption>(() => {
  // 计算当前时间的前一分钟的时间戳（秒级）
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  
  // 使用后端返回的聚合数据，过滤掉当前分钟的数据
  const filteredData = aggregatedData.value.requestData
    .filter(item => item.timestamp <= oneMinuteAgo)
    .sort((a, b) => a.timestamp - b.timestamp);

  // 生成横坐标标签和时间序列
  const timeLabels = filteredData.map(item => formatTimestamp(item.timestamp));
  const todayCounts = filteredData.map(item => item.count);

  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        if (Array.isArray(params)) {
          const timeValue = params[0].axisValue;
          let result = `${timeValue}<br/>`;
          params.forEach((param: any) => {
            if (param.value !== null && param.value !== undefined) {
              result += `${param.marker}${param.seriesName}: ${param.value.toLocaleString()} 次/分<br/>`;
            }
          });
          return result;
        }
        return '';
      },
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'slider', // 滑动条型数据区域缩放组件
        show: true,
        bottom: 10,
        start: 0,
        end: 100,
        height: 24,
        minValueSpan: 10, // 最小显示10个数据点
        handleStyle: {
          color: '#FFFFFF',
        },
        dataBackground: {
          lineStyle: {
            color: '#D9D9D9',
          },
        },
        selectedDataBackground: {
          lineStyle: {
            color: '#409EFF',
            opacity: 0.5,
          },
        },
        fillerColor: 'rgb(64,158,255,0.1)',
      },
    ],
    xAxis: {
      type: 'category',
      data: timeLabels,
      boundaryGap: false,
      axisLabel: {
        formatter: (value: string) => {
          // 格式化时间显示，放大时会自动显示更多标签
          if (value.includes(':')) {
            const parts = value.split(':');
            if (parts.length === 3) {
              // HH:mm:ss 格式，显示 HH:mm
              return `${parts[0]}:${parts[1]}`;
            }
            return value;
          }
          return value;
        },
        interval: 'auto', // 自动调整间隔，放大时显示更多标签
        rotate: 45, // 旋转标签以便显示更多
      },
    },
    yAxis: {
      type: 'value',
      name: '请求数 次/分',
      axisLabel: {
        formatter: (value: number) => {
          if (value >= 10000) {
            return `${(value / 10000).toFixed(1)}万 次/分`;
          }
          return value.toString() + ' 次/分';
        },
      },
    },
    series: [
      {
        name: '请求数',
        type: 'line',
        data: todayCounts,
        smooth: false, // 折线图，不使用平滑曲线
        connectNulls: false, // 不连接空值
        showSymbol: false, // 隐藏数据点的圆圈
        itemStyle: {
          color: '#409EFF', // 蓝色
        },
        lineStyle: {
          color: '#409EFF',
        },
      },
    ],
  } as EChartsOption;
});

// 图表配置 - 填充数监控（full_count 数据）
const fillCountChartOption = computed<EChartsOption>(() => {
  // 计算当前时间的前一分钟的时间戳（秒级）
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  
  // 使用后端返回的聚合数据，过滤掉当前分钟的数据
  const filteredData = aggregatedData.value.fillData
    .filter(item => item.timestamp <= oneMinuteAgo)
    .sort((a, b) => a.timestamp - b.timestamp);

  // 生成横坐标标签和时间序列
  const timeLabels = filteredData.map(item => formatTimestamp(item.timestamp));
  const todayFillCounts = filteredData.map(item => item.fill_count);

  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        if (Array.isArray(params)) {
          const timeValue = params[0].axisValue;
          let result = `${timeValue}<br/>`;
          params.forEach((param: any) => {
            if (param.value !== null && param.value !== undefined) {
              result += `${param.marker}${param.seriesName}: ${param.value.toLocaleString()} 次/分<br/>`;
            }
          });
          return result;
        }
        return '';
      },
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'slider', // 滑动条型数据区域缩放组件
        show: true,
        bottom: 10,
        start: 0,
        end: 100,
        height: 24,
        minValueSpan: 10, // 最小显示10个数据点
        handleStyle: {
          color: '#FFFFFF',
        },
        dataBackground: {
          lineStyle: {
            color: '#D9D9D9',
          },
        },
        selectedDataBackground: {
          lineStyle: {
            color: '#9C27B0',
            opacity: 0.5,
          },
        },
        fillerColor: 'rgba(156,39,176,0.1)',
      },
    ],
    xAxis: {
      type: 'category',
      data: timeLabels,
      boundaryGap: false,
      axisLabel: {
        formatter: (value: string) => {
          // 格式化时间显示，放大时会自动显示更多标签
          if (value.includes(':')) {
            const parts = value.split(':');
            if (parts.length === 3) {
              // HH:mm:ss 格式，显示 HH:mm
              return `${parts[0]}:${parts[1]}`;
            }
            return value;
          }
          return value;
        },
        interval: 'auto', // 自动调整间隔，放大时显示更多标签
        rotate: 45, // 旋转标签以便显示更多
      },
    },
    yAxis: {
      type: 'value',
      name: '填充数 次/分',
      axisLabel: {
        formatter: (value: number) => {
          if (value >= 10000) {
            return `${(value / 10000).toFixed(1)}万 次/分`;
          }
          return value.toString() + ' 次/分';
        },
      },
    },
    series: [
      {
        name: '填充数',
        type: 'line',
        data: todayFillCounts,
        smooth: false, // 折线图，不使用平滑曲线
        connectNulls: false, // 不连接空值
        showSymbol: false, // 隐藏数据点的圆圈
        itemStyle: {
          color: '#9C27B0', // 紫色
        },
        lineStyle: {
          color: '#9C27B0',
        },
      },
    ],
  } as EChartsOption;
});

// 图表配置 - 广告接收层QPS
const qpsChartOption = computed<EChartsOption>(() => {
  // 计算当前时间的前一分钟的时间戳（秒级）
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  
  // 使用后端返回的聚合数据，过滤掉当前分钟的数据
  const filteredData = aggregatedData.value.qpsData
    .filter(item => item.timestamp <= oneMinuteAgo)
    .sort((a, b) => a.timestamp - b.timestamp);

  // 生成横坐标标签和时间序列
  const timeLabels = filteredData.map(item => formatMinuteTimestamp(item.timestamp));
  const todayQps = filteredData.map(item => item.qps);

  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        if (Array.isArray(params)) {
          const timeValue = params[0].axisValue;
          let result = `${timeValue}<br/>`;
          params.forEach((param: any) => {
            if (param.value !== null && param.value !== undefined) {
              result += `${param.marker}${param.seriesName}: ${Math.round(param.value)} /秒<br/>`;
            }
          });
          return result;
        }
        return '';
      },
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'slider', // 滑动条型数据区域缩放组件
        show: true,
        bottom: 10,
        start: 0,
        end: 100,
        height: 24,
        minValueSpan: 10, // 最小显示10个数据点
        handleStyle: {
          color: '#FFFFFF',
        },
        dataBackground: {
          lineStyle: {
            color: '#D9D9D9',
          },
        },
        selectedDataBackground: {
          lineStyle: {
            color: '#00BCD4',
            opacity: 0.5,
          },
        },
        fillerColor: 'rgba(0,188,212,0.1)',
      },
    ],
    xAxis: {
      type: 'category',
      data: timeLabels,
      boundaryGap: false,
      axisLabel: {
        formatter: (value: string) => {
          // 格式化时间显示，放大时会自动显示更多标签
          if (value.includes(':')) {
            const parts = value.split(':');
            if (parts.length === 3) {
              // HH:mm:ss 格式，显示 HH:mm
              return `${parts[0]}:${parts[1]}`;
            }
            return value;
          }
          return value;
        },
        interval: 'auto', // 自动调整间隔，放大时显示更多标签
        rotate: 45, // 旋转标签以便显示更多
      },
    },
    yAxis: {
      type: 'value',
      name: 'QPS /秒',
      axisLabel: {
        formatter: (value: number) => {
          const roundedValue = Math.round(value);
          if (roundedValue >= 10000) {
            return `${Math.round(roundedValue / 10000)}万 /秒`;
          }
          return roundedValue + ' /秒';
        },
      },
    },
    series: [
      {
        name: 'QPS',
        type: 'line',
        data: todayQps,
        smooth: false, // 折线图，不使用平滑曲线
        connectNulls: false, // 不连接空值
        showSymbol: false, // 隐藏数据点的圆圈
        itemStyle: {
          color: '#00BCD4', // 青色
        },
        lineStyle: {
          color: '#00BCD4',
        },
      },
    ],
  } as EChartsOption;
});

// 图表配置 - 广告结果返回层监控（填充率数据）
const responseChartOption = computed<EChartsOption>(() => {
  // 计算当前时间的前一分钟的时间戳（秒级）
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  
  // 使用后端返回的聚合数据，过滤掉当前分钟的数据
  const filteredData = aggregatedData.value.rateData
    .filter(item => item.timestamp <= oneMinuteAgo)
    .sort((a, b) => a.timestamp - b.timestamp);

  // 生成横坐标标签和时间序列
  const timeLabels = filteredData.map(item => formatTimestamp(item.timestamp));
  const todayRates = filteredData.map(item => item.rate);

  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        if (Array.isArray(params)) {
          const timeValue = params[0].axisValue;
          let result = `${timeValue}<br/>`;
          params.forEach((param: any) => {
            if (param.value !== null && param.value !== undefined) {
              result += `${param.marker}${param.seriesName}: ${param.value.toFixed(2)}%<br/>`;
            }
          });
          return result;
        }
        return '';
      },
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'slider', // 滑动条型数据区域缩放组件
        show: true,
        bottom: 10,
        start: 0,
        end: 100,
        height: 24,
        minValueSpan: 10, // 最小显示10个数据点
        borderStyle: {
          border: 'none',
        },
        handleStyle: {
          border: 'none',
          color: '#FFFFFF',
        },
        dataBackground: {
          lineStyle: {
            color: '#D9D9D9',
          },
        },
        selectedDataBackground: {
          lineStyle: {
            color: '#67C23A',
            opacity: 0.5,
          },
        },
        fillerColor: 'rgba(103,194,58,0.1)',
      },
    ],
    xAxis: {
      type: 'category',
      data: timeLabels,
      boundaryGap: false,
      axisLabel: {
        formatter: (value: string) => {
          // 格式化时间显示，放大时会自动显示更多标签
          if (value.includes(':')) {
            const parts = value.split(':');
            if (parts.length === 3) {
              // HH:mm:ss 格式，显示 HH:mm
              return `${parts[0]}:${parts[1]}`;
            }
            return value;
          }
          return value;
        },
        interval: 'auto', // 自动调整间隔，放大时显示更多标签
        rotate: 45, // 旋转标签以便显示更多
      },
    },
    yAxis: {
      type: 'value',
      name: '响应率(%)',
      axisLabel: {
        formatter: '{value}%',
      },
    },
    series: [
      {
        name: '响应率',
        type: 'line',
        data: todayRates,
        smooth: false, // 折线图，不使用平滑曲线
        connectNulls: false, // 不连接空值
        showSymbol: false, // 隐藏数据点的圆圈
        itemStyle: {
          color: '#67C23A', // 绿色
        },
        lineStyle: {
          color: '#67C23A',
        },
      },
    ],
  } as EChartsOption;
});

// 图表配置 - 耗时监控
const latencyChartOption = computed<EChartsOption>(() => {
  // 计算当前时间的前一分钟的时间戳（秒级）
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  
  // 使用后端返回的聚合数据，过滤掉当前分钟的数据
  const filteredData = aggregatedData.value.latencyData
    .filter(item => item.timestamp <= oneMinuteAgo)
    .sort((a, b) => a.timestamp - b.timestamp);

  // 生成横坐标标签和时间序列
  const timeLabels = filteredData.map(item => formatMinuteTimestamp(item.timestamp));
  const todayLatencies = filteredData.map(item => item.latency);

  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        if (Array.isArray(params)) {
          const timeValue = params[0].axisValue;
          let result = `${timeValue}<br/>`;
          params.forEach((param: any) => {
            if (param.value !== null && param.value !== undefined) {
              result += `${param.marker}${param.seriesName}: ${param.value.toFixed(2)}ms<br/>`;
            }
          });
          return result;
        }
        return '';
      },
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'slider', // 滑动条型数据区域缩放组件
        show: true,
        bottom: 10,
        start: 0,
        end: 100,
        height: 24,
        minValueSpan: 10, // 最小显示10个数据点
        handleStyle: {
          color: '#FFFFFF',
        },
        dataBackground: {
          lineStyle: {
            color: '#D9D9D9',
          },
        },
        selectedDataBackground: {
          lineStyle: {
            color: '#E6A23C',
            opacity: 0.5,
          },
        },
        fillerColor: 'rgba(230,162,61,0.1)',
      },
    ],
    xAxis: {
      type: 'category',
      data: timeLabels,
      boundaryGap: false,
      axisLabel: {
        formatter: (value: string) => {
          // 格式化时间显示，放大时会自动显示更多标签
          if (value.includes(':')) {
            const parts = value.split(':');
            if (parts.length === 3) {
              // HH:mm:ss 格式，显示 HH:mm
              return `${parts[0]}:${parts[1]}`;
            }
            return value;
          }
          return value;
        },
        interval: 'auto', // 自动调整间隔，放大时显示更多标签
        rotate: 45, // 旋转标签以便显示更多
      },
    },
    yAxis: {
      type: 'value',
      name: '耗时(ms)',
      axisLabel: {
        formatter: (value: number) => {
          return value.toFixed(2) + 'ms';
        },
      },
    },
    series: [
      {
        name: '平均耗时',
        type: 'line',
        data: todayLatencies,
        smooth: false, // 折线图，不使用平滑曲线
        connectNulls: false, // 不连接空值
        showSymbol: false, // 隐藏数据点的圆圈
        itemStyle: {
          color: '#E6A23C', // 橙色
        },
        lineStyle: {
          color: '#E6A23C',
        },
      },
    ],
  } as EChartsOption;
});

// 图表配置 - 出价监控
const priceChartOption = computed<EChartsOption>(() => {
  // 计算当前时间的前一分钟的时间戳（秒级）
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  
  // 使用后端返回的聚合数据，过滤掉当前分钟的数据
  const filteredData = aggregatedData.value.priceData
    .filter(item => item.timestamp <= oneMinuteAgo)
    .sort((a, b) => a.timestamp - b.timestamp);

  // 生成横坐标标签和时间序列
  const timeLabels = filteredData.map(item => formatMinuteTimestamp(item.timestamp));
  const todayPrices = filteredData.map(item => item.price);

  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        if (Array.isArray(params)) {
          const timeValue = params[0].axisValue;
          let result = `${timeValue}<br/>`;
          params.forEach((param: any) => {
            if (param.value !== null && param.value !== undefined) {
              result += `${param.marker}${param.seriesName}: ¥${param.value.toFixed(2)}<br/>`;
            }
          });
          return result;
        }
        return '';
      },
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'slider', // 滑动条型数据区域缩放组件
        show: true,
        bottom: 10,
        start: 0,
        end: 100,
        height: 24,
        minValueSpan: 10, // 最小显示10个数据点
        handleStyle: {
          color: '#FFFFFF',
        },
        dataBackground: {
          lineStyle: {
            color: '#D9D9D9',
          },
        },
        selectedDataBackground: {
          lineStyle: {
            color: '#F56C6C',
            opacity: 0.5,
          },
        },
        fillerColor: 'rgba(245,108,108,0.1)',
      },
    ],
    xAxis: {
      type: 'category',
      data: timeLabels,
      boundaryGap: false,
      axisLabel: {
        formatter: (value: string) => {
          // 格式化时间显示，放大时会自动显示更多标签
          if (value.includes(':')) {
            const parts = value.split(':');
            if (parts.length === 3) {
              // HH:mm:ss 格式，显示 HH:mm
              return `${parts[0]}:${parts[1]}`;
            }
            return value;
          }
          return value;
        },
        interval: 'auto', // 自动调整间隔，放大时显示更多标签
        rotate: 45, // 旋转标签以便显示更多
      },
    },
    yAxis: {
      type: 'value',
      name: '出价(元)',
      axisLabel: {
        formatter: (value: number) => {
          return `¥${value.toFixed(2)}`;
        },
      },
    },
    series: [
      {
        name: '平均出价',
        type: 'line',
        data: todayPrices,
        smooth: false, // 折线图，不使用平滑曲线
        connectNulls: false, // 不连接空值
        showSymbol: false, // 隐藏数据点的圆圈
        itemStyle: {
          color: '#F56C6C', // 红色
        },
        lineStyle: {
          color: '#F56C6C',
        },
      },
    ],
  } as EChartsOption;
});

// 监听 mid 变化，获取对应的媒体广告位列表
watch(
  () => filterForm.value.mid,
  async (newMid) => {
    filterForm.value.imp_id = null;
    mediaSlotOptions.value = [];
    if (newMid) {
      try {
        const response = await getImpList(newMid);
        if (response?.data) {
          mediaSlotOptions.value = response.data.map((item) => ({
            label: item,
            value: item,
          }));
        }
      } catch (error) {
        console.error('获取媒体广告位列表失败:', error);
      }
    }
  }
);

// 组件挂载时获取初始数据
onMounted(async () => {
  try {
    // 获取媒体列表（mid）
    const midResponse = await getMidList();
    if (midResponse?.data) {
      mediaOptions.value = midResponse.data.map((item) => ({
        label: item,
        value: item,
      }));
    }
  } catch (error) {
    console.error('获取媒体列表失败:', error);
  }

  // 自动加载一次数据
  await fetchAllData();
});

async function handleSearch() {
  await fetchAllData();
}

async function handleReset() {
  filterForm.value = {
    date: getDateString(new Date()), // 重置为当天
    mid: null,
    imp_id: null,
  };
  await fetchAllData();
}
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.response-monitor {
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

