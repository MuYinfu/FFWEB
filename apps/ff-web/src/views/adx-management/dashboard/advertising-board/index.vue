<template>
  <div class="adboard-page">
    <div class="filter-area">
      <div class="filter-controls">
        <div class="filter-item">
          <label class="filter-label">数据指标:</label>
          <el-select v-model="hourB" placeholder="数据指标" class="filter-select">
            <el-option label="曝光" value="imp" />
            <el-option label="点击" value="click" />
          </el-select>
        </div>
        <div class="filter-item filter-date-range-item">
          <label class="filter-label">日期范围:</label>
          <div class="filter-date-range">
            <el-date-picker
              v-model="hourTimeRange"
              type="daterange"
              unlink-panels
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              :shortcuts="rangeShortcuts"
              @change="handleHourTimeRangeChange"
            />
          </div>
        </div>
        <div class="filter-item">
          <label class="filter-label">媒体:</label>
          <el-select
            v-model="mid"
            placeholder="请选择或输入媒体ID"
            class="filter-select"
            clearable
            filterable
          >
            <el-option
              v-for="m in midOptions"
              :key="m.value"
              :label="m.label"
              :value="m.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">媒体广告位:</label>
          <el-select
            v-model="imp_id"
            placeholder="请选择或输入媒体广告位ID"
            class="filter-select"
            clearable
            filterable
          >
            <el-option
              v-for="s in impIdOptions"
              :key="s.value"
              :label="s.label"
              :value="s.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">广告主ID:</label>
          <el-select
            v-model="cid"
            placeholder="请选择或输入广告主ID"
            class="filter-select"
            clearable
            filterable
          >
            <el-option
              v-for="a in cidOptions"
              :key="a.value"
              :label="a.label"
              :value="a.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">广告主广告位ID:</label>
          <el-select
            v-model="ad_id"
            placeholder="请选择或输入广告主广告位ID"
            class="filter-select"
            clearable
            filterable
          >
            <el-option
              v-for="sa in adIdOptions"
              :key="sa.value"
              :label="sa.label"
              :value="sa.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <el-button
            type="primary"
            :loading="hourLoading"
            @click="handleHourSearch"
            >搜索</el-button
          >
          <el-button @click="handleHourReset">重置</el-button>
        </div>
      </div>
    </div>

    <!-- 内容区：示例看板图表 -->
    <div class="content-area">
      <div class="chart-title">按小时汇总</div>
      <div
        class="chart-section"
        v-loading="hourLoading"
        element-loading-text="加载中..."
        element-loading-background="rgba(255, 255, 255, 0.6)"
      >
        <v-chart class="adboard-chart" :option="chartOption" autoresize />
      </div>
    </div>

    <div class="filter-area">
      <div class="filter-controls">
        <div class="filter-item">
          <label class="filter-label">数据指标:</label>
          <el-select v-model="dayB" placeholder="数据指标" class="filter-select">
            <el-option label="曝光" value="imp" />
            <el-option label="点击" value="click" />
          </el-select>
        </div>
        <div class="filter-item filter-date-range-item">
          <label class="filter-label">日期范围:</label>
          <div class="filter-date-range">
            <el-date-picker
              v-model="dayTimeRange"
              type="daterange"
              unlink-panels
              range-separator="至"
              start-placeholder="开始日期"
              end-placeholder="结束日期"
              value-format="YYYY-MM-DD"
              :shortcuts="rangeShortcuts"
              @change="handleDayTimeRangeChange"
            />
          </div>
        </div>
        <div class="filter-item">
          <label class="filter-label">媒体ID:</label>
          <el-select
            v-model="dayMid"
            placeholder="请选择媒体ID"
            class="filter-select"
            clearable
          >
            <el-option
              v-for="m in midOptions"
              :key="m.value"
              :label="m.label"
              :value="m.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">媒体广告位ID:</label>
          <el-select
            v-model="dayImpId"
            placeholder="请选择媒体广告位ID"
            class="filter-select"
            clearable
          >
            <el-option
              v-for="s in impIdOptions"
              :key="s.value"
              :label="s.label"
              :value="s.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">广告主ID:</label>
          <el-select
            v-model="dayCid"
            placeholder="请选择广告主ID"
            class="filter-select"
            clearable
          >
            <el-option
              v-for="a in cidOptions"
              :key="a.value"
              :label="a.label"
              :value="a.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">广告主广告位ID:</label>
          <el-select
            v-model="dayAdId"
            placeholder="请选择广告主广告位ID"
            class="filter-select"
            clearable
          >
            <el-option
              v-for="sa in adIdOptions"
              :key="sa.value"
              :label="sa.label"
              :value="sa.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <el-button type="primary" :loading="dayLoading" @click="handleDaySearch"
            >搜索</el-button
          >
          <el-button @click="handleDayReset">重置</el-button>
        </div>
      </div>
    </div>
    <div class="content-area">
      <!-- 新增：按天汇总图表（使用提供的 mock 数据） -->
      <div class="chart-title">按天汇总</div>
      <div
        class="chart-section"
        v-loading="dayLoading"
        element-loading-text="加载中..."
        element-loading-background="rgba(255, 255, 255, 0.6)"
      >
        <v-chart class="adboard-chart" :option="dayChartOption" autoresize />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import VChart from 'vue-echarts';
