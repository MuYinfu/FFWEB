<template>
  <div class="dsp-request-detail">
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
        <div class="filter-item filter-item-time">
          <label class="filter-label">时间:</label>
          <div class="hour-range-selector-wrapper">
            <div class="hour-range-selector">
              <el-select
                v-model="filterForm.timeStart"
                placeholder="起始时间"
                class="hour-select"
                clearable
                @change="handleTimeStartChange"
              >
                <el-option
                  v-for="hour in hourOptions"
                  :key="hour.value"
                  :label="hour.label"
                  :value="hour.value"
                />
              </el-select>
              <span class="time-separator">至</span>
              <el-select
                v-model="filterForm.timeEnd"
                placeholder="结束时间"
                class="hour-select"
                clearable
                @change="handleTimeEndChange"
              >
                <el-option
                  v-for="hour in hourOptions"
                  :key="hour.value"
                  :label="hour.label"
                  :value="hour.value"
                />
              </el-select>
            </div>
            <div v-if="timeError" class="time-error-text">{{ timeError }}</div>
          </div>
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
              v-for="a in advertiserOptions"
              :key="a.value"
              :label="a.label"
              :value="a.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">广告主广告位ID:</label>
          <el-select
            v-model="filterForm.adid"
            placeholder="请选择或输入广告主广告位ID"
            class="filter-select"
            clearable
            filterable
          >
            <el-option
              v-for="sa in advertiserSlotOptions"
              :key="sa.value"
              :label="sa.label"
              :value="sa.value"
            />
          </el-select>
        </div>
        <div class="filter-item">
          <label class="filter-label">OS:</label>
          <el-select
            v-model="filterForm.os"
            placeholder="请选择OS"
            class="filter-select"
            clearable
          >
            <el-option label="全部" value="all" />
            <el-option label="iOS" value="ios" />
            <el-option label="Android" value="android" />
          </el-select>
        </div>
        <div class="filter-item">
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </div>
      </div>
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
          :data="dspDisplayData"
          class="request-table"
          style="width: 100%"
          v-loading="loading"
          border
          row-key="rowKey"
          :expand-row-keys="dspExpandRowKeys"
          @expand-change="handleDspExpandChange"
        >
          <el-table-column type="expand" width="50">
            <template #default="{ row }">
              <div class="child-table-wrapper">
                <el-table
                  :data="row.children"
                  class="child-table"
                  border
                  v-loading="row.loading"
                >
                  <el-table-column prop="created_time" label="时间" min-width="100" :formatter="fmtTime" />
                  <el-table-column prop="ad_id" label="广告主广告位ID" min-width="180">
                    <template #default="{ row: childRow }">
                      <div class="ad-id-with-name">
                        <div>{{ formatIdValue(childRow.ad_id) }}</div>
                        <div v-if="getDspAdslotNameByRow(childRow)">
                          ({{ getDspAdslotNameByRow(childRow) }})
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column prop="dsp_request" label="请求量DSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column prop="dsp_fill" label="填充量DSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column prop="dsp_fill_rate" label="填充率DSP" min-width="120" :formatter="fmtPct" />
                  <el-table-column prop="avg_latency" label="平均延迟" min-width="120" :formatter="fmtLatency" />
                  <el-table-column prop="avg_price" label="平均出价" min-width="120" :formatter="fmtPrice" />
                </el-table>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="date_int" label="日期" min-width="120" :formatter="fmtDate" />
          <el-table-column prop="created_time" label="时间" min-width="100" :formatter="fmtTime" />
          <el-table-column prop="cid" label="广告主ID" min-width="100" :formatter="fmtId" />
          <el-table-column prop="dsp_request" label="请求量DSP" min-width="120" :formatter="fmtInt" />
          <el-table-column prop="dsp_fill" label="填充量DSP" min-width="120" :formatter="fmtInt" />
          <el-table-column prop="dsp_fill_rate" label="填充率DSP" min-width="120" :formatter="fmtPct" />
          <el-table-column prop="avg_latency" label="平均延迟" min-width="120" :formatter="fmtLatency" />
          <el-table-column prop="avg_price" label="平均出价" min-width="120" :formatter="fmtPrice" />
        </el-table>
      </div>

      <el-dialog v-model="showColumnDialog" title="列设置" width="500px">
        <div class="column-setting-content">
          <el-checkbox-group v-model="selectedColumns">
            <el-checkbox
              v-for="column in columnOptions"
              :key="column.key"
              :label="column.key"
              :disabled="requiredColumns.includes(column.key)"
            >
              {{ column.label }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
        <template #footer>
          <el-button @click="handleResetColumns">重置</el-button>
          <el-button type="primary" @click="handleConfirmColumns">确定</el-button>
        </template>
      </el-dialog>

      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="dspTotal"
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
import { localStorage } from '@ai/cache';
import {
  getCidList,
  getAdidList,
  getDspRequestDataAggregatedByCidHourOnly,
  getDspRequestDataAggregatedByCidHourAdId,
} from '@/api/adx-dashboard';
import { getDspAdslotList, type DspAdslotListItem } from '@/api/dsp-adslot';
import type {
  DspRequestDataAggregatedByCidHourOnlyItem,
  DspRequestDataAggregatedByCidHourItem,
} from '@/types/adx-dashboard';
import {
  hourOptions,
  getTodayDate,
  toNumber,
  timeToTimestamp,
  fmtDate,
  fmtTime,
  fmtId,
  fmtInt,
  fmtPct,
  fmtPrice,
  fmtLatency,
} from './useRequestDetailFormatters';

interface DspRequestDetailRow extends DspRequestDataAggregatedByCidHourOnlyItem {
  created_time?: string;
  rowKey?: string;
  children?: DspRequestDataAggregatedByCidHourItem[];
  loading?: boolean;
}

const dspTableData = ref<DspRequestDetailRow[]>([]);
const dspExpandRowKeys = ref<string[]>([]);
const filterForm = ref({
  date: getTodayDate(),
  timeStart: null as string | null,
  timeEnd: null as string | null,
  cid: null as string | null,
  adid: null as string | null,
  os: 'all' as string,
});
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(50);
const timeError = ref('');
const advertiserOptions = ref<Array<{ label: string; value: string }>>([]);
const advertiserSlotOptions = ref<Array<{ label: string; value: string }>>([]);
const dspAdslotNameMap = ref<Record<string, string>>({});

const requiredColumns = ['date', 'time', 'cid'];
const columnOptions = [
  { key: 'date', label: '日期' },
  { key: 'time', label: '时间' },
  { key: 'cid', label: '广告主ID' },
  { key: 'dsp_request', label: '请求量DSP' },
  { key: 'dsp_fill', label: '填充量DSP' },
  { key: 'dsp_fill_rate', label: '填充率DSP' },
  { key: 'avg_latency', label: '平均延迟' },
  { key: 'avg_price', label: '平均出价' },
];
const defaultVisibleColumns = [...requiredColumns, 'dsp_request', 'dsp_fill', 'dsp_fill_rate', 'avg_latency', 'avg_price'];
const selectedColumns = ref<string[]>([...defaultVisibleColumns]);
const visibleColumns = ref<Record<string, boolean>>({});
const showColumnDialog = ref(false);
const COLUMN_SETTINGS_KEY = 'request-detail-dsp-column-settings';
const dspTotal = ref(0);

const dspDisplayData = computed(() =>
  dspTableData.value.map((row) => {
    const hourStr = String(row.hour).padStart(2, '0');
    const rowKey = `${row.date_int}_${row.cid}_${row.hour}`;
    return {
      ...row,
      created_time: `${hourStr}:00:00`,
      rowKey,
      children: row.children ?? [],
      loading: row.loading ?? false,
    };
  })
);

function validateTimeSelection() {
  const hasTime = filterForm.value.timeStart || filterForm.value.timeEnd;
  if (hasTime && !filterForm.value.date) {
    timeError.value = '请先选择日期';
    return false;
  }
  timeError.value = '';
  return true;
}
function handleTimeStartChange(value: string | null) {
  if (value && filterForm.value.timeEnd) {
    const startHour = parseInt(value, 10);
    const endHour = parseInt(filterForm.value.timeEnd, 10);
    if (startHour > endHour) filterForm.value.timeEnd = value;
  }
  validateTimeSelection();
}
function handleTimeEndChange(value: string | null) {
  if (value && filterForm.value.timeStart) {
    const startHour = parseInt(filterForm.value.timeStart, 10);
    const endHour = parseInt(value, 10);
    if (endHour < startHour) filterForm.value.timeStart = value;
  }
  validateTimeSelection();
}

function loadColumnSettingsFromCache(): string[] | null {
  try {
    const cached = localStorage.get<string[]>(COLUMN_SETTINGS_KEY);
    if (cached?.length && requiredColumns.every((col) => cached.includes(col))) {
      const validKeys = columnOptions.map((c) => c.key);
      return cached.filter((col) => validKeys.includes(col));
    }
  } catch {}
  return null;
}
function saveColumnSettingsToCache(columns: string[]) {
  try {
    localStorage.set(COLUMN_SETTINGS_KEY, columns);
  } catch {}
}
function initVisibleColumns() {
  const cached = loadColumnSettingsFromCache();
  const columnsToUse = cached || defaultVisibleColumns;
  const columns: Record<string, boolean> = {};
  columnOptions.forEach((col) => {
    if (!requiredColumns.includes(col.key)) columns[col.key] = columnsToUse.includes(col.key);
  });
  visibleColumns.value = columns;
  selectedColumns.value = [...new Set([...requiredColumns, ...columnsToUse])];
}
function handleConfirmColumns() {
  const allSelected = [...new Set([...requiredColumns, ...selectedColumns.value])];
  selectedColumns.value = allSelected;
  const columns: Record<string, boolean> = {};
  columnOptions.forEach((col) => {
    if (!requiredColumns.includes(col.key)) columns[col.key] = selectedColumns.value.includes(col.key);
  });
  visibleColumns.value = columns;
  saveColumnSettingsToCache(allSelected);
  showColumnDialog.value = false;
}
function handleResetColumns() {
  selectedColumns.value = [...new Set([...requiredColumns, ...defaultVisibleColumns])];
  try {
    localStorage.remove(COLUMN_SETTINGS_KEY);
  } catch {}
}

watch(() => filterForm.value.cid, async (newCid) => {
  filterForm.value.adid = null;
  advertiserSlotOptions.value = [];
  if (newCid) {
    try {
      const res = await getAdidList(newCid);
      if (res?.data) advertiserSlotOptions.value = res.data.map((item) => ({ label: item, value: item }));
    } catch (e) {
      console.error('获取广告主广告位列表失败:', e);
    }
  }
});
watch(() => filterForm.value.date, validateTimeSelection);

initVisibleColumns();

async function fetchDspData() {
  dspExpandRowKeys.value = [];
  dspTableData.value.forEach((row) => {
    row.children = [];
    row.loading = false;
  });
  loading.value = true;
  try {
    const params: Record<string, unknown> = {
      page: currentPage.value,
      page_size: pageSize.value,
    };
    if (filterForm.value.date) params.date = toNumber(filterForm.value.date);
    if (filterForm.value.timeStart && filterForm.value.timeEnd && filterForm.value.date) {
      params.time_start = timeToTimestamp(filterForm.value.timeStart, filterForm.value.date);
      params.time_end = timeToTimestamp(filterForm.value.timeEnd, filterForm.value.date);
    }
    if (filterForm.value.cid) params.cid = filterForm.value.cid;
    if (filterForm.value.adid) params.ad_id = filterForm.value.adid;

    const response = await getDspRequestDataAggregatedByCidHourOnly(params);
    if (response) {
      dspTableData.value = response.list.map((item) => ({
        ...item,
        rowKey: `${item.date_int}_${item.cid}_${item.hour}`,
        children: [] as DspRequestDataAggregatedByCidHourItem[],
        loading: false,
      }));
      dspTotal.value = response.total ?? 0;
    } else {
      dspTableData.value = [];
      dspTotal.value = 0;
    }
  } catch (e) {
    console.error('获取 DSP 请求明细失败:', e);
    dspTableData.value = [];
    dspTotal.value = 0;
  } finally {
    loading.value = false;
  }
}

async function loadDspChildTableData(row: DspRequestDetailRow) {
  const rowKey = row.rowKey ?? `${row.date_int}_${row.cid}_${row.hour}`;
  const sourceRow = dspTableData.value.find((r) => (r.rowKey ?? `${r.date_int}_${r.cid}_${r.hour}`) === rowKey);
  if (!sourceRow || sourceRow.loading || (sourceRow.children && sourceRow.children.length > 0)) return;

  sourceRow.loading = true;
  try {
    const response = await getDspRequestDataAggregatedByCidHourAdId({
      date: row.date_int,
      cid: row.cid,
      ad_id: filterForm.value.adid,
      os: filterForm.value.os,
      hour: row.hour,
    });
    if (response?.list) {
      sourceRow.children = response.list.map((item) => {
        const hourStr = String(item.hour).padStart(2, '0');
        return { ...item, created_time: `${hourStr}:00:00` };
      });
    } else {
      sourceRow.children = [];
    }
  } catch (e) {
    console.error('加载 DSP 子表数据失败:', e);
    sourceRow.children = [];
  } finally {
    sourceRow.loading = false;
  }
}

function getDspAdslotMapKey(cid?: string, adId?: string) {
  if (!cid || !adId) return '';
  return `${cid}_${adId}`;
}

function formatIdValue(value?: string | number) {
  if (value == null || value === '') return '/';
  return String(value);
}

function getDspAdslotNameByRow(row: DspRequestDataAggregatedByCidHourItem) {
  const key = getDspAdslotMapKey(row.cid, row.ad_id);
  return key ? dspAdslotNameMap.value[key] ?? '' : '';
}

async function fetchDspAdslotNameMap() {
  try {
    const response = await getDspAdslotList({ page: 1, page_size: 1000 });
    const list = response?.list ?? [];
    const nextMap = list.reduce<Record<string, string>>((acc, item: DspAdslotListItem) => {
      const key = getDspAdslotMapKey(item.cid, item.ad_id);
      if (key && item.ad_slot_name) acc[key] = item.ad_slot_name;
      return acc;
    }, {});
    dspAdslotNameMap.value = nextMap;
  } catch (e) {
    console.error('获取 DSP 广告位映射失败:', e);
    dspAdslotNameMap.value = {};
  }
}

function handleDspExpandChange(row: DspRequestDetailRow, expandedRows: DspRequestDetailRow[]) {
  if (Array.isArray(expandedRows)) {
    dspExpandRowKeys.value = expandedRows.map((r) => r.rowKey || '').filter(Boolean);
  } else {
    dspExpandRowKeys.value = [];
  }
  const isExpanded = Array.isArray(expandedRows) && expandedRows.some((r) => r.rowKey === row.rowKey || r === row);
  if (isExpanded) loadDspChildTableData(row);
}

async function handleSearch() {
  if (!validateTimeSelection()) return;
  currentPage.value = 1;
  await fetchDspData();
}
async function handleReset() {
  filterForm.value = {
    date: getTodayDate(),
    timeStart: null,
    timeEnd: null,
    cid: null,
    adid: null,
    os: 'all',
  };
  timeError.value = '';
  currentPage.value = 1;
  await fetchDspData();
}
async function handleSizeChange(size: number) {
  pageSize.value = size;
  currentPage.value = 1;
  await fetchDspData();
}
async function handleCurrentChange(page: number) {
  currentPage.value = page;
  await fetchDspData();
}

onMounted(async () => {
  await fetchDspAdslotNameMap();
  try {
    const res = await getCidList();
    if (res?.data) advertiserOptions.value = res.data.map((item) => ({ label: item, value: item }));
  } catch (e) {
    console.error('获取广告主列表失败:', e);
  }
  await fetchDspData();
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;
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
      .filter-label { white-space: nowrap; font-weight: 600; font-size: 15px; color: #606266; }
      .filter-input, .filter-select { flex: 1; }
      &.filter-item-time { width: 360px; }
    }
  }
}
.hour-range-selector-wrapper { flex: 1; display: flex; flex-direction: column; gap: 4px; }
.hour-range-selector { display: flex; align-items: center; gap: $spacing-xs; .hour-select { flex: 1; min-width: 0; } .time-separator { color: #606266; font-size: 14px; padding: 0 4px; } }
.time-error-text { color: var(--el-color-danger); font-size: 12px; }
.content-area { background: $bg-white; padding: 24px; .table-section { padding: 0; } }
.table-header { display: flex; justify-content: flex-end; margin-bottom: 16px; .column-setting-btn { margin-right: 0; } }
.column-setting-content { max-height: 400px; overflow-y: auto; .el-checkbox { display: block; margin-bottom: 12px; } }
.request-table { font-size: 14px; border-radius: $border-radius-xs; :deep(.el-table__cell) { text-align: center; .cell { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; } } :deep(.el-table__header-wrapper .el-table__header th .cell) { text-align: center; } }
.pagination-section { @include area-padding; display: flex; justify-content: center; border-top: 1px solid $border-color-app; background: $bg-white; }
.child-table-wrapper { padding: 16px; background: #f5f7fa; .child-table { background: $bg-white; font-size: 14px; :deep(.el-table__cell) { text-align: center; .cell { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; text-align: center; } } :deep(.el-table__header-wrapper .el-table__header th .cell) { text-align: center; } } }
.ad-id-with-name {
  line-height: 1.5;
  white-space: normal;
}
</style>
