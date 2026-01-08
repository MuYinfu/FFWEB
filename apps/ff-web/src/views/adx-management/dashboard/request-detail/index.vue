<template>
  <div class="request-detail">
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
        <el-select
          v-model="media"
          placeholder="媒体"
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
        <el-select
          v-model="mediaSlot"
          placeholder="媒体广告位"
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
        <el-select
          v-model="advertiser"
          placeholder="广告主"
          class="filter-select"
          clearable
        >
          <el-option
            v-for="a in advertiserOptions"
            :key="a.value"
            :label="a.label"
            :value="a.value"
          />
        </el-select>
        <el-select
          v-model="adSlot"
          placeholder="广告主广告位"
          class="filter-select"
          clearable
        >
          <el-option
            v-for="sa in advertiserSlotOptions"
            :key="sa.value"
            :label="sa.label"
            :value="sa.value"
          />
        </el-select>
        <el-select
          v-model="os"
          placeholder="OS"
          class="filter-select"
          clearable
        >
          <el-option label="全部" value="all" />
          <el-option label="iOS" value="ios" />
          <el-option label="Android" value="android" />
        </el-select>
        <div class="button-group">
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </div>
    </div>

    <div class="content-area">
      <div class="table-section">
        <el-table
          :data="displayData"
          class="request-table"
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column
            prop="sspRequest"
            label="请求量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="dspRequest"
            label="请求量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="dspFill"
            label="填充量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="sspFill"
            label="填充量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="dspFillRate"
            label="填充率-DSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="sspFillRate"
            label="填充率-SSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="sspImpressions"
            label="展现量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="dspImpressions"
            label="展现量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="sspImprRate"
            label="展现率-SSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="dspImprRate"
            label="展现率-DSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="sspClicks"
            label="点击量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="dspClicks"
            label="点击量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="sspClickRate"
            label="点击率-SSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="dspClickRate"
            label="点击率-DSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="dspConversions"
            label="转化量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="sspConversions"
            label="转化量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="dspConvRate"
            label="转化率-DSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="sspConvRate"
            label="转化率-SSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="ecpmSsp"
            label="ecpm-ssp"
            min-width="120"
            :formatter="fmtCurrency"
          />
          <el-table-column
            prop="feeRatioSsp"
            label="扣费比例-ssp"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="ecpmDsp"
            label="ecpm-dsp"
            min-width="120"
            :formatter="fmtCurrency"
          />
          <el-table-column
            prop="shareRatioDsp"
            label="分成比例-dsp"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="cost"
            label="消耗"
            min-width="120"
            :formatter="fmtCurrency"
          />
          <el-table-column
            prop="revenue"
            label="收益"
            min-width="120"
            :formatter="fmtCurrency"
          />
        </el-table>
      </div>
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next, sizes"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import {
  getMidList,
  getImpList,
  getCidList,
  getAdidList,
} from '@/api/adx-dashboard';

interface RequestDetailRow {
  date: string; // 格式：YYYYMMDD
  created_time: string; // 格式：YYYY-MM-DD HH:mm:ss.S
  sspRequest: number;
  dspRequest: number;
  dspFill: number;
  sspFill: number;
  dspFillRate: number;
  sspFillRate: number;
  sspImpressions: number;
  dspImpressions: number;
  sspImprRate: number;
  dspImprRate: number;
  sspClicks: number;
  dspClicks: number;
  sspClickRate: number;
  dspClickRate: number;
  dspConversions: number;
  sspConversions: number;
  dspConvRate: number;
  sspConvRate: number;
  ecpmSsp: number;
  feeRatioSsp: number;
  ecpmDsp: number;
  shareRatioDsp: number;
  cost: number;
  revenue: number;
}

const tableData = ref<RequestDetailRow[]>([
  {
    date: '20250101',
    created_time: '2025-01-01 00:00:19.0',
    sspRequest: 120000,
    dspRequest: 118420,
    dspFill: 100320,
    sspFill: 101560,
    dspFillRate: 0.85,
    sspFillRate: 0.84,
    sspImpressions: 90234,
    dspImpressions: 89567,
    sspImprRate: 0.74,
    dspImprRate: 0.76,
    sspClicks: 5600,
    dspClicks: 5450,
    sspClickRate: 0.062,
    dspClickRate: 0.061,
    dspConversions: 1200,
    sspConversions: 1250,
    dspConvRate: 0.022,
    sspConvRate: 0.024,
    ecpmSsp: 3.2,
    feeRatioSsp: 0.12,
    ecpmDsp: 2.9,
    shareRatioDsp: 0.35,
    cost: 5400,
    revenue: 6700,
  },
  {
    date: '20250102',
    created_time: '2025-01-02 08:15:42.0',
    sspRequest: 99000,
    dspRequest: 97220,
    dspFill: 82800,
    sspFill: 83550,
    dspFillRate: 0.85,
    sspFillRate: 0.86,
    sspImpressions: 74500,
    dspImpressions: 75120,
    sspImprRate: 0.75,
    dspImprRate: 0.77,
    sspClicks: 4800,
    dspClicks: 4705,
    sspClickRate: 0.064,
    dspClickRate: 0.063,
    dspConversions: 1020,
    sspConversions: 1088,
    dspConvRate: 0.0216,
    sspConvRate: 0.0227,
    ecpmSsp: 3.05,
    feeRatioSsp: 0.115,
    ecpmDsp: 2.82,
    shareRatioDsp: 0.34,
    cost: 5120,
    revenue: 6400,
  },
]);