import type { EChartsOption } from 'echarts';
import { use } from 'echarts/core';
import { LineChart, BarChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
} from 'echarts/components';
import { ElMessage } from 'element-plus';
import {
  getAdxHour,
  getAdxDay,
  getImpList,
  getCidList,
  getMidList,
  getAdidList,
} from '@/api/adx-dashboard';
use([
  LineChart,
  BarChart,
  CanvasRenderer,
  GridComponent,
  TooltipComponent,
  LegendComponent,
]);

const hourB = ref<'imp' | 'click'>('imp');
const hourTimeRange = ref<[string, string] | null>(null);
const cid = ref<string | null>(null);
const ad_id = ref<string | null>(null);
const mid = ref<string | null>(null);
const imp_id = ref<string | null>(null);

const dayB = ref<'imp' | 'click'>('imp');
const dayTimeRange = ref<[string, string] | null>(null);
const dayCid = ref<string | null>(null);
const dayAdId = ref<string | null>(null);
const dayMid = ref<string | null>(null);
const dayImpId = ref<string | null>(null);

// 选项与级联（示例数据）
const cidOptions = ref<Array<{ label: string; value: string }>>([]);
async function fetchCidOptions() {
  try {
    const res = await getCidList();
    const ids = res?.data ?? [];
    cidOptions.value = ids.map((id: string) => ({ label: id, value: id }));
  } catch (e) {
    ElMessage.error(`获取媒体列表失败：${(e as Error).message}`);
  }
}
const adIdOptions = ref<Array<{ label: string; value: string }>>([]);

const midOptions = ref<Array<{ label: string; value: string }>>([]);
async function fetchMidOptions() {
  try {
    const res = await getMidList();
    const ids = res?.data ?? [];
    midOptions.value = ids.map((id: string) => ({ label: id, value: id }));
  } catch (e) {
    ElMessage.error(`获取广告主列表失败：${(e as Error).message}`);
  }
}
// 媒体广告位选项：根据 mid 动态获取
const impIdOptions = ref<Array<{ label: string; value: string }>>([]);
// 广告主广告位选项：根据 cid 动态获取

