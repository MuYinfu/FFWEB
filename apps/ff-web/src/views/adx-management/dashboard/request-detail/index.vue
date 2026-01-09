<template>
  <div class="request-detail">
    <div class="filter-area">
      <el-form
        :model="filterForm"
        :inline="true"
        class="filter-form"
      >
        <el-form-item prop="date">
          <el-date-picker
            v-model="filterForm.date"
            type="date"
            value-format="YYYYMMDD"
            placeholder="请选择日期"
            class="filter-input"
          />
        </el-form-item>
        <el-form-item prop="time">
          <el-time-picker
            v-model="filterForm.time"
            value-format="HH:mm:ss"
            format="HH:mm:ss"
            placeholder="请选择时分秒"
            class="filter-input"
          />
        </el-form-item>
        <el-form-item prop="mid">
          <el-select
            v-model="filterForm.mid"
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
        </el-form-item>
        <el-form-item prop="imp_id">
          <el-select
            v-model="filterForm.imp_id"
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
        </el-form-item>
        <el-form-item prop="cid">
          <el-select
            v-model="filterForm.cid"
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
        </el-form-item>
        <el-form-item prop="adid">
          <el-select
            v-model="filterForm.adid"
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
        </el-form-item>
        <el-form-item prop="os">
          <el-select
            v-model="filterForm.os"
            placeholder="OS"
            class="filter-select"
            clearable
          >
            <el-option label="全部" value="all" />
            <el-option label="iOS" value="ios" />
            <el-option label="Android" value="android" />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <div class="content-area">
      <div class="table-section">
        <div class="table-header">
          <el-button
            type="primary"
            :icon="Setting"
            @click="showColumnDialog = true"
            class="column-setting-btn"
          >
            列设置
          </el-button>
        </div>
        <el-table
          :data="displayData"
          class="request-table"
          style="width: 100%"
          v-loading="loading"
          border
        >
          <el-table-column
            v-if="visibleColumns.count"
            prop="count"
            label="请求量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.dspRequest"
            prop="dspRequest"
            label="请求量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.dspFill"
            prop="dspFill"
            label="填充量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.full_count"
            prop="full_count"
            label="填充量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.dspFillRate"
            prop="dspFillRate"
            label="填充率-DSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.sspFillRate"
            prop="sspFillRate"
            label="填充率-SSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.mid"
            prop="mid"
            label="媒体号"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.imp_id"
            prop="imp_id"
            label="广告位ID"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.latency"
            prop="latency"
            label="平均延迟"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.price"
            prop="price"
            label="平均出价"
            min-width="120"
            :formatter="fmtCurrency"
          />
          <el-table-column
            v-if="visibleColumns.sspImpressions"
            prop="sspImpressions"
            label="展现量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.dspImpressions"
            prop="dspImpressions"
            label="展现量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.sspImprRate"
            prop="sspImprRate"
            label="展现率-SSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.dspImprRate"
            prop="dspImprRate"
            label="展现率-DSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.sspClicks"
            prop="sspClicks"
            label="点击量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.dspClicks"
            prop="dspClicks"
            label="点击量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.sspClickRate"
            prop="sspClickRate"
            label="点击率-SSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.dspClickRate"
            prop="dspClickRate"
            label="点击率-DSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.dspConversions"
            prop="dspConversions"
            label="转化量-DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.sspConversions"
            prop="sspConversions"
            label="转化量-SSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            v-if="visibleColumns.dspConvRate"
            prop="dspConvRate"
            label="转化率-DSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.sspConvRate"
            prop="sspConvRate"
            label="转化率-SSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.ecpmSsp"
            prop="ecpmSsp"
            label="ecpm-ssp"
            min-width="120"
            :formatter="fmtCurrency"
          />
          <el-table-column
            v-if="visibleColumns.feeRatioSsp"
            prop="feeRatioSsp"
            label="扣费比例-ssp"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.ecpmDsp"
            prop="ecpmDsp"
            label="ecpm-dsp"
            min-width="120"
            :formatter="fmtCurrency"
          />
          <el-table-column
            v-if="visibleColumns.shareRatioDsp"
            prop="shareRatioDsp"
            label="分成比例-dsp"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            v-if="visibleColumns.cost"
            prop="cost"
            label="消耗"
            min-width="120"
            :formatter="fmtCurrency"
          />
          <el-table-column
            v-if="visibleColumns.revenue"
            prop="revenue"
            label="收益"
            min-width="120"
            :formatter="fmtCurrency"
          />
        </el-table>
      </div>
      
      <!-- 列设置对话框 -->
      <el-dialog
        v-model="showColumnDialog"
        title="列设置"
        width="500px"
      >
        <div class="column-setting-content">
          <el-checkbox-group v-model="selectedColumns">
            <el-checkbox
              v-for="column in columnOptions"
              :key="column.key"
              :label="column.key"
            >
              {{ column.label }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
        <template #footer>
          <div class="dialog-footer">
            <el-button @click="handleResetColumns">重置</el-button>
            <el-button type="primary" @click="handleConfirmColumns">确定</el-button>
          </div>
        </template>
      </el-dialog>
      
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
import { Setting } from '@element-plus/icons-vue';
import {
  getMidList,
  getImpList,
  getCidList,
  getAdidList,
  getAdTitleDataList,
} from '@/api/adx-dashboard';

interface RequestDetailRow {
  // 数据库字段
  id?: number;
  date: number; // 日期 格式为：20251212
  time: number; // 时间戳
  count: number; // 总数
  mid: number; // 媒体号
  imp_id: number; // 广告位ID
  latency?: number; // 平均延迟
  full_count: number; // 填充数量
  price?: number; // 平均出价
  // 计算字段
  created_time?: string; // 格式：YYYY-MM-DD HH:mm:ss.S (由 time 计算得出)
  sspFillRate?: number; // 填充率 (由 full_count/count 计算得出)
  // 数据库没有的字段
  dspRequest?: number;
  dspFill?: number;
  dspFillRate?: number;
  sspImpressions?: number;
  dspImpressions?: number;
  sspImprRate?: number;
  dspImprRate?: number;
  sspClicks?: number;
  dspClicks?: number;
  sspClickRate?: number;
  dspClickRate?: number;
  dspConversions?: number;
  sspConversions?: number;
  dspConvRate?: number;
  sspConvRate?: number;
  ecpmSsp?: number;
  feeRatioSsp?: number;
  ecpmDsp?: number;
  shareRatioDsp?: number;
  cost?: number;
  revenue?: number;
}

const tableData = ref<RequestDetailRow[]>([]);

// 筛选表单数据，使用数据库字段名
const filterForm = ref({
  date: null as string | null, // YYYYMMDD 格式字符串，请求时转换为数字
  time: null as string | null, // HH:mm:ss 格式字符串，请求时转换为时间戳
  mid: null as string | null, // 媒体号，请求时转换为数字
  imp_id: null as string | null, // 广告位ID，请求时转换为数字
  cid: null as string | null, // 广告主ID，请求时转换为数字（数据库没有此字段）
  adid: null as string | null, // 广告主广告位ID，请求时转换为数字（数据库没有此字段）
  os: 'all' as string,
});

const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(10);

const mediaOptions = ref<Array<{ label: string; value: string }>>([]);
const mediaSlotOptions = ref<Array<{ label: string; value: string }>>([]);

const advertiserOptions = ref<Array<{ label: string; value: string }>>([]);
const advertiserSlotOptions = ref<Array<{ label: string; value: string }>>([]);

// 列配置选项
const columnOptions = [
  { key: 'count', label: '请求量-SSP' },
  { key: 'full_count', label: '填充量-SSP' },
  { key: 'sspFillRate', label: '填充率-SSP' },
  { key: 'mid', label: '媒体号' },
  { key: 'imp_id', label: '广告位ID' },
  { key: 'latency', label: '平均延迟' },
  { key: 'price', label: '平均出价' },
  { key: 'dspRequest', label: '请求量-DSP' },
  { key: 'dspFill', label: '填充量-DSP' },
  { key: 'dspFillRate', label: '填充率-DSP' },
  { key: 'sspImpressions', label: '展现量-SSP' },
  { key: 'dspImpressions', label: '展现量-DSP' },
  { key: 'sspImprRate', label: '展现率-SSP' },
  { key: 'dspImprRate', label: '展现率-DSP' },
  { key: 'sspClicks', label: '点击量-SSP' },
  { key: 'dspClicks', label: '点击量-DSP' },
  { key: 'sspClickRate', label: '点击率-SSP' },
  { key: 'dspClickRate', label: '点击率-DSP' },
  { key: 'dspConversions', label: '转化量-DSP' },
  { key: 'sspConversions', label: '转化量-SSP' },
  { key: 'dspConvRate', label: '转化率-DSP' },
  { key: 'sspConvRate', label: '转化率-SSP' },
  { key: 'ecpmSsp', label: 'ecpm-ssp' },
  { key: 'feeRatioSsp', label: '扣费比例-ssp' },
  { key: 'ecpmDsp', label: 'ecpm-dsp' },
  { key: 'shareRatioDsp', label: '分成比例-dsp' },
  { key: 'cost', label: '消耗' },
  { key: 'revenue', label: '收益' },
];

// 默认显示的列（可以根据需求调整）
const defaultVisibleColumns = [
  'count',
  'full_count',
  'sspFillRate',
  'sspClicks',
  'dspClicks',
  'sspClickRate',
  'dspClickRate',
];

// 当前选中的列
const selectedColumns = ref<string[]>([...defaultVisibleColumns]);

// 可见列状态
const visibleColumns = ref<Record<string, boolean>>({});

// 列设置对话框显示状态
const showColumnDialog = ref(false);

// 初始化可见列状态
function initVisibleColumns() {
  const columns: Record<string, boolean> = {};
  columnOptions.forEach((col) => {
    columns[col.key] = defaultVisibleColumns.includes(col.key);
  });
  visibleColumns.value = columns;
  selectedColumns.value = [...defaultVisibleColumns];
}

// 确认列设置
function handleConfirmColumns() {
  const columns: Record<string, boolean> = {};
  columnOptions.forEach((col) => {
    columns[col.key] = selectedColumns.value.includes(col.key);
  });
  visibleColumns.value = columns;
  showColumnDialog.value = false;
}

// 重置列设置
function handleResetColumns() {
  selectedColumns.value = [...defaultVisibleColumns];
}

// 监听 mid 变化，获取对应的媒体广告位列表
watch(() => filterForm.value.mid, async (newMid) => {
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
});

// 监听 cid 变化，获取对应的广告主广告位列表
watch(() => filterForm.value.cid, async (newCid) => {
  filterForm.value.adid = null;
  advertiserSlotOptions.value = [];
  if (newCid) {
    try {
      const response = await getAdidList(newCid);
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

// 初始化列设置
initVisibleColumns();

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

  // 自动加载一次数据
  await fetchData();
});

const total = ref(0);
const displayData = computed(() => tableData.value);

// 将字符串转换为数字（安全的转换函数）
function toNumber(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  const num = parseInt(value, 10);
  return isNaN(num) ? undefined : num;
}

// 将 HH:mm:ss 转换为时间戳（秒级）
function timeToTimestamp(timeStr: string, dateStr: string | null): number | undefined {
  if (!timeStr || !dateStr) return undefined;
  try {
    // 将 YYYYMMDD 转换为 YYYY-MM-DD
    const year = dateStr.substring(0, 4);
    const month = dateStr.substring(4, 6);
    const day = dateStr.substring(6, 8);
    const dateTimeStr = `${year}-${month}-${day} ${timeStr}`;
    const date = new Date(dateTimeStr);
    return Math.floor(date.getTime() / 1000); // 转换为秒级时间戳
  } catch (error) {
    console.error('时间转换失败:', error);
    return undefined;
  }
}

// 获取数据的通用函数
async function fetchData() {
  loading.value = true;
  
  try {
    // 构建请求参数，直接使用数据库字段名
    const params: Record<string, any> = {
      page: currentPage.value,
      page_size: pageSize.value,
    };

    // 数据库字段映射：字段名 -> 转换函数
    const fieldMappings: Array<{
      key: string;
      value: any;
      transform?: (val: any) => any;
    }> = [
      { key: 'date', value: filterForm.value.date, transform: toNumber },
      { 
        key: 'time', 
        value: filterForm.value.time && filterForm.value.date 
          ? timeToTimestamp(filterForm.value.time, filterForm.value.date) 
          : undefined 
      },
      { key: 'mid', value: filterForm.value.mid, transform: toNumber },
      { key: 'imp_id', value: filterForm.value.imp_id, transform: toNumber },
      { key: 'cid', value: filterForm.value.cid, transform: toNumber },
      { key: 'adid', value: filterForm.value.adid, transform: toNumber },
    ];

    // 统一处理字段转换和赋值
    fieldMappings.forEach(({ key, value, transform }) => {
      const transformedValue = transform ? transform(value) : value;
      if (transformedValue !== null && transformedValue !== undefined) {
        params[key] = transformedValue;
      }
    });

    // 调用 API
    const response = await getAdTitleDataList(params);
    
    if (response) {
      // 直接使用数据库字段，避免字段映射转换
      tableData.value = response.list.map((item) => {
        // 将时间戳转换为 YYYY-MM-DD HH:mm:ss 格式（用于显示）
        const dateTime = new Date(item.time * 1000);
        const year = dateTime.getFullYear();
        const month = String(dateTime.getMonth() + 1).padStart(2, '0');
        const day = String(dateTime.getDate()).padStart(2, '0');
        const hours = String(dateTime.getHours()).padStart(2, '0');
        const minutes = String(dateTime.getMinutes()).padStart(2, '0');
        const seconds = String(dateTime.getSeconds()).padStart(2, '0');
        const createdTimeStr = `${year}-${month}-${day} ${hours}:${minutes}:${seconds}.0`;

        // 计算填充率：full_count / count
        const sspFillRate = item.count > 0 ? item.full_count / item.count : 0;

        return {
          ...item,
          created_time: createdTimeStr,
          sspFillRate: sspFillRate,
        };
      });
      
      total.value = response.total;
    }
  } catch (error) {
    console.error('获取请求详情列表失败:', error);
    tableData.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
}

async function handleSearch() {
  currentPage.value = 1;
  await fetchData();
}

async function handleReset() {
  filterForm.value = {
    date: null,
    time: null,
    mid: null,
    imp_id: null,
    cid: null,
    adid: null,
    os: 'all',
  };
  currentPage.value = 1;
  // 重置后重新拉取数据
  await fetchData();
}

async function handleSizeChange(size: number) {
  pageSize.value = size;
  currentPage.value = 1;
  // 重新搜索以获取新分页数据
  await fetchData();
}
async function handleCurrentChange(page: number) {
  currentPage.value = page;
  // 重新搜索以获取新分页数据
  await fetchData();
}

function fmtInt(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) {
    return '/';
  }
  return Intl.NumberFormat().format(cellValue);
}
function fmtPct(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) {
    return '/';
  }
  const v = cellValue * 100;
  return `${v.toFixed(2)}%`;
}
function fmtCurrency(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) {
    return '/';
  }
  return `¥ ${Number(cellValue).toFixed(2)}`;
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
  .filter-form {
    .filter-input,
    .filter-select {
      width: 200px;
    }
    // 强制对齐 Element Plus 日期选择器宽度
    :deep(.el-date-editor) {
      width: 200px !important;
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
.table-header {
  display: flex;
  justify-content: flex-end;
  margin-bottom: 16px;
  .column-setting-btn {
    margin-right: 0;
  }
}

.column-setting-content {
  max-height: 400px;
  overflow-y: auto;
  .el-checkbox {
    display: block;
    margin-bottom: 12px;
    margin-right: 0;
  }
}

.request-table {
  font-size: 14px;
  border-radius: $border-radius-xs;
  :deep(.el-table__cell) {
    text-align: center;
    .cell {
      overflow: hidden;
      text-overflow: ellipsis;
      white-space: nowrap;
      text-align: center;
    }
  }
  // 表头也居中
  :deep(.el-table__header-wrapper) {
    .el-table__header {
      th {
        text-align: center;
        .cell {
          text-align: center;
        }
      }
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
