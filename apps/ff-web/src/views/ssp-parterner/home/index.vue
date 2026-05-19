<template>
  <div class="ssp-home">
    <p class="ssp-home__welcome">
      <span class="ssp-home__company">{{ companyDisplayName }}</span
      >，欢迎登陆！
    </p>

    <div class="ssp-home__grid">
      <article
        class="stat-card stat-card--full"
        v-loading="loading.adSlots"
        element-loading-background="rgba(255,255,255,0.65)"
      >
        <header class="stat-card__head">
          <span class="stat-card__title">广告位数量</span>
          <el-button
            text
            class="stat-card__refresh"
            :icon="RefreshRight"
            :loading="loading.adSlots"
            circle
            aria-label="更新广告位数量"
            @click="refreshAdSlots"
          />
        </header>
        <div class="stat-card__body stat-card__body--row">
          <div class="stat-card__metric">
            <span class="stat-card__label">实时（开启）</span>
            <strong class="stat-card__value">{{ stats.adSlots.live }}</strong>
          </div>
          <div class="stat-card__metric">
            <span class="stat-card__label">昨日（开启）</span>
            <strong class="stat-card__value">{{ stats.adSlots.yesterday }}</strong>
          </div>
        </div>
      </article>

      <article
        v-for="item in primaryStatItems"
        :key="item.key"
        class="stat-card"
        v-loading="loading[item.key]"
        element-loading-background="rgba(255,255,255,0.65)"
      >
        <header class="stat-card__head">
          <span class="stat-card__title">{{ item.title }}</span>
          <el-button
            text
            class="stat-card__refresh"
            :icon="RefreshRight"
            :loading="loading[item.key]"
            circle
            :aria-label="`更新${item.title}`"
            @click="item.refresh"
          />
        </header>
        <div class="stat-card__body">
          <strong class="stat-card__value stat-card__value--hero">{{
            formatStatValue(item.key, stats[item.key].live)
          }}</strong>
          <p class="stat-card__yesterday">
            昨日 {{ formatStatValue(item.key, stats[item.key].yesterday) }}
          </p>
        </div>
      </article>
    </div>

    <div class="ssp-home__charts">
      <section
        class="chart-card"
        v-loading="loading.revenueShare"
        element-loading-background="rgba(255,255,255,0.65)"
      >
        <header class="chart-card__head">
          <span class="chart-card__title">昨日收入占比</span>
          <el-button
            text
            class="stat-card__refresh"
            :icon="RefreshRight"
            :loading="loading.revenueShare"
            circle
            aria-label="更新昨日收入占比"
            @click="refreshRevenueShare"
          />
        </header>
        <div class="chart-card__body chart-card__body--pie">
          <v-chart class="chart-card__chart" :option="pieOption" autoresize />
        </div>
      </section>

      <section
        class="chart-card"
        v-loading="loading.trend"
        element-loading-background="rgba(255,255,255,0.65)"
      >
        <header class="chart-card__head">
          <span class="chart-card__title">数据趋势</span>
          <el-button
            text
            class="stat-card__refresh"
            :icon="RefreshRight"
            :loading="loading.trend"
            circle
            aria-label="更新数据趋势"
            @click="refreshTrend"
          />
        </header>
        <p class="chart-card__hint">点击图例可隐藏或显示对应曲线（T-6 至 T 共 7 天）</p>
        <div class="chart-card__body">
          <v-chart class="chart-card__chart chart-card__chart--tall" :option="lineOption" autoresize />
        </div>
      </section>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, reactive, ref, shallowRef, watch } from 'vue';
import VChart from 'vue-echarts';
import { use } from 'echarts/core';
import { LineChart, PieChart } from 'echarts/charts';
import { CanvasRenderer } from 'echarts/renderers';
import {
  GridComponent,
  TooltipComponent,
  LegendComponent,
} from 'echarts/components';
import type { EChartsOption } from 'echarts';
import { RefreshRight } from '@element-plus/icons-vue';
import { authManager } from '@/utils/auth';

use([LineChart, PieChart, CanvasRenderer, GridComponent, TooltipComponent, LegendComponent]);

type StatKey =
  | 'requests'
  | 'fills'
  | 'fillRate'
  | 'impressions'
  | 'clicks'
  | 'ctr'
  | 'showRate'
  | 'cpm';

interface Pair {
  live: number;
  yesterday: number;
}

function pad2(n: number) {
  return String(n).padStart(2, '0');
}

function formatYYYYMMDD(d: Date) {
  return `${d.getFullYear()}${pad2(d.getMonth() + 1)}${pad2(d.getDate())}`;
}

function addDays(d: Date, delta: number) {
  const next = new Date(d);
  next.setDate(next.getDate() + delta);
  return next;
}