// 默认日期范围：昨天-今天（YYYY-MM-DD）
function formatDate(date: Date) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}
function getYesterdayAndToday(): [string, string] {
  const today = new Date();
  const yesterday = new Date(today);
  yesterday.setDate(today.getDate() - 1);
  return [formatDate(yesterday), formatDate(today)];
}
function getLast7Days(): [string, string] {
  const today = new Date();
  const start = new Date(today);
  start.setDate(today.getDate() - 6);
  return [formatDate(start), formatDate(today)];
}
function startOfWeek(d: Date) {
  const day = d.getDay();
  const offset = day === 0 ? 6 : day - 1;
  const start = new Date(d);
  start.setDate(d.getDate() - offset);
  start.setHours(0, 0, 0, 0);
  return start;
}
const rangeShortcuts: Array<{ text: string; value: () => [Date, Date] }> = [
  {
    text: '昨天',
    value: () => {
      const t = new Date();
      const y = new Date(t);
      y.setDate(t.getDate() - 1);
      return [y, y];
    },
  },
  {
    text: '今天',
    value: () => {
      const t = new Date();
      return [t, t];
    },
  },
  {
    text: '上周',
    value: () => {
      const t = new Date();
      const lw = new Date(t);
      lw.setDate(t.getDate() - 7);
      const s = startOfWeek(lw);
      const e = new Date(s);
      e.setDate(s.getDate() + 6);
      return [s, e];
    },
  },
  {
    text: '本周',
    value: () => {
      const t = new Date();
      const s = startOfWeek(t);
      return [s, t];
    },
  },
  {
    text: '过去7天',
    value: () => {
      const t = new Date();
      const s = new Date(t);
      s.setDate(t.getDate() - 6);
      return [s, t];
    },
  },
];
const [defaultStart, defaultEnd] = getYesterdayAndToday();
hourTimeRange.value = [defaultStart, defaultEnd];
const [weekStart, weekEnd] = getLast7Days();
dayTimeRange.value = [weekStart, weekEnd];

// API对接（拍平 day-hour 为连续时间轴）
type ApiPoint = { x: string; y: number };
type ApiDay = { day: string; data: ApiPoint[] };
const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const seriesFromApi = ref<{ name: string; data: Array<number | null> }[]>([]);
const hourLoading = ref(false);

// 天级别图表数据
const dayLabels = ref<string[]>([]);
const dayValues = ref<number[]>([]);
const dayLoading = ref(false);

function toYYYYMMDD(d: string) {
  return d.replace(/-/g, '');
}
function formatDayLabel(yyyymmdd: string) {
  if (!yyyymmdd || yyyymmdd.length !== 8) return yyyymmdd;
  return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
}

// 校验日期范围是否超过7天
function validateDateRange(
  timeRange: [string, string] | null
): boolean {
  if (!timeRange || timeRange.length !== 2) {
    return true; // 如果为空，不校验
  }
  const [startDate, endDate] = timeRange;
  const start = new Date(startDate);
  const end = new Date(endDate);
  // 计算天数差（毫秒转天数）
  const diffTime = Math.abs(end.getTime() - start.getTime());
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
  // 如果超过7天，返回 false
  if (diffDays > 7) {
    ElMessage.error('时间区间不能超过7天');
    return false;
  }
  return true;
}

// 按小时汇总时间区间变化处理
function handleHourTimeRangeChange(value: [string, string] | null) {
  if (value && value.length === 2) {
    const isValid = validateDateRange(value);
    if (!isValid) {
      // 如果超过7天，清空已选中的时间
      hourTimeRange.value = null;
    }
  }
}

// 按天汇总时间区间变化处理
function handleDayTimeRangeChange(value: [string, string] | null) {
  if (value && value.length === 2) {
    const isValid = validateDateRange(value);
    if (!isValid) {
      // 如果超过7天，清空已选中的时间
      dayTimeRange.value = null;
    }
  }
}

async function fetchHourData() {
  if (!hourTimeRange.value || hourTimeRange.value.length !== 2) {
    ElMessage.warning('请先选择小时汇总的日期范围');
    return;
  }
  const [startDate, endDate] = hourTimeRange.value;
  const startKey = toYYYYMMDD(startDate);
  const endKey = toYYYYMMDD(endDate);
  hourLoading.value = true;
  try {
    const json = await getAdxHour({
      start: startKey,
      end: endKey,
      mid: mid.value ? String(mid.value) : '0',
      imp_id: imp_id.value ? String(imp_id.value) : '0',
      cid: cid.value ? String(cid.value) : '0',
      ad_id: ad_id.value ? String(ad_id.value) : '',
      b: hourB.value,
    });
    const days: ApiDay[] = json?.data ?? [];
    const s: { name: string; data: Array<number | null> }[] = [];
    days.forEach((d) => {
      if (d.day < startKey || d.day > endKey) return;
      const map = new Map<string, number>();
      (d.data || []).forEach((p) => map.set(p.x, p.y));
      const arr = hours.map((h) => (map.has(h) ? map.get(h)! : null));
      const hasAnyValue = arr.some((v) => v !== null);
      if (!hasAnyValue) return;
      s.push({ name: d.day, data: arr });
    });
    seriesFromApi.value = s;
  } catch (e) {
    ElMessage.error(`获取按小时数据失败：${(e as Error).message}`);
  } finally {
    hourLoading.value = false;
  }
}

