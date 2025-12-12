<template>
  <div class="adboard-page">
    <!-- 筛选区，与广告请求明细一致 -->
    <div class="filter-area">
      <div class="filter-controls">
        <!-- 1. 数据指标 (b): 默认选择第一项 imp -->
        <el-select v-model="b" placeholder="数据指标" class="filter-select">
          <el-option label="曝光" value="imp" />
          <el-option label="点击" value="click" />
        </el-select>
        <!-- 2. 时间 (date range) -->
        <div class="filter-date-range">
          <el-date-picker
            v-model="timeRange"
            type="daterange"
            unlink-panels
            range-separator="至"
            start-placeholder="开始日期"
            end-placeholder="结束日期"
            value-format="YYYY-MM-DD"
          />
        </div>
        <!-- 3. 媒体 (cid) -->
        <el-select
          v-model="cid"
          placeholder="媒体"
          class="filter-select"
          clearable
        >
          <el-option
            v-for="m in cidOptions"
            :key="m.value"
            :label="m.label"
            :value="m.value"
          />
        </el-select>
        <!-- 4. 媒体广告位 (ad_id) 级联于媒体 -->
        <el-select
          v-model="ad_id"
          placeholder="媒体广告位"
          class="filter-select"
          clearable
        >
          <el-option
            v-for="s in adIdOptions"
            :key="s.value"
            :label="s.label"
            :value="s.value"
          />
        </el-select>
        <!-- 5. 广告主 (mid) -->
        <el-select
          v-model="mid"
          placeholder="广告主"
          class="filter-select"
          clearable
        >
          <el-option
            v-for="a in midOptions"
            :key="a.value"
            :label="a.label"
            :value="a.value"
          />
        </el-select>
        <!-- 6. 广告主广告位 (imp_id) 级联于广告主 -->
        <el-select
          v-model="imp_id"
          placeholder="广告主广告位"
          class="filter-select"
          clearable
        >
          <el-option
            v-for="sa in impIdOptions"
            :key="sa.value"
            :label="sa.label"
            :value="sa.value"
          />
        </el-select>
        <el-button type="primary" :loading="loading" @click="handleSearch"
          >搜索</el-button
        >
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 内容区：示例看板图表 -->
    <div
      class="content-area"
      v-loading="loading"
      element-loading-text="加载中..."
      element-loading-background="rgba(255, 255, 255, 0.6)"
    >
      <div class="chart-title">按小时汇总</div>
      <div class="chart-section">
        <v-chart class="adboard-chart" :option="chartOption" autoresize />
      </div>

      <!-- 新增：按天汇总图表（使用提供的 mock 数据） -->
      <div class="chart-title">按天汇总</div>
      <div class="chart-section">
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

// 筛选模型（按需求字段命名）
const b = ref<'imp' | 'click'>('imp'); // 数据指标，默认第一项 imp
const timeRange = ref<[string, string] | null>(null); // 日期范围，格式 YYYY-MM-DD
const cid = ref<string | null>(null); // 媒体
const ad_id = ref<string | null>(null); // 媒体广告位
const mid = ref<string | null>(null); // 广告主
const imp_id = ref<string | null>(null); // 广告主广告位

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
// 初始化默认日期
const [defaultStart, defaultEnd] = getYesterdayAndToday();
timeRange.value = [defaultStart, defaultEnd];

// API对接（拍平 day-hour 为连续时间轴）
type ApiPoint = { x: string; y: number };
type ApiDay = { day: string; data: ApiPoint[] };
const hours = Array.from({ length: 24 }, (_, i) => String(i).padStart(2, '0'));
const seriesFromApi = ref<{ name: string; data: Array<number | null> }[]>([]);
const loading = ref(false);

// 天级别图表数据
const dayLabels = ref<string[]>([]);
const dayValues = ref<number[]>([]);

function toYYYYMMDD(d: string) {
  return d.replace(/-/g, '');
}
function formatDayLabel(yyyymmdd: string) {
  if (!yyyymmdd || yyyymmdd.length !== 8) return yyyymmdd;
  return `${yyyymmdd.slice(0, 4)}-${yyyymmdd.slice(4, 6)}-${yyyymmdd.slice(6, 8)}`;
}

async function fetchBoardData() {
  if (!timeRange.value || timeRange.value.length !== 2) {
    ElMessage.warning('请先选择日期范围');
    return;
  }
  const [startDate, endDate] = timeRange.value;
  const startKey = toYYYYMMDD(startDate);
  const endKey = toYYYYMMDD(endDate);
  loading.value = true;
  try {
    // 调用小时级别接口（与mock结构一致）
    const json = await getAdxHour({
      start: startKey,
      end: endKey,
      mid: mid.value ? String(mid.value) : '0',
      imp_id: imp_id.value ? String(imp_id.value) : '0',
      cid: cid.value ? String(cid.value) : '0',
      ad_id: ad_id.value ? String(ad_id.value) : '',
      b: b.value,
    });
    const days: ApiDay[] = json?.data ?? [];
    const s: { name: string; data: Array<number | null> }[] = [];
    days.forEach((d) => {
      if (d.day < startKey || d.day > endKey) return;
      // 构建 day 的 00-23 数据，缺失小时以 null 填充
      const map = new Map<string, number>();
      (d.data || []).forEach((p) => map.set(p.x, p.y));
      const arr = hours.map((h) => (map.has(h) ? map.get(h)! : null));
      // 过滤：当一天所有小时都为空，则不展示该天曲线
      const hasAnyValue = arr.some((v) => v !== null);
      if (!hasAnyValue) return;
      s.push({ name: d.day, data: arr });
    });
    seriesFromApi.value = s;

    // 构建：按天汇总（调用天级别接口，结构与 mock 一致）
    const dayJson = await getAdxDay({
      start: startKey,
      end: endKey,
      mid: mid.value ? String(mid.value) : '0',
      imp_id: imp_id.value ? String(imp_id.value) : '0',
      cid: cid.value ? String(cid.value) : '0',
      ad_id: ad_id.value ? String(ad_id.value) : '',
      b: b.value,
    });
    const dayData = dayJson?.data ?? [];
    const filtered = dayData.filter((p) => p.x >= startKey && p.x <= endKey);
    // 保持按日期排序
    filtered.sort((a, b) => (a.x > b.x ? 1 : a.x < b.x ? -1 : 0));
    dayLabels.value = filtered.map((p) => formatDayLabel(p.x));
    dayValues.value = filtered.map((p) => p.y);
  } catch (e) {
    ElMessage.error(`获取看板数据失败：${(e as Error).message}`);
  } finally {
    loading.value = false;
  }
}

// 图表：天级别对比，每个 day 一条曲线，x 轴为 00-23 小时
const chartOption = computed<EChartsOption>(() => {
  const metricName = b.value === 'imp' ? '曝光量' : '点击量';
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
  const metricName = b.value === 'imp' ? '曝光量' : '点击量';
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

function handleSearch() {
  fetchBoardData();
}
function handleReset() {
  b.value = 'imp';
  timeRange.value = null;
  cid.value = null;
  ad_id.value = null;
  mid.value = null;
  imp_id.value = null;
  seriesFromApi.value = [];
  dayLabels.value = [];
  dayValues.value = [];
}

// 进入页面自动发起首次请求（使用默认昨天-今天）
onMounted(() => {
  // 先加载 imp 下拉的默认选项（mid=101），再拉取图表数据
  fetchCidOptions();
  fetchMidOptions();
  fetchDefaultImpOptions();
  fetchBoardData();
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