/** 前端演示用：后续替换为接口返回的 SSP 公司名称 */
const companyDisplayName = computed(() => {
  const u = authManager.getUserInfo();
  const name = (u?.company || u?.account_name || u?.username || '').trim();
  return name || 'SSP 合作方';
});

/** 收入（元）：SUM(imp 的 price)/100/1000；CPM = 收入/曝光量（与报表口径对齐后由接口给出） */
const stats = reactive({
  adSlots: { live: 0, yesterday: 0 } as Pair,
  requests: { live: 0, yesterday: 0 } as Pair,
  fills: { live: 0, yesterday: 0 } as Pair,
  fillRate: { live: 0, yesterday: 0 } as Pair,
  impressions: { live: 0, yesterday: 0 } as Pair,
  clicks: { live: 0, yesterday: 0 } as Pair,
  ctr: { live: 0, yesterday: 0 } as Pair,
  showRate: { live: 0, yesterday: 0 } as Pair,
  revenue: { live: 0, yesterday: 0 } as Pair,
  cpm: { live: 0, yesterday: 0 } as Pair,
});

const loading = reactive({
  adSlots: false,
  requests: false,
  fills: false,
  fillRate: false,
  impressions: false,
  clicks: false,
  ctr: false,
  showRate: false,
  cpm: false,
  revenueShare: false,
  trend: false,
});

function formatStatValue(key: StatKey | 'adSlots', value: number): string {
  if (key === 'adSlots') return String(Math.round(value));
  if (key === 'fillRate' || key === 'ctr' || key === 'showRate') {
    return `${(value * 100).toFixed(2)}%`;
  }
  if (key === 'cpm') return value.toFixed(2);
  if (value >= 1_000_000) return `${(value / 1_000_000).toFixed(2)}万`;
  if (value >= 10_000) return `${(value / 10_000).toFixed(2)}万`;
  return String(Math.round(value));
}

function mockDelay(ms = 420) {
  return new Promise<void>((resolve) => {
    setTimeout(resolve, ms);
  });
}

function jitter(n: number, ratio = 0.04) {
  const delta = n * ratio * (Math.random() - 0.5) * 2;
  return Math.max(0, Math.round(n + delta));
}

function recomputeDerived() {
  const r = stats.requests;
  const f = stats.fills;
  const i = stats.impressions;
  const c = stats.clicks;
  const rev = stats.revenue;

  const safeDiv = (a: number, b: number) => (b === 0 ? 0 : a / b);

  stats.fillRate.live = safeDiv(f.live, r.live);
  stats.fillRate.yesterday = safeDiv(f.yesterday, r.yesterday);
  stats.ctr.live = safeDiv(c.live, i.live);
  stats.ctr.yesterday = safeDiv(c.yesterday, i.yesterday);
  stats.showRate.live = safeDiv(i.live, f.live);
  stats.showRate.yesterday = safeDiv(i.yesterday, f.yesterday);
  stats.cpm.live = safeDiv(rev.live, i.live);
  stats.cpm.yesterday = safeDiv(rev.yesterday, i.yesterday);
}

async function refreshAdSlots() {
  loading.adSlots = true;
  await mockDelay();
  stats.adSlots.live = jitter(stats.adSlots.live, 0.08);
  stats.adSlots.yesterday = jitter(stats.adSlots.yesterday, 0.06);
  loading.adSlots = false;
}

async function refreshRequests() {
  loading.requests = true;
  await mockDelay();
  stats.requests.live = jitter(stats.requests.live, 0.03);
  stats.requests.yesterday = jitter(stats.requests.yesterday, 0.03);
  recomputeDerived();
  loading.requests = false;
}

async function refreshFills() {
  loading.fills = true;
  await mockDelay();
  stats.fills.live = jitter(stats.fills.live, 0.03);
  stats.fills.yesterday = jitter(stats.fills.yesterday, 0.03);
  recomputeDerived();
  loading.fills = false;
}

async function refreshFillRate() {
  loading.fillRate = true;
  await mockDelay();
  recomputeDerived();
  loading.fillRate = false;
}

async function refreshImpressions() {
  loading.impressions = true;
  await mockDelay();
  stats.impressions.live = jitter(stats.impressions.live, 0.03);
  stats.impressions.yesterday = jitter(stats.impressions.yesterday, 0.03);
  recomputeDerived();
  loading.impressions = false;
}

async function refreshClicks() {
  loading.clicks = true;
  await mockDelay();
  stats.clicks.live = jitter(stats.clicks.live, 0.04);
  stats.clicks.yesterday = jitter(stats.clicks.yesterday, 0.04);
  recomputeDerived();
  loading.clicks = false;
}

async function refreshCtr() {
  loading.ctr = true;
  await mockDelay();
  recomputeDerived();
  loading.ctr = false;
}

async function refreshShowRate() {
  loading.showRate = true;
  await mockDelay();
  recomputeDerived();
  loading.showRate = false;
}

