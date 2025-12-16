<template>
  <div class="adboard-page">
    <div class="filter-area">
      <div class="filter-controls">
        <el-select v-model="hourB" placeholder="数据指标" class="filter-select">
          <el-option label="曝光" value="imp" />
          <el-option label="点击" value="click" />
        </el-select>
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
          />
        </div>
        <el-select
          v-model="hourMid"
          placeholder="媒体"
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
        <el-select
          v-model="hourImpId"
          placeholder="媒体广告位"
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
        <el-select
          v-model="hourCid"
          placeholder="广告主"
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
        <el-select
          v-model="hourAdId"
          placeholder="广告主广告位"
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
        <el-button
          type="primary"
          :loading="hourLoading"
          @click="handleHourSearch"
          >搜索</el-button
        >
        <el-button @click="handleHourReset">重置</el-button>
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
        <el-select v-model="dayB" placeholder="数据指标" class="filter-select">
          <el-option label="曝光" value="imp" />
          <el-option label="点击" value="click" />
        </el-select>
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
          />
        </div>
        <el-select
          v-model="dayMid"
          placeholder="媒体"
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
        <el-select
          v-model="dayImpId"
          placeholder="媒体广告位"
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
        <el-select
          v-model="dayCid"
          placeholder="广告主"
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
        <el-select
          v-model="dayAdId"
          placeholder="广告主广告位"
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
        <el-button type="primary" :loading="dayLoading" @click="handleDaySearch"
          >搜索</el-button
        >
        <el-button @click="handleDayReset">重置</el-button>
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
import { ref, computed, onMounted } from 'vue';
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
const hourCid = ref<string | null>(null);
const hourAdId = ref<string | null>(null);
const hourMid = ref<string | null>(null);
const hourImpId = ref<string | null>(null);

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
// imp 下拉选项：默认使用 mid=101 获取一次，不与 mid 联动
const impIdOptions = ref<Array<{ label: string; value: string }>>([]);
async function fetchDefaultImpOptions() {
  try {
    const res = await getImpList('101');
    const ids = res?.data ?? [];
    impIdOptions.value = ids.map((id: string) => ({ label: id, value: id }));
  } catch (e) {
    ElMessage.error(`获取广告主广告位失败：${(e as Error).message}`);
  }
}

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
    text: '上月',
    value: () => {
      const t = new Date();
      const y = t.getFullYear();
      const m = t.getMonth();
      const s = new Date(y, m - 1, 1);
      const e = new Date(y, m, 0);
      return [s, e];
    },
  },
  {
    text: '本月',
    value: () => {
      const t = new Date();
      const y = t.getFullYear();
      const m = t.getMonth();
      const s = new Date(y, m, 1);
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
  {
    text: '过去30天',
    value: () => {
      const t = new Date();
      const s = new Date(t);
      s.setDate(t.getDate() - 29);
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
      mid: hourMid.value ? String(hourMid.value) : '0',
      imp_id: hourImpId.value ? String(hourImpId.value) : '0',
      cid: hourCid.value ? String(hourCid.value) : '0',
      ad_id: hourAdId.value ? String(hourAdId.value) : '',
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
    tooltip: { trigger: 'axis' },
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
    tooltip: { trigger: 'axis' },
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
  hourCid.value = null;
  hourAdId.value = null;
  hourMid.value = null;
  hourImpId.value = null;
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

// 进入页面自动发起首次请求（使用默认昨天-今天）
onMounted(() => {
  // 先加载 imp 下拉的默认选项（mid=101），再拉取图表数据
  fetchCidOptions();
  fetchMidOptions();
  fetchDefaultImpOptions();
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
}
.filter-controls {
  @include display-flex;
  gap: $spacing-medium;
  flex-wrap: wrap;
}
.filter-input,
.filter-select {
  width: 200px;
}
.filter-date-range {
  width: calc(200px * 2 + #{$spacing-medium}) !important;
}
.filter-date-range :deep(.el-date-editor) {
  width: 100% !important;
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
  .filter-controls {
    gap: $spacing-small;
  }
  .filter-input,
  .filter-select {
    width: 160px;
  }
  .filter-date-range {
    width: calc(160px * 2 + #{$spacing-small}) !important;
  }
  .content-area {
    padding: 16px;
  }
}
@include mobile {
  .filter-controls {
    gap: $spacing-small;
  }
  .filter-input,
  .filter-select {
    width: 140px;
  }
  .filter-date-range {
    width: calc(140px * 2 + #{$spacing-small}) !important;
  }
  .content-area {
    padding: 12px;
  }
}
@include small-mobile {
  .filter-controls {
    gap: $spacing-tiny;
  }
  .filter-input,
  .filter-select {
    width: 120px;
  }
  .filter-date-range {
    width: calc(120px * 2 + #{$spacing-tiny}) !important;
  }
}
</style>