async function fetchDayData() {
  if (!dayTimeRange.value || dayTimeRange.value.length !== 2) {
    ElMessage.warning('请先选择按天汇总的日期范围');
    return;
  }
  const [startDate, endDate] = dayTimeRange.value;
  const startKey = toYYYYMMDD(startDate);
  const endKey = toYYYYMMDD(endDate);
  dayLoading.value = true;
  try {
    const dayJson = await getAdxDay({
      start: startKey,
      end: endKey,
      mid: dayMid.value ? String(dayMid.value) : '0',
      imp_id: dayImpId.value ? String(dayImpId.value) : '0',
      cid: dayCid.value ? String(dayCid.value) : '0',
      ad_id: dayAdId.value ? String(dayAdId.value) : '',
      b: dayB.value,
    });
    const dayData = dayJson?.data ?? [];
    const filtered = dayData.filter((p) => p.x >= startKey && p.x <= endKey);
    filtered.sort((a, b) => (a.x > b.x ? 1 : a.x < b.x ? -1 : 0));
    dayLabels.value = filtered.map((p) => formatDayLabel(p.x));
    dayValues.value = filtered.map((p) => p.y);
  } catch (e) {
    ElMessage.error(`获取按天数据失败：${(e as Error).message}`);
  } finally {
    dayLoading.value = false;
  }
}

// 图表：天级别对比，每个 day 一条曲线，x 轴为 00-23 小时
const chartOption = computed<EChartsOption>(() => {
  const metricName = hourB.value === 'imp' ? '曝光量' : '点击量';
  return {
    tooltip: {
      trigger: 'axis',
      // 使用自定义 formatter 显示日期+小时格式，样式与 dayChartOption 保持一致（使用 ECharts 默认样式）
      formatter: (params: any) => {
        if (!params || params.length === 0) return '';
        // 获取当前 hover 的小时索引
        const hourIndex = params[0].dataIndex;
        const hourStr = hours[hourIndex];
        // 构建 tooltip 内容
        let result = '';
        params.forEach((param: any, index: number) => {
          // 获取该系列的日期（seriesName 格式为 YYYYMMDD）
          const dateStr = param.seriesName;
          // 格式化日期：YYYYMMDD -> yyyy-mm-dd
          let formattedDate = dateStr;
          if (dateStr && dateStr.length === 8) {
            formattedDate = `${dateStr.slice(0, 4)}-${dateStr.slice(4, 6)}-${dateStr.slice(6, 8)}`;
          }
          // 第一行显示第一条曲线的日期+小时
          if (index === 0) {
            result += `${formattedDate} ${hourStr}<br/>`;
          }
          // 每条曲线显示其点击量/曝光量，前面添加与线条颜色一致的圆点
          const value = param.value !== null && param.value !== undefined ? param.value : 0;
          const color = param.color || '#5470c6'; // 获取系列颜色，默认蓝色
          result += `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background-color:${color};margin-right:8px;"></span>${metricName} ${value}<br/>`;
        });
        return result;
      },
    },
    legend: {
      data: seriesFromApi.value.map((s) => s.name),
      top: 8,
      left: 'center',
    },
    grid: { left: 24, right: 24, top: 72, bottom: 48 },
    xAxis: { type: 'category', data: hours, name: '小时' },
    yAxis: { type: 'value', name: metricName },
    series: seriesFromApi.value.map((s) => ({
      name: s.name,
      type: 'line',
      data: s.data,
      smooth: true,
      showSymbol: false,
    })),
  } as EChartsOption;
});