async function refreshCpm() {
  loading.cpm = true;
  await mockDelay();
  stats.revenue.live = jitter(stats.revenue.live, 0.025);
  stats.revenue.yesterday = jitter(stats.revenue.yesterday, 0.025);
  recomputeDerived();
  loading.cpm = false;
}

const primaryStatItems = computed(() => [
  { key: 'requests' as const, title: '广告请求量', refresh: refreshRequests },
  { key: 'fills' as const, title: '广告填充量', refresh: refreshFills },
  { key: 'fillRate' as const, title: '广告填充率', refresh: refreshFillRate },
  { key: 'impressions' as const, title: '广告曝光量', refresh: refreshImpressions },
  { key: 'clicks' as const, title: '广告点击量', refresh: refreshClicks },
  { key: 'ctr' as const, title: '广告点击率', refresh: refreshCtr },
  { key: 'showRate' as const, title: '广告展现率', refresh: refreshShowRate },
  { key: 'cpm' as const, title: 'CPM(元)', refresh: refreshCpm },
]);

const revenueShare = reactive({
  ios: 0,
  android: 0,
});

const pieOption = shallowRef<EChartsOption>({});

function buildPieOption(): EChartsOption {
  return {
    tooltip: {
      trigger: 'item',
      formatter: '{b}: {c}% ({d}%)',
    },
    legend: {
      orient: 'vertical',
      right: '4%',
      top: 'center',
      data: ['iOS', 'android'],
    },
    color: ['#f5a623', '#409eff'],
    series: [
      {
        name: '昨日收入占比',
        type: 'pie',
        radius: ['40%', '68%'],
        center: ['38%', '50%'],
        avoidLabelOverlap: true,
        itemStyle: { borderRadius: 4, borderColor: '#fff', borderWidth: 2 },
        label: { show: true, formatter: '{b}\n{d}%' },
        data: [
          { value: Number(revenueShare.ios.toFixed(2)), name: 'iOS' },
          { value: Number(revenueShare.android.toFixed(2)), name: 'android' },
        ],
      },
    ],
  };
}

async function refreshRevenueShare() {
  loading.revenueShare = true;
  await mockDelay();
  const ios = 35 + Math.random() * 40;
  revenueShare.ios = ios;
  revenueShare.android = 100 - ios;
  pieOption.value = buildPieOption();
  loading.revenueShare = false;
}

/* ---------- 数据趋势 T-6..T（曝光、CTR、收入） ---------- */
interface TrendDay {
  date: string;
  impressions: number;
  ctr: number;
  revenue: number;
}

const trendDays = ref<TrendDay[]>([]);
const lineOption = shallowRef<EChartsOption>({});

function buildTrendSeriesData() {
  const today = new Date();
  const days: TrendDay[] = [];
  for (let k = -6; k <= 0; k += 1) {
    const d = addDays(today, k);
    const imp = 0 + Math.round(Math.random() * 0) + k * 0;
    const ctr = 0 + Math.random() * 0;
    const revenue = imp * (0 + Math.random() * 0) * 0;
    days.push({
      date: formatYYYYMMDD(d),
      impressions: imp,
      ctr,
      revenue: Number(revenue.toFixed(2)),
    });
  }
  return days;
}

function formatAxisImp(v: number) {
  if (v >= 10000) return `${v / 10000}万`;
  return String(v);
}

function buildLineOption(days: TrendDay[]): EChartsOption {
  const dates = days.map((x) => x.date);
  const imps = days.map((x) => x.impressions);
  const ctrs = days.map((x) => Number((x.ctr * 100).toFixed(2)));
  const revs = days.map((x) => x.revenue);

  return {
    tooltip: {
      trigger: 'axis',
      axisPointer: { type: 'cross', crossStyle: { color: '#999' } },
      formatter(params: unknown) {
        const list = Array.isArray(params) ? params : [params];
        if (!list.length) return '';
        const axisVal = (list[0] as { axisValue?: string }).axisValue ?? '';
        const lines = list
          .map((p) => {
            const item = p as { seriesName?: string; value?: number; dataIndex?: number };
            if (item.seriesName === '曝光数') {
              return `曝光数 ${imps[item.dataIndex ?? 0]?.toLocaleString() ?? '-'}`;
            }
            if (item.seriesName === 'ctr') {
              return `ctr ${(ctrs[item.dataIndex ?? 0] ?? 0).toFixed(2)}%`;
            }
            if (item.seriesName === '收入(元)') {
              return `收入(元) ${(revs[item.dataIndex ?? 0] ?? 0).toFixed(2)}`;
            }
            return '';
          })
          .filter(Boolean);
        return [`<div style="font-weight:600;margin-bottom:4px">${axisVal}</div>`, ...lines].join(
          '<br/>'
        );
      },
    },
    legend: {
      data: ['曝光数', 'ctr', '收入(元)'],
      selectedMode: true,
      top: 0,
    },
    grid: { left: 48, right: 48, top: 40, bottom: 28 },
    xAxis: {
      type: 'category',
      boundaryGap: false,
      data: dates,
      axisLabel: { color: '#606266' },
    },
    yAxis: [
      {
        type: 'value',
        name: '计量数',
        position: 'left',
        axisLabel: {
          formatter: (val: number) => formatAxisImp(val),
          color: '#606266',
        },
        splitLine: { lineStyle: { type: 'dashed', color: '#ebeef5' } },
      },
      {
        type: 'value',
        name: 'ctr(%)',
        position: 'right',
        axisLabel: { formatter: '{value}%', color: '#606266' },
        splitLine: { show: false },
      },
    ],
    series: [
      {
        name: '曝光数',
        type: 'line',
        smooth: true,
        yAxisIndex: 0,
        data: imps,
        itemStyle: { color: '#409eff' },
      },
      {
        name: 'ctr',
        type: 'line',
        smooth: true,
        yAxisIndex: 1,
        data: ctrs,
        itemStyle: { color: '#67c23a' },
      },
      {
        name: '收入(元)',
        type: 'line',
        smooth: true,
        yAxisIndex: 0,
        data: revs,
        itemStyle: { color: '#f5a623' },
      },
    ],
  };
}