const dateRange = ref<string | null>(null); // YYYYMMDD
const createdTime = ref<string | null>(null); // YYYY-MM-DD HH:mm:ss.S
const media = ref<string | null>(null);
const mediaSlot = ref<string | null>(null);
const advertiser = ref<string | null>(null);
const adSlot = ref<string | null>(null);
const os = ref<string>('all');
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);

const mediaOptions = ref<Array<{ label: string; value: string }>>([]);
const mediaSlotOptions = ref<Array<{ label: string; value: string }>>([]);

const advertiserOptions = ref<Array<{ label: string; value: string }>>([]);
const advertiserSlotOptions = ref<Array<{ label: string; value: string }>>([]);

// 监听 media 变化，获取对应的媒体广告位列表
watch(media, async (newMedia) => {
  mediaSlot.value = null;
  mediaSlotOptions.value = [];
  if (newMedia) {
    try {
      const response = await getImpList(newMedia);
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
});

// 监听 advertiser 变化，获取对应的广告主广告位列表
watch(advertiser, async (newAdvertiser) => {
  adSlot.value = null;
  advertiserSlotOptions.value = [];
  if (newAdvertiser) {
    try {
      const response = await getAdidList(newAdvertiser);
      if (response?.data) {
        advertiserSlotOptions.value = response.data.map((item) => ({
          label: item,
          value: item,
        }));
      }
    } catch (error) {
      console.error('获取广告主广告位列表失败:', error);
    }
  }
});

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

  try {
    // 获取广告主列表（cid）
    const cidResponse = await getCidList();
    if (cidResponse?.data) {
      advertiserOptions.value = cidResponse.data.map((item) => ({
        label: item,
        value: item,
      }));
    }
  } catch (error) {
    console.error('获取广告主列表失败:', error);
  }
});

const filteredData = computed(() => {
  let rows = tableData.value;
  // 单日期筛选（YYYYMMDD），与行数据的 YYYY-MM-DD 对齐后比较
  if (dateRange.value) {
    rows = rows.filter((r) => r.date.replace(/-/g, '') === dateRange.value);
  }
  // 单时间筛选（YYYY-MM-DD HH:mm:ss）
  // 行数据包含毫秒（如 2025-01-01 00:00:19.0），比较时忽略毫秒部分
  if (createdTime.value) {
    rows = rows.filter(
      (r) => r.created_time.replace(/\.\d+$/, '') === createdTime.value
    );
  }
  return rows;
});

const total = computed(() => filteredData.value.length);
const displayData = computed(() => {
  const start = (currentPage.value - 1) * pageSize.value;
  const end = start + pageSize.value;
  return filteredData.value.slice(start, end);
});

function handleSearch() {
  loading.value = true;
  currentPage.value = 1;
  setTimeout(() => {
    loading.value = false;
  }, 300);
}

function handleReset() {
  dateRange.value = null;
  createdTime.value = null;
  media.value = null;
  mediaSlot.value = null;
  advertiser.value = null;
  adSlot.value = null;
  os.value = 'all';
  currentPage.value = 1;
}

function handleSizeChange(size: number) {
  pageSize.value = size;
  currentPage.value = 1;
}
function handleCurrentChange(page: number) {
  currentPage.value = page;
}

function fmtInt(_row: unknown, _col: unknown, cellValue: number) {
  return Intl.NumberFormat().format(cellValue ?? 0);
}
function fmtPct(_row: unknown, _col: unknown, cellValue: number) {
  const v = (cellValue ?? 0) * 100;
  return `${v.toFixed(2)}%`;
}
function fmtCurrency(_row: unknown, _col: unknown, cellValue: number) {
  return `¥ ${Number(cellValue ?? 0).toFixed(2)}`;
}
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;
.request-detail {
  background: $bg-white;
}
.filter-area {
  @include area-padding;
  @include border-bottom;
  .filter-controls {
    @include display-flex;
    gap: $spacing-medium;
    flex-wrap: wrap;
    .filter-input,
    .filter-select {
      width: 200px;
    }
    // 强制对齐 Element Plus 日期选择器宽度
    :deep(.el-date-editor) {
      width: 200px !important;
    }
    .el-button {
      align-self: center;
    }
  }
}
.content-area {
  background: $bg-white;
  padding: 24px;
  .table-section {
    padding: 0;
  }
}
.request-table {
  font-size: 14px;
  border-radius: $border-radius-xs;
  :deep(.el-table__cell) {
    .cell {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
    }
  }
}

.pagination-section {
  @include area-padding;
  display: flex;
  justify-content: center;
  border-top: 1px solid $border-color-app;
  background: $bg-white;
}

// 响应式样式
@include tablet {
  .filter-area {
    .filter-controls {
      gap: $spacing-small;
      .filter-input,
      .filter-select {
        width: 160px;
      }
      :deep(.el-date-editor) {
        width: 160px !important;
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
      .filter-input,
      .filter-select {
        width: 140px;
      }
      :deep(.el-date-editor) {
        width: 140px !important;
      }
    }
  }
  .content-area {
    padding: 12px;
  }
  // pagination 区在移动端仍保持居中，无需额外覆盖
}

@include small-mobile {
  .filter-area {
    .filter-controls {
      gap: $spacing-tiny;
      .filter-input,
      .filter-select {
        width: 120px;
      }
      :deep(.el-date-editor) {
        width: 120px !important;
      }
    }
  }
}
</style>