// 新增：按天汇总图表配置（单条指标曲线/柱状）
const dayChartOption = computed<EChartsOption>(() => {
  const metricName = dayB.value === 'imp' ? '曝光量' : '点击量';
  return {
    tooltip: {
      trigger: 'axis',
      // 使用自定义 formatter 添加圆点，样式与 chartOption 保持一致
      formatter: (params: any) => {
        if (!params || params.length === 0) return '';
        const param = params[0];
        // 显示日期
        let result = `${param.axisValue}<br/>`;
        // 显示指标值，前面添加与线条颜色一致的圆点
        const value = param.value !== null && param.value !== undefined ? param.value : 0;
        const color = param.color || '#5470c6'; // 获取系列颜色，默认蓝色
        result += `<span style="display:inline-block;width:10px;height:10px;border-radius:50%;background-color:${color};margin-right:8px;"></span>${metricName} ${value}`;
        return result;
      },
    },
    legend: { show: false },
    grid: { left: 24, right: 24, top: 72, bottom: 48 },
    xAxis: { type: 'category', data: dayLabels.value, name: '日期' },
    yAxis: { type: 'value', name: metricName },
    series: [
      {
        name: metricName,
        type: 'line',
        data: dayValues.value,
        smooth: true,
        showSymbol: false,
      },
    ],
  } as EChartsOption;
});

function handleHourSearch() {
  fetchHourData();
}
function handleHourReset() {
  hourB.value = 'imp';
  hourTimeRange.value = null;
  cid.value = null;
  ad_id.value = null;
  mid.value = null;
  imp_id.value = null;
  seriesFromApi.value = [];
}
function handleDaySearch() {
  fetchDayData();
}
function handleDayReset() {
  dayB.value = 'imp';
  dayTimeRange.value = null;
  dayCid.value = null;
  dayAdId.value = null;
  dayMid.value = null;
  dayImpId.value = null;
  dayLabels.value = [];
  dayValues.value = [];
}

// 监听 mid 变化，获取对应的媒体广告位列表
watch(() => mid.value, async (newMid) => {
  imp_id.value = null;
  impIdOptions.value = [];
  if (newMid) {
    try {
      const response = await getImpList(newMid);
      if (response?.data) {
        impIdOptions.value = response.data.map((item) => ({
          label: item,
          value: item,
        }));
      }
    } catch (error) {
      console.error('获取媒体广告位列表失败:', error);
    }
  }
});

// 监听 cid 变化，获取对应的广告主广告位列表
watch(() => cid.value, async (newCid) => {
  ad_id.value = null;
  adIdOptions.value = [];
  if (newCid) {
    try {
      const response = await getAdidList(newCid);
      if (response?.data) {
        adIdOptions.value = response.data.map((item) => ({
          label: item,
          value: item,
        }));
      }
    } catch (error) {
      console.error('获取广告主广告位列表失败:', error);
    }
  }
});

// 进入页面自动发起首次请求（使用默认昨天-今天）
onMounted(() => {
  fetchCidOptions();
  fetchMidOptions();
  fetchHourData();
  fetchDayData();
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;
.adboard-page {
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
      &.filter-date-range-item {
        width: calc(280px * 2 + #{$spacing-medium});
        .filter-date-range {
          flex: 1;
          :deep(.el-date-editor) {
            width: 100% !important;
          }
        }
      }
    }
  }
}
.content-area {
  background: $bg-white;
  padding: 24px;
}
.chart-title {
  text-align: center;
  font-weight: 600;
  padding: 8px 0;
  color: $text-dark;
}
.chart-section {
  padding: 0;
  margin-bottom: $spacing-medium;
}
.chart-title + .chart-section {
  margin-top: $spacing-small;
}
.chart-section + .chart-title {
  margin-top: $spacing-medium;
}
.adboard-chart {
  width: 100%;
  height: 380px;
}
@include tablet {
  .filter-area {
    .filter-controls {
      gap: $spacing-small;
      .filter-item {
        width: 240px;
        &.filter-date-range-item {
          width: calc(240px * 2 + #{$spacing-small});
        }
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
        &.filter-date-range-item {
          width: calc(200px * 2 + #{$spacing-small});
        }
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
        &.filter-date-range-item {
          width: calc(180px * 2 + #{$spacing-tiny});
        }
      }
    }
  }
}
</style>
