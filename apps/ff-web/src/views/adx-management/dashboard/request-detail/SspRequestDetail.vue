<template>
  <div class="ssp-request-detail">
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
          <label class="filter-label">媒体ID:</label>
          <el-select
            v-model="filterForm.mid"
            placeholder="请选择或输入媒体ID"
            class="filter-select"
            clearable
            filterable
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
            placeholder="请选择或输入媒体广告位ID"
            class="filter-select"
            clearable
            filterable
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
          ref="tableRef"
          :data="displayData"
          class="request-table"
          style="width: 100%"
          v-loading="loading"
          border
          row-key="rowKey"
          :expand-row-keys="expandRowKeys"
          @expand-change="handleExpandChange"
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
                  <el-table-column prop="imp_id" label="媒体广告位ID" min-width="120">
                    <template #default="{ row: childRow }">
                      <div class="imp-id-cell">
                        <div>{{ childRow.imp_id ?? '-' }}</div>
                        <div v-if="getSspAdslotNameByRow(childRow)">
                          ({{ getSspAdslotNameByRow(childRow) }})
                        </div>
                      </div>
                    </template>
                  </el-table-column>
                  <el-table-column v-if="visibleColumns.count" prop="count" label="请求量-SSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.dspRequest" prop="dspRequest" label="请求量-DSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.dspFill" prop="dspFill" label="填充量-DSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.full_count" prop="full_count" label="填充量-SSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.dspFillRate" prop="dspFillRate" label="填充率-DSP" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.sspFillRate" prop="sspFillRate" label="填充率-SSP" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.latency" prop="latency" label="平均延迟" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.price" prop="price" label="平均出价" min-width="120" :formatter="fmtPrice" />
                  <el-table-column v-if="visibleColumns.sspImpressions" prop="sspImpressions" label="展现量-SSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.dspImpressions" prop="dspImpressions" label="展现量-DSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.sspImprRate" prop="sspImprRate" label="展现率-SSP" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.dspImprRate" prop="dspImprRate" label="展现率-DSP" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.sspClicks" prop="sspClicks" label="点击量-SSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.dspClicks" prop="dspClicks" label="点击量-DSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.sspClickRate" prop="sspClickRate" label="点击率-SSP" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.dspClickRate" prop="dspClickRate" label="点击率-DSP" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.dspConversions" prop="dspConversions" label="转化量-DSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.sspConversions" prop="sspConversions" label="转化量-SSP" min-width="120" :formatter="fmtInt" />
                  <el-table-column v-if="visibleColumns.dspConvRate" prop="dspConvRate" label="转化率-DSP" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.sspConvRate" prop="sspConvRate" label="转化率-SSP" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.ecpmSsp" prop="ecpmSsp" label="ecpm-ssp" min-width="120" :formatter="fmtCurrency" />
                  <el-table-column v-if="visibleColumns.feeRatioSsp" prop="feeRatioSsp" label="扣费比例-ssp" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.ecpmDsp" prop="ecpmDsp" label="ecpm-dsp" min-width="120" :formatter="fmtCurrency" />
                  <el-table-column v-if="visibleColumns.shareRatioDsp" prop="shareRatioDsp" label="分成比例-dsp" min-width="120" :formatter="fmtPct" />
                  <el-table-column v-if="visibleColumns.cost" prop="cost" label="消耗" min-width="120" :formatter="fmtCurrency" />
                  <el-table-column v-if="visibleColumns.revenue" prop="revenue" label="收益" min-width="120" :formatter="fmtCurrency" />
                </el-table>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="date" label="日期" min-width="120" :formatter="fmtDate" />
          <el-table-column prop="created_time" label="时间" min-width="100" :formatter="fmtTime" />
          <el-table-column prop="mid" label="媒体ID" min-width="100" :formatter="fmtId" />
          <el-table-column v-if="visibleColumns.count" prop="count" label="请求量-SSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.dspRequest" prop="dspRequest" label="请求量-DSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.dspFill" prop="dspFill" label="填充量-DSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.full_count" prop="full_count" label="填充量-SSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.dspFillRate" prop="dspFillRate" label="填充率-DSP" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.sspFillRate" prop="sspFillRate" label="填充率-SSP" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.latency" prop="latency" label="平均延迟" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.price" prop="price" label="平均出价" min-width="120" :formatter="fmtPrice" />
          <el-table-column v-if="visibleColumns.sspImpressions" prop="sspImpressions" label="展现量-SSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.dspImpressions" prop="dspImpressions" label="展现量-DSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.sspImprRate" prop="sspImprRate" label="展现率-SSP" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.dspImprRate" prop="dspImprRate" label="展现率-DSP" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.sspClicks" prop="sspClicks" label="点击量-SSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.dspClicks" prop="dspClicks" label="点击量-DSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.sspClickRate" prop="sspClickRate" label="点击率-SSP" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.dspClickRate" prop="dspClickRate" label="点击率-DSP" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.dspConversions" prop="dspConversions" label="转化量-DSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.sspConversions" prop="sspConversions" label="转化量-SSP" min-width="120" :formatter="fmtInt" />
          <el-table-column v-if="visibleColumns.dspConvRate" prop="dspConvRate" label="转化率-DSP" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.sspConvRate" prop="sspConvRate" label="转化率-SSP" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.ecpmSsp" prop="ecpmSsp" label="ecpm-ssp" min-width="120" :formatter="fmtCurrency" />
          <el-table-column v-if="visibleColumns.feeRatioSsp" prop="feeRatioSsp" label="扣费比例-ssp" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.ecpmDsp" prop="ecpmDsp" label="ecpm-dsp" min-width="120" :formatter="fmtCurrency" />
          <el-table-column v-if="visibleColumns.shareRatioDsp" prop="shareRatioDsp" label="分成比例-dsp" min-width="120" :formatter="fmtPct" />
          <el-table-column v-if="visibleColumns.cost" prop="cost" label="消耗" min-width="120" :formatter="fmtCurrency" />
          <el-table-column v-if="visibleColumns.revenue" prop="revenue" label="收益" min-width="120" :formatter="fmtCurrency" />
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
import { localStorage } from '@ai/cache';
import {
  getMidList,
  getImpList,
  getAdTitleDataAggregatedByMidHour,
  getAdTitleDataAggregatedByMidHourImpId,
} from '@/api/adx-dashboard';
import { getAdSlotList, type AdSlotListItem } from '@/api/adslot';
import type { AdTitleDataAggregatedByMidHourImpIdParams } from '@/types/adx-dashboard';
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
  fmtCurrency,
} from './useRequestDetailFormatters';