async function refreshTrend() {
  loading.trend = true;
  await mockDelay();
  trendDays.value = buildTrendSeriesData();
  lineOption.value = buildLineOption(trendDays.value);
  loading.trend = false;
}

watch(
  () => [revenueShare.ios, revenueShare.android],
  () => {
    pieOption.value = buildPieOption();
  },
  { immediate: true }
);

trendDays.value = buildTrendSeriesData();
lineOption.value = buildLineOption(trendDays.value);
pieOption.value = buildPieOption();
recomputeDerived();
</script>

<style scoped lang="scss">
.ssp-home {
  min-height: 100%;
  padding: 20px 24px 32px;
  box-sizing: border-box;
}

.ssp-home__welcome {
  margin: 0 0 20px;
  font-size: 22px;
  font-weight: 500;
  color: #303133;
}

.ssp-home__company {
  font-weight: 600;
  color: #1a1a1a;
}

.ssp-home__grid {
  display: grid;
  grid-template-columns: repeat(4, minmax(0, 1fr));
  gap: 16px;
  margin-bottom: 16px;
}

.stat-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px 18px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  border: 1px solid #ebeef5;
}

.stat-card--full {
  grid-column: 1 / -1;
}

.stat-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 12px;
}

.stat-card__title {
  font-size: 14px;
  color: #909399;
}

.stat-card__refresh {
  color: #909399;
  padding: 4px;
  &:hover {
    color: #409eff;
  }
}

.stat-card__body {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-card__body--row {
  flex-direction: row;
  flex-wrap: wrap;
  gap: 24px 32px;
}

.stat-card__metric {
  display: flex;
  flex-direction: column;
  gap: 6px;
}

.stat-card__label {
  font-size: 12px;
  color: #a8abb2;
}

.stat-card__value {
  font-size: 20px;
  font-weight: 600;
  color: #303133;
  line-height: 1.2;
}

.stat-card__value--hero {
  font-size: 26px;
}

.stat-card__yesterday {
  margin: 0;
  font-size: 13px;
  color: #909399;
}

.ssp-home__charts {
  display: grid;
  grid-template-columns: repeat(2, minmax(0, 1fr));
  gap: 16px;
}

.chart-card {
  background: #fff;
  border-radius: 8px;
  padding: 16px 18px 12px;
  box-shadow: 0 1px 2px rgba(0, 0, 0, 0.04);
  border: 1px solid #ebeef5;
}

.chart-card__head {
  display: flex;
  align-items: center;
  justify-content: space-between;
  margin-bottom: 4px;
}

.chart-card__title {
  font-size: 14px;
  color: #909399;
}

.chart-card__hint {
  margin: 0 0 8px;
  font-size: 12px;
  color: #c0c4cc;
}

.chart-card__body {
  min-height: 280px;
}

.chart-card__body--pie {
  min-height: 260px;
}

.chart-card__chart {
  width: 100%;
  height: 260px;
}

.chart-card__chart--tall {
  height: 320px;
}

@media (max-width: 1200px) {
  .ssp-home__charts {
    grid-template-columns: 1fr;
  }
}

@media (max-width: 900px) {
  .ssp-home__grid {
    grid-template-columns: repeat(2, minmax(0, 1fr));
  }

  .stat-card--full {
    grid-column: 1 / -1;
  }
}

@media (max-width: 560px) {
  .ssp-home__grid {
    grid-template-columns: 1fr;
  }
}
</style>
