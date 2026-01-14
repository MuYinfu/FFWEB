<template>
  <div class="request-detail">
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
          <label class="filter-label">时间:</label>
          <el-time-picker
            v-model="filterForm.time"
            is-range
            range-separator="至"
            start-placeholder="起始时间"
            end-placeholder="结束时间"
            value-format="HH:mm:ss"
            format="HH:mm:ss"
            class="filter-input hour-only-time-picker"
            @change="handleTimeRangeChange"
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
          <label class="filter-label">广告主ID:</label>
          <el-select
            v-model="filterForm.cid"
            placeholder="请选择广告主ID"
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
        </div>
        <div class="filter-item">
          <label class="filter-label">广告主广告位ID:</label>
          <el-select
            v-model="filterForm.adid"
            placeholder="请选择广告主广告位ID"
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
          :data="displayData"
          class="request-table"
          style="width: 100%"
          v-loading="loading"
          border
        >
          <el-table-column
            prop="date"
            label="日期"
            min-width="120"
            :formatter="fmtDate"
          />
          <el-table-column
            prop="created_time"
            label="时间"
            min-width="100"
          />
          <el-table-column
            prop="mid"
            label="媒体ID"
            min-width="100"
            :formatter="fmtId"
          />
          <el-table-column
            prop="imp_id"
            label="媒体广告位ID"
            min-width="120"
            :formatter="fmtId"
          />
          <el-table-column
            prop="cid"
            label="广告主ID"
            min-width="100"
            :formatter="fmtId"
          />
          <el-table-column
            prop="adid"
            label="广告主广告位ID"
            min-width="120"
            :formatter="fmtId"
          />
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
            :formatter="fmtPrice"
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
              :disabled="requiredColumns.includes(column.key)"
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
import { localStorage } from '@ai/cache';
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
  mid: number; // 媒体ID
  imp_id: number; // 广告位ID
  latency?: number; // 平均延迟
  full_count: number; // 填充数量
  price?: number; // 平均出价
  // 计算字段
  created_time?: string; // 格式：HH:mm:ss (由 time 计算得出)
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
  time: null as [string, string] | null, // 时间区间 [起始时间, 结束时间]，格式为 HH:mm:ss
  mid: null as string | null, // 媒体ID，请求时转换为数字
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

// 必须显示的列（不可取消显示）
const requiredColumns = ['date', 'time', 'mid', 'imp_id', 'cid', 'adid'];

