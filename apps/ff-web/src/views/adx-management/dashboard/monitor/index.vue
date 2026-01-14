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
        <h3 class="chart-title">广告请求接收层监控</h3>
        <v-chart class="response-chart" :option="requestChartOption" autoresize />
      </div>
      
      <!-- 广告接收层QPS -->
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">广告接收层QPS</h3>
        <v-chart class="response-chart" :option="qpsChartOption" autoresize />
      </div>
      
      <!-- 广告结果返回层监控 -->
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">广告结果返回层监控</h3>
        <v-chart class="response-chart" :option="responseChartOption" autoresize />
      </div>
      
      <!-- 耗时监控 -->
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">耗时监控</h3>
        <v-chart class="response-chart" :option="latencyChartOption" autoresize />
      </div>
      
      <!-- 出价监控 -->
      <div class="chart-section" v-loading="loading">
        <h3 class="chart-title">出价监控</h3>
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
  getAdTitleDataList,
} from '@/api/adx-dashboard';
import type { AdTitleDataItem } from '@/types/adx-dashboard';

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

// 数据存储
const todayData = ref<AdTitleDataItem[]>([]);

// 获取数据（查询全量）
async function fetchDataForDate(
  dateStr: string,
  params: Record<string, any>
): Promise<AdTitleDataItem[]> {
  const requestParams = {
    ...params,
    date: parseInt(dateStr, 10),
    page: 1,
    page_size: 0, // page_size 为 0 时，后端返回全量数据
  };

  try {
    const response = await getAdTitleDataList(requestParams);
    if (response && response.list) {
      return response.list;
    }
    return [];
  } catch (error) {
    console.error(`获取 ${dateStr} 数据失败:`, error);
    return [];
  }
}

// 获取所有数据
async function fetchAllData() {
  loading.value = true;

  try {
    // 构建请求参数（去除了 cid、adid）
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

    // 获取当日数据
    const todayResult = await fetchDataForDate(queryDateStr, params);
    todayData.value = todayResult;
  } catch (error) {
    console.error('获取数据失败:', error);
    todayData.value = [];
  } finally {
    loading.value = false;
  }
}