interface RequestDetailRow {
  date: number;
  hour: number;
  hour_timestamp: number;
  mid: number;
  count: number;
  full_count: number;
  latency?: number;
  price?: number;
  created_time?: string;
  sspFillRate?: number;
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
  children?: RequestDetailRow[];
  loading?: boolean;
  rowKey?: string;
  imp_id?: number | string;
  ad_slot_name?: string;
}

const tableData = ref<RequestDetailRow[]>([]);
const filterForm = ref({
  date: getTodayDate(),
  timeStart: null as string | null,
  timeEnd: null as string | null,
  mid: null as string | null,
  imp_id: null as string | null,
  os: 'all' as string,
});
const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(50);
const timeError = ref('');
const expandRowKeys = ref<string[]>([]);
const mediaOptions = ref<Array<{ label: string; value: string }>>([]);
const mediaSlotOptions = ref<Array<{ label: string; value: string }>>([]);

const requiredColumns = ['date', 'time', 'mid', 'imp_id'];
const columnOptions = [
  { key: 'date', label: '日期' },
  { key: 'time', label: '时间' },
  { key: 'mid', label: '媒体ID' },
  { key: 'imp_id', label: '媒体广告位ID' },
  { key: 'count', label: '请求量-SSP' },
  { key: 'full_count', label: '填充量-SSP' },
  { key: 'sspFillRate', label: '填充率-SSP' },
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
const defaultVisibleColumns = [...requiredColumns, 'count', 'full_count', 'sspFillRate', 'latency', 'price'];
const selectedColumns = ref<string[]>([...defaultVisibleColumns]);
const visibleColumns = ref<Record<string, boolean>>({});
const showColumnDialog = ref(false);
const COLUMN_SETTINGS_KEY = 'request-detail-ssp-column-settings';
const total = ref(0);
const displayData = computed(() => tableData.value);
const sspAdslotNameMap = ref<Record<string, string>>({});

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

function getSspAdslotNameByRow(row: RequestDetailRow) {
  const key = String(row.imp_id);
  return key ? sspAdslotNameMap.value[key] ?? '' : '';
}


async function fetchSspAdslotNameMap() {
  try {
    const response = await getAdSlotList({ page: 1, page_size: 1000, include_rate_limits: false } as Record<string, unknown>);
    const list = response?.list ?? [];
    const nextMap = list.reduce<Record<string, string>>((acc, item: AdSlotListItem) => {
      if (item.imp_id && item.ad_slot_name) acc[item.imp_id] = item.ad_slot_name;
      return acc;
    }, {});
    sspAdslotNameMap.value = nextMap;
  } catch (e) {
    console.error('获取 SSP 广告位映射失败:', e);
    sspAdslotNameMap.value = {};
  }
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

watch(() => filterForm.value.mid, async (newMid) => {
  filterForm.value.imp_id = null;
  mediaSlotOptions.value = [];
  if (newMid) {
    try {
      const res = await getImpList(newMid);
      if (res?.data) mediaSlotOptions.value = res.data.map((item) => ({ label: item, value: item }));
    } catch (e) {
      console.error('获取媒体广告位列表失败:', e);
    }
  }
});
watch(() => filterForm.value.date, validateTimeSelection);

initVisibleColumns();

async function fetchData() {
  expandRowKeys.value = [];
  tableData.value.forEach((row) => {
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
    if (filterForm.value.mid) params.mid = toNumber(filterForm.value.mid);
    if (filterForm.value.imp_id) params.imp_id = toNumber(filterForm.value.imp_id);

    const response = await getAdTitleDataAggregatedByMidHour(params);
    if (response) {
      let mappedData = response.list.map((item) => {
        const hourStr = String(item.hour).padStart(2, '0');
        const sspFillRate = item.count > 0 ? item.full_count / item.count : 0;
        return {
          ...item,
          created_time: `${hourStr}:00:00`,
          sspFillRate,
          rowKey: `${item.date}_${item.mid}_${item.hour}`,
          children: [] as RequestDetailRow[],
          loading: false,
        };
      });
      if (filterForm.value.timeStart && filterForm.value.timeEnd) {
        const startHour = parseInt(filterForm.value.timeStart, 10);
        const endHour = parseInt(filterForm.value.timeEnd, 10);
        mappedData = mappedData.filter((item) => item.hour >= startHour && item.hour < endHour);
      }
      tableData.value = mappedData;
      total.value = response.total || 0;
    } else {
      tableData.value = [];
      total.value = 0;
    }
  } catch (e) {
    console.error('获取请求详情列表失败:', e);
    tableData.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
}

async function loadChildTableData(row: RequestDetailRow) {
  if (row.loading || (row.children && row.children.length > 0)) return;
  row.loading = true;
  try {
    const params: AdTitleDataAggregatedByMidHourImpIdParams = {
      date: row.date,
      mid: row.mid,
      hour: row.hour,
    };
    if (filterForm.value.imp_id) params.imp_id = toNumber(filterForm.value.imp_id);
    const response = await getAdTitleDataAggregatedByMidHourImpId(params)
    if (response?.list) {
      row.children = response.list.map((item) => {
        const hourStr = String(item.hour).padStart(2, '0');
        const sspFillRate = item.count > 0 ? item.full_count / item.count : 0;
        return { ...item, created_time: `${hourStr}:00:00`, sspFillRate } as RequestDetailRow;
      });
    }
  } catch (e) {
    console.error('加载子表格数据失败:', e);
    row.children = [];
  } finally {
    row.loading = false;
  }
}

function handleExpandChange(row: RequestDetailRow, expandedRows: RequestDetailRow[]) {
  if (Array.isArray(expandedRows)) {
    expandRowKeys.value = expandedRows.map((r) => r.rowKey || '').filter(Boolean);
  } else {
    expandRowKeys.value = [];
  }
  const isExpanded = Array.isArray(expandedRows) && expandedRows.some((r) => r.rowKey === row.rowKey || r === row);
  if (isExpanded) loadChildTableData(row);
}

async function handleSearch() {
  if (!validateTimeSelection()) return;
  currentPage.value = 1;
  await fetchData();
}
async function handleReset() {
  filterForm.value = {
    date: getTodayDate(),
    timeStart: null,
    timeEnd: null,
    mid: null,
    imp_id: null,
    os: 'all',
  };
  timeError.value = '';
  currentPage.value = 1;
  await fetchData();
}
async function handleSizeChange(size: number) {
  pageSize.value = size;
  currentPage.value = 1;
  await fetchData();
}
async function handleCurrentChange(page: number) {
  currentPage.value = page;
  await fetchData();
}

onMounted(async () => {
  await fetchSspAdslotNameMap();
  try {
    const res = await getMidList();
    if (res?.data) mediaOptions.value = res.data.map((item) => ({ label: item, value: item }));
  } catch (e) {
    console.error('获取媒体列表失败:', e);
  }
  await fetchData();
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
.imp-id-cell { line-height: 1.4; .imp-id-name { color: #909399; } }
</style>