// 列配置选项
const columnOptions = [
  { key: 'date', label: '日期' },
  { key: 'time', label: '时间' },
  { key: 'mid', label: '媒体ID' },
  { key: 'imp_id', label: '媒体广告位ID' },
  { key: 'cid', label: '广告主ID' },
  { key: 'adid', label: '广告主广告位ID' },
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

// 默认显示的列（可以根据需求调整）
const defaultVisibleColumns = [
  ...requiredColumns, // 必须显示的列始终包含在默认显示中
  'count',
  'full_count',
  'sspFillRate',
  'latency',
  'price'
];

// 当前选中的列
const selectedColumns = ref<string[]>([...defaultVisibleColumns]);

// 可见列状态
const visibleColumns = ref<Record<string, boolean>>({});

// 列设置对话框显示状态
const showColumnDialog = ref(false);

// 本地缓存 key
const COLUMN_SETTINGS_KEY = 'request-detail-column-settings';

// 从本地缓存读取列设置
function loadColumnSettingsFromCache(): string[] | null {
  try {
    const cached = localStorage.get<string[]>(COLUMN_SETTINGS_KEY);
    if (cached && Array.isArray(cached)) {
      // 验证缓存的数据是否有效：必须包含所有必选列
      const hasAllRequired = requiredColumns.every(col => cached.includes(col));
      if (hasAllRequired) {
        // 过滤掉无效的列（不在 columnOptions 中的列）
        const validColumnKeys = columnOptions.map(col => col.key);
        return cached.filter(col => validColumnKeys.includes(col));
      }
    }
  } catch (error) {
    console.warn('读取列设置缓存失败:', error);
  }
  return null;
}

// 保存列设置到本地缓存
function saveColumnSettingsToCache(columns: string[]) {
  try {
    localStorage.set(COLUMN_SETTINGS_KEY, columns);
  } catch (error) {
    console.warn('保存列设置缓存失败:', error);
  }
}

// 初始化可见列状态
function initVisibleColumns() {
  // 先从本地缓存读取设置
  const cachedColumns = loadColumnSettingsFromCache();
  const columnsToUse = cachedColumns || defaultVisibleColumns;
  
  const columns: Record<string, boolean> = {};
  columnOptions.forEach((col) => {
    // 必须显示的列始终为 true，且不通过 visibleColumns 控制
    if (!requiredColumns.includes(col.key)) {
      columns[col.key] = columnsToUse.includes(col.key);
    }
  });
  visibleColumns.value = columns;
  // 确保必须显示的列始终包含在 selectedColumns 中
  const allSelected = [...new Set([...requiredColumns, ...columnsToUse])];
  selectedColumns.value = allSelected;
}

// 确认列设置
function handleConfirmColumns() {
  // 确保必须显示的列始终包含在 selectedColumns 中
  const allSelected = [...new Set([...requiredColumns, ...selectedColumns.value])];
  selectedColumns.value = allSelected;
  
  const columns: Record<string, boolean> = {};
  columnOptions.forEach((col) => {
    // 必须显示的列不通过 visibleColumns 控制
    if (!requiredColumns.includes(col.key)) {
      columns[col.key] = selectedColumns.value.includes(col.key);
    }
  });
  visibleColumns.value = columns;
  
  // 保存列设置到本地缓存
  saveColumnSettingsToCache(allSelected);
  
  showColumnDialog.value = false;
}

// 重置列设置
function handleResetColumns() {
  // 重置时确保必须显示的列始终包含
  const allSelected = [...new Set([...requiredColumns, ...defaultVisibleColumns])];
  selectedColumns.value = allSelected;
  
  // 清除本地缓存，恢复默认设置
  try {
    localStorage.remove(COLUMN_SETTINGS_KEY);
  } catch (error) {
    console.warn('清除列设置缓存失败:', error);
  }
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

// 处理时间范围变化，确保分钟和秒数始终为00:00
function handleTimeRangeChange(value: [string, string] | null) {
  if (!value || !Array.isArray(value) || value.length !== 2) {
    return;
  }
  
  // 确保分钟和秒数始终为00:00
  const normalizedValue: [string, string] = [
    normalizeTimeToHourOnly(value[0]),
    normalizeTimeToHourOnly(value[1])
  ];
  
  // 只有当值发生变化时才更新，避免无限循环
  if (normalizedValue[0] !== value[0] || normalizedValue[1] !== value[1]) {
    filterForm.value.time = normalizedValue;
  }
}

// 将时间字符串标准化为仅小时格式（分钟和秒数固定为00:00）
function normalizeTimeToHourOnly(timeStr: string | null | undefined): string {
  if (!timeStr) return '00:00:00';
  
  // 提取小时部分
  const parts = timeStr.split(':');
  const hour = parts[0] || '00';
  // 确保小时是两位数
  const hourPadded = hour.padStart(2, '0');
  
  return `${hourPadded}:00:00`;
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

    // 处理时间区间：如果选择了时间范围，传递起始和结束时间戳
    let timeStart: number | undefined;
    let timeEnd: number | undefined;
    if (filterForm.value.time && Array.isArray(filterForm.value.time) && filterForm.value.time.length === 2 && filterForm.value.date) {
      const [startTime, endTime] = filterForm.value.time;
      timeStart = timeToTimestamp(startTime, filterForm.value.date);
      timeEnd = timeToTimestamp(endTime, filterForm.value.date);
    }

    // 数据库字段映射：字段名 -> 转换函数
    const fieldMappings: Array<{
      key: string;
      value: any;
      transform?: (val: any) => any;
    }> = [
      { key: 'date', value: filterForm.value.date, transform: toNumber },
      { key: 'time', value: timeStart }, // 使用起始时间作为主要查询条件
      { key: 'time_start', value: timeStart }, // 时间区间起始时间
      { key: 'time_end', value: timeEnd }, // 时间区间结束时间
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
        // 将时间戳转换为 HH:mm:ss 格式（用于显示）
        const dateTime = new Date(item.time * 1000);
        const hours = String(dateTime.getHours()).padStart(2, '0');
        const minutes = String(dateTime.getMinutes()).padStart(2, '0');
        const seconds = String(dateTime.getSeconds()).padStart(2, '0');
        const createdTimeStr = `${hours}:${minutes}:${seconds}`;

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
    time: null, // 时间区间重置为null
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

function fmtDate(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) {
    return '/';
  }
  // 将数字格式的日期（如 20251212）转换为 YYYY-MM-DD 格式
  const dateStr = String(cellValue);
  if (dateStr.length === 8) {
    return `${dateStr.substring(0, 4)}-${dateStr.substring(4, 6)}-${dateStr.substring(6, 8)}`;
  }
  return cellValue;
}

// 格式化 ID 字段：有数据显示原数据，没有数据显示空
function fmtId(_row: unknown, _col: unknown, cellValue: number | string | undefined) {
  if (cellValue == null || cellValue === '') {
    return '/';
  }
  return String(cellValue);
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
function fmtPrice(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) {
    return '/';
  }
  // 平均出价单位是分，需要除以100转换为元
  const yuan = Number(cellValue) / 100;
  return `¥ ${yuan.toFixed(2)}`;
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

// 仅小时时间选择器样式：隐藏分秒选择面板
.hour-only-time-picker {
  // 隐藏分钟和秒数的选择列
  :deep(.el-time-panel) {
    .el-time-spinner {
      // 只显示小时列，隐藏分钟和秒数列
      .el-time-spinner__wrapper {
        &:nth-child(2),
        &:nth-child(3) {
          display: none !important;
        }
      }
    }
  }
  
  // 针对区间选择器的两个面板都应用样式
  :deep(.el-time-range-picker__content) {
    .el-time-panel {
      .el-time-spinner {
        .el-time-spinner__wrapper {
          &:nth-child(2),
          &:nth-child(3) {
            display: none !important;
          }
        }
      }
    }
  }
}

// 响应式样式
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
  // pagination 区在移动端仍保持居中，无需额外覆盖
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