// 处理数据：合并相同 time 的数据，计算 count 总和（广告请求接收层监控）
function processCountData(data: AdTitleDataItem[]): Array<{ time: string; count: number; timestamp: number }> {
  // 先按 time 分组，合并相同 time 的 count
  const timeMap = new Map<number, number>();
  
  data.forEach((item) => {
    const existing = timeMap.get(item.time) || 0;
    timeMap.set(item.time, existing + item.count);
  });

  // 转换为数组，包含时间字符串和 count
  const result: Array<{ time: string; count: number; timestamp: number }> = [];
  
  timeMap.forEach((count, timestamp) => {
    const dateTime = new Date(timestamp * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    const seconds = String(dateTime.getSeconds()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}:${seconds}`;
    
    result.push({
      time: timeStr,
      count: count,
      timestamp: timestamp,
    });
  });

  // 按时间戳排序
  return result.sort((a, b) => a.timestamp - b.timestamp);
}

// 处理数据：合并相同 time 的数据，计算响应率百分比（广告结果返回层监控）
// time 相同的数据：count 汇总，full_count 汇总，然后计算 (full_count / count) * 100
function processRateData(data: AdTitleDataItem[]): Array<{ time: string; rate: number; timestamp: number }> {
  // 先按 time 分组，合并相同 time 的 count 和 full_count
  const timeMap = new Map<number, { count: number; fullCount: number }>();
  
  data.forEach((item) => {
    const existing = timeMap.get(item.time) || { count: 0, fullCount: 0 };
    timeMap.set(item.time, {
      count: existing.count + item.count,
      fullCount: existing.fullCount + item.full_count,
    });
  });

  // 转换为数组，包含时间字符串和响应率百分比
  const result: Array<{ time: string; rate: number; timestamp: number }> = [];
  
  timeMap.forEach(({ count, fullCount }, timestamp) => {
    const dateTime = new Date(timestamp * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    const seconds = String(dateTime.getSeconds()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}:${seconds}`;
    
    // 计算响应率百分比：(full_count / count) * 100
    const rate = count > 0 ? (fullCount / count) * 100 : 0;
    
    result.push({
      time: timeStr,
      rate: Number(rate.toFixed(2)), // 保留两位小数
      timestamp: timestamp,
    });
  });

  // 按时间戳排序
  return result.sort((a, b) => a.timestamp - b.timestamp);
}

// 处理数据：按分钟聚合，计算平均耗时（耗时监控）
// 计算规则：一分钟内所有单条的 count*latency 汇总计算总耗时，最后除以一分钟的总 count
function processLatencyData(data: AdTitleDataItem[]): Array<{ time: string; latency: number; timestamp: number }> {
  // 将时间戳转换为分钟级别（去掉秒和毫秒）
  const minuteMap = new Map<number, { totalLatency: number; totalCount: number }>();
  
  data.forEach((item) => {
    // 将时间戳转换为分钟级别（Unix 时间戳，秒级）
    const minuteTimestamp = Math.floor(item.time / 60) * 60;
    const existing = minuteMap.get(minuteTimestamp) || { totalLatency: 0, totalCount: 0 };
    minuteMap.set(minuteTimestamp, {
      totalLatency: existing.totalLatency + item.count * item.latency,
      totalCount: existing.totalCount + item.count,
    });
  });

  // 转换为数组，包含时间字符串和平均耗时
  const result: Array<{ time: string; latency: number; timestamp: number }> = [];
  
  minuteMap.forEach(({ totalLatency, totalCount }, timestamp) => {
    const dateTime = new Date(timestamp * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    
    // 计算平均耗时：总耗时 / 总 count
    const avgLatency = totalCount > 0 ? totalLatency / totalCount : 0;
    
    result.push({
      time: timeStr,
      latency: Number(avgLatency.toFixed(2)), // 保留两位小数
      timestamp: timestamp,
    });
  });

  // 按时间戳排序
  return result.sort((a, b) => a.timestamp - b.timestamp);
}

// 处理数据：按分钟聚合，计算QPS（广告接收层QPS）
// 计算规则：一分钟内所有单条的 count 汇总，然后除以60得到QPS（次/秒）
function processQpsData(data: AdTitleDataItem[]): Array<{ time: string; qps: number; timestamp: number }> {
  // 将时间戳转换为分钟级别（去掉秒和毫秒）
  const minuteMap = new Map<number, number>();
  
  data.forEach((item) => {
    // 将时间戳转换为分钟级别（Unix 时间戳，秒级）
    const minuteTimestamp = Math.floor(item.time / 60) * 60;
    const existing = minuteMap.get(minuteTimestamp) || 0;
    minuteMap.set(minuteTimestamp, existing + item.count);
  });

  // 转换为数组，包含时间字符串和QPS
  const result: Array<{ time: string; qps: number; timestamp: number }> = [];
  
  minuteMap.forEach((totalCount, timestamp) => {
    const dateTime = new Date(timestamp * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    
    // 计算QPS：一分钟总数据 / 60，四舍五入保留整数
    const qps = totalCount / 60;
    
    result.push({
      time: timeStr,
      qps: Math.round(qps), // 四舍五入保留整数
      timestamp: timestamp,
    });
  });

  // 按时间戳排序
  return result.sort((a, b) => a.timestamp - b.timestamp);
}

// 处理数据：按分钟聚合，计算平均出价（出价监控）
// 计算规则：一分钟内所有单条的 price * full_count 计算总出价，最后除以一分钟内的总 full_count
function processPriceData(data: AdTitleDataItem[]): Array<{ time: string; price: number; timestamp: number }> {
  // 将时间戳转换为分钟级别（去掉秒和毫秒）
  const minuteMap = new Map<number, { totalPrice: number; totalFullCount: number }>();
  
  data.forEach((item) => {
    // 将时间戳转换为分钟级别（Unix 时间戳，秒级）
    const minuteTimestamp = Math.floor(item.time / 60) * 60;
    const existing = minuteMap.get(minuteTimestamp) || { totalPrice: 0, totalFullCount: 0 };
    minuteMap.set(minuteTimestamp, {
      totalPrice: existing.totalPrice + item.price * item.full_count,
      totalFullCount: existing.totalFullCount + item.full_count,
    });
  });

  // 转换为数组，包含时间字符串和平均出价
  const result: Array<{ time: string; price: number; timestamp: number }> = [];
  
  minuteMap.forEach(({ totalPrice, totalFullCount }, timestamp) => {
    const dateTime = new Date(timestamp * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    const timeStr = `${hours}:${minutes}`;
    
    // 计算平均出价：总出价 / 总 full_count（单位是分）
    const avgPriceInFen = totalFullCount > 0 ? totalPrice / totalFullCount : 0;
    // 将分转换为元（除以100），保留两位小数
    const avgPriceInYuan = avgPriceInFen / 100;
    
    result.push({
      time: timeStr,
      price: Number(avgPriceInYuan.toFixed(2)), // 保留两位小数
      timestamp: timestamp,
    });
  });

  // 按时间戳排序
  return result.sort((a, b) => a.timestamp - b.timestamp);
}

// 图表配置 - 广告请求接收层监控（count 数据）
const requestChartOption = computed<EChartsOption>(() => {
  // 计算当前时间的前一分钟的时间戳（秒级）
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  
  // 处理数据：合并相同 time 的数据，计算 count 总和
  const todayProcessed = processCountData(todayData.value)
    .filter(item => item.timestamp <= oneMinuteAgo); // 只显示到当前时间的前一分钟

  // 获取所有唯一的时间戳，用于生成横坐标
  const sortedTimestamps = todayProcessed.map(item => item.timestamp).sort((a, b) => a - b);

  // 获取对应的 count 值
  const todayCounts = todayProcessed
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(item => item.count);

  // 生成横坐标标签（时间字符串）
  const timeLabels = sortedTimestamps.map(ts => {
    const dateTime = new Date(ts * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    const seconds = String(dateTime.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  });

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
    legend: {
      data: ['请求数'],
      top: 8,
      right: 'center',
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'inside', // 内置型数据区域缩放组件
        start: 0,
        end: 100,
        minValueSpan: 10, // 最小显示10个数据点
      },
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

// 图表配置 - 广告接收层QPS
const qpsChartOption = computed<EChartsOption>(() => {
  // 计算当前时间的前一分钟的时间戳（秒级）
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  
  // 处理数据：按分钟聚合，计算QPS
  const todayProcessed = processQpsData(todayData.value)
    .filter(item => item.timestamp <= oneMinuteAgo); // 只显示到当前时间的前一分钟

  // 获取所有唯一的时间戳，用于生成横坐标
  const sortedTimestamps = todayProcessed.map(item => item.timestamp).sort((a, b) => a - b);

  // 获取对应的QPS值
  const todayQps = todayProcessed
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(item => item.qps);

  // 生成横坐标标签（时间字符串）
  const timeLabels = sortedTimestamps.map(ts => {
    const dateTime = new Date(ts * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  });

  return {
    tooltip: {
      trigger: 'axis',
      formatter: (params: any) => {
        if (Array.isArray(params)) {
          const timeValue = params[0].axisValue;
          let result = `${timeValue}<br/>`;
          params.forEach((param: any) => {
            if (param.value !== null && param.value !== undefined) {
              result += `${param.marker}${param.seriesName}: ${Math.round(param.value)} 次/秒<br/>`;
            }
          });
          return result;
        }
        return '';
      },
    },
    legend: {
      data: ['QPS'],
      top: 8,
      right: 'center',
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'inside', // 内置型数据区域缩放组件
        start: 0,
        end: 100,
        minValueSpan: 10, // 最小显示10个数据点
      },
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
      name: 'QPS 次/秒',
      axisLabel: {
        formatter: (value: number) => {
          const roundedValue = Math.round(value);
          if (roundedValue >= 10000) {
            return `${Math.round(roundedValue / 10000)}万 次/秒`;
          }
          return roundedValue + ' 次/秒';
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

// 图表配置 - 广告结果返回层监控（count/full_count 数据）
const responseChartOption = computed<EChartsOption>(() => {
  // 计算当前时间的前一分钟的时间戳（秒级）
  const currentTimestamp = Math.floor(Date.now() / 1000);
  const oneMinuteAgo = currentTimestamp - 60;
  
  // 处理数据：合并相同 time 的数据，计算响应率百分比
  const todayProcessed = processRateData(todayData.value)
    .filter(item => item.timestamp <= oneMinuteAgo); // 只显示到当前时间的前一分钟

  // 获取所有唯一的时间戳，用于生成横坐标
  const sortedTimestamps = todayProcessed.map(item => item.timestamp).sort((a, b) => a - b);

  // 获取对应的响应率百分比值
  const todayRates = todayProcessed
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(item => item.rate);

  // 生成横坐标标签（时间字符串）
  const timeLabels = sortedTimestamps.map(ts => {
    const dateTime = new Date(ts * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    const seconds = String(dateTime.getSeconds()).padStart(2, '0');
    return `${hours}:${minutes}:${seconds}`;
  });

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
    legend: {
      data: ['响应率'],
      top: 8,
      right: 'center',
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'inside', // 内置型数据区域缩放组件
        start: 0,
        end: 100,
        minValueSpan: 10, // 最小显示10个数据点
      },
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
  
  // 处理数据：按分钟聚合，计算平均耗时
  const todayProcessed = processLatencyData(todayData.value)
    .filter(item => item.timestamp <= oneMinuteAgo); // 只显示到当前时间的前一分钟

  // 获取所有唯一的时间戳，用于生成横坐标
  const sortedTimestamps = todayProcessed.map(item => item.timestamp).sort((a, b) => a - b);

  // 获取对应的平均耗时值
  const todayLatencies = todayProcessed
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(item => item.latency);

  // 生成横坐标标签（时间字符串）
  const timeLabels = sortedTimestamps.map(ts => {
    const dateTime = new Date(ts * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  });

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
    legend: {
      data: ['平均耗时'],
      top: 8,
      right: 'center',
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'inside', // 内置型数据区域缩放组件
        start: 0,
        end: 100,
        minValueSpan: 10, // 最小显示10个数据点
      },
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
  
  // 处理数据：按分钟聚合，计算平均出价
  const todayProcessed = processPriceData(todayData.value)
    .filter(item => item.timestamp <= oneMinuteAgo); // 只显示到当前时间的前一分钟

  // 获取所有唯一的时间戳，用于生成横坐标
  const sortedTimestamps = todayProcessed.map(item => item.timestamp).sort((a, b) => a - b);

  // 获取对应的平均出价值
  const todayPrices = todayProcessed
    .sort((a, b) => a.timestamp - b.timestamp)
    .map(item => item.price);

  // 生成横坐标标签（时间字符串）
  const timeLabels = sortedTimestamps.map(ts => {
    const dateTime = new Date(ts * 1000);
    const hours = String(dateTime.getHours()).padStart(2, '0');
    const minutes = String(dateTime.getMinutes()).padStart(2, '0');
    return `${hours}:${minutes}`;
  });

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
    legend: {
      data: ['平均出价'],
      top: 8,
      right: 'center',
    },
    grid: {
      left: 48,
      right: 48,
      top: 72,
      bottom: 80, // 为底部 dataZoom 留出空间
    },
    dataZoom: [
      {
        type: 'inside', // 内置型数据区域缩放组件
        start: 0,
        end: 100,
        minValueSpan: 10, // 最小显示10个数据点
      },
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

