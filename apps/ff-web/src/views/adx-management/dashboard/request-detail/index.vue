<template>
  <div class="request-detail">
    <div class="tab-header">
      <el-tabs v-model="activeTab" @tab-change="handleTabChange">
        <el-tab-pane label="SSP请求明细" name="ssp" />
        <el-tab-pane label="DSP请求明细" name="dsp" />
      </el-tabs>
    </div>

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
        <!-- SSP 筛选：媒体ID、媒体广告位ID -->
        <template v-if="activeTab === 'ssp'">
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
        </template>
        <!-- DSP 筛选：广告主ID、广告主广告位ID -->
        <template v-else>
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
        </template>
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
        <div v-if="activeTab === 'ssp'" class="table-header">
          <el-button
            type="primary"
            :icon="Setting"
            @click="showColumnDialog = true"
            class="column-setting-btn"
          >
            列设置
          </el-button>
        </div>
        <!-- SSP 请求明细表格 -->
        <el-table
          v-if="activeTab === 'ssp'"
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
                  <el-table-column
                    prop="created_time"
                    label="时间"
                    min-width="100"
                    :formatter="fmtTime"
                  />
                  <el-table-column
                    prop="imp_id"
                    label="媒体广告位ID"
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
            </template>
          </el-table-column>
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
            :formatter="fmtTime"
          />
          <el-table-column
            prop="mid"
            label="媒体ID"
            min-width="100"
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

        <!-- DSP 请求明细表格 -->
        <el-table
          v-if="activeTab === 'dsp'"
          :data="dspDisplayData"
          class="request-table"
          style="width: 100%"
          v-loading="loading"
          border
        >
          <el-table-column
            prop="date_int"
            label="日期"
            min-width="120"
            :formatter="fmtDate"
          />
          <el-table-column
            prop="created_time"
            label="时间"
            min-width="100"
            :formatter="fmtTime"
          />
          <el-table-column
            prop="cid"
            label="广告主ID"
            min-width="100"
            :formatter="fmtId"
          />
          <el-table-column
            prop="ad_id"
            label="广告主广告位ID"
            min-width="120"
            :formatter="fmtId"
          />
          <el-table-column
            prop="dsp_request"
            label="请求量DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="dsp_fill"
            label="填充量DSP"
            min-width="120"
            :formatter="fmtInt"
          />
          <el-table-column
            prop="dsp_fill_rate"
            label="填充率DSP"
            min-width="120"
            :formatter="fmtPct"
          />
          <el-table-column
            prop="avg_latency"
            label="平均延迟"
            min-width="120"
            :formatter="fmtLatency"
          />
          <el-table-column
            prop="avg_price"
            label="平均出价"
            min-width="120"
            :formatter="fmtPrice"
          />
        </el-table>
      </div>
      
      <!-- 列设置对话框（仅 SSP） -->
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
          :total="activeTab === 'ssp' ? total : dspTotal"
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
  getAdTitleDataAggregatedByMidHour,
  getAdTitleDataAggregatedByMidHourImpId,
  getDspRequestDataAggregatedByCidHour,
} from '@/api/adx-dashboard';
import type {
  AdTitleDataAggregatedByMidHourImpIdParams,
  DspRequestDataAggregatedByCidHourItem,
} from '@/types/adx-dashboard';

interface RequestDetailRow {
  // 聚合数据字段（主表格：按 mid + 小时聚合）
  date: number; // 日期 格式为：20251212
  hour: number; // 小时 (0-23)
  hour_timestamp: number; // 小时对应的时间戳
  mid: number; // 媒体ID
  count: number; // 请求量-SSP（聚合）
  full_count: number; // 填充量-SSP（聚合）
  latency?: number; // 平均延迟
  price?: number; // 平均出价
  // 计算字段
  created_time?: string; // 格式：HH:mm:ss (由 hour 计算得出)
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
  // 子表格数据
  children?: RequestDetailRow[]; // 子表格数据（按 imp_id 聚合）
  loading?: boolean; // 子表格加载状态
  rowKey?: string; // 用于表格展开的唯一标识
}

const tableData = ref<RequestDetailRow[]>([]);
const activeTab = ref<'ssp' | 'dsp'>('ssp');

// DSP 请求明细数据
interface DspRequestDetailRow extends DspRequestDataAggregatedByCidHourItem {
  created_time?: string;
}
const dspTableData = ref<DspRequestDetailRow[]>([]);

// 小时选项（0-24）
const hourOptions = Array.from({ length: 25 }, (_, i) => ({
  label: String(i).padStart(2, '0'),
  value: String(i).padStart(2, '0'),
}));

// 获取当天日期，格式为 YYYYMMDD
function getTodayDate(): string {
  const today = new Date();
  const year = today.getFullYear();
  const month = String(today.getMonth() + 1).padStart(2, '0');
  const day = String(today.getDate()).padStart(2, '0');
  return `${year}${month}${day}`;
}

// 筛选表单数据，使用数据库字段名
const filterForm = ref({
  date: getTodayDate(), // YYYYMMDD 格式字符串，默认选择当天
  timeStart: null as string | null, // 起始时间，格式为 HH（仅小时，0-24）
  timeEnd: null as string | null, // 结束时间，格式为 HH（仅小时，0-24）
  mid: null as string | null, // 媒体ID，请求时转换为数字
  imp_id: null as string | null, // 广告位ID，请求时转换为数字
  cid: null as string | null, // 广告主ID，请求时转换为数字（数据库没有此字段）
  adid: null as string | null, // 广告主广告位ID，请求时转换为数字（数据库没有此字段）
  os: 'all' as string,
});

const loading = ref(false);
const currentPage = ref(1);
const pageSize = ref(50);
const timeError = ref<string>(''); // 时间选择错误提示
const tableRef = ref(); // 表格实例引用（在模板中使用 ref="tableRef"）
const expandRowKeys = ref<string[]>([]); // 展开的行 rowKey 数组

const mediaOptions = ref<Array<{ label: string; value: string }>>([]);
const mediaSlotOptions = ref<Array<{ label: string; value: string }>>([]);

const advertiserOptions = ref<Array<{ label: string; value: string }>>([]);
const advertiserSlotOptions = ref<Array<{ label: string; value: string }>>([]);

// 必须显示的列（不可取消显示）；SSP 已移除 cid、adid
const requiredColumns = ['date', 'time', 'mid', 'imp_id'];

// 列配置选项（SSP）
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

// 监听日期变化，验证时间选择
watch(() => filterForm.value.date, () => {
  validateTimeSelection();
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

const dspTotal = ref(0);
const dspDisplayData = computed(() =>
  dspTableData.value.map((row) => {
    const hourStr = String(row.hour).padStart(2, '0');
    return { ...row, created_time: `${hourStr}:00:00` };
  })
);

// 将字符串转换为数字（安全的转换函数）
function toNumber(value: string | null | undefined): number | undefined {
  if (!value) return undefined;
  const num = parseInt(value, 10);
  return isNaN(num) ? undefined : num;
}

// 验证时间选择（检查是否选择了时间但没有选择日期）
function validateTimeSelection() {
  const hasTime = filterForm.value.timeStart || filterForm.value.timeEnd;
  const hasDate = !!filterForm.value.date;
  
  if (hasTime && !hasDate) {
    timeError.value = '请先选择日期';
    return false;
  }
  timeError.value = '';
  return true;
}

// 处理起始时间变化
function handleTimeStartChange(value: string | null) {
  // 如果选择了结束时间，验证起始时间不能大于结束时间
  if (value && filterForm.value.timeEnd) {
    const startHour = parseInt(value, 10);
    const endHour = parseInt(filterForm.value.timeEnd, 10);
    if (startHour > endHour) {
      // 如果起始时间大于结束时间，自动调整结束时间
      filterForm.value.timeEnd = value;
    }
  }
  // 验证时间选择
  validateTimeSelection();
}

// 处理结束时间变化
function handleTimeEndChange(value: string | null) {
  // 如果选择了起始时间，验证结束时间不能小于起始时间
  if (value && filterForm.value.timeStart) {
    const startHour = parseInt(filterForm.value.timeStart, 10);
    const endHour = parseInt(value, 10);
    if (endHour < startHour) {
      // 如果结束时间小于起始时间，自动调整起始时间
      filterForm.value.timeStart = value;
    }
  }
  // 验证时间选择
  validateTimeSelection();
}

// 将 HH 格式的时间转换为时间戳（秒级，支持 00-24）
function timeToTimestamp(timeStr: string, dateStr: string | null): number | undefined {
  if (!timeStr || !dateStr) return undefined;
  try {
    // 将 YYYYMMDD 转换为 YYYY-MM-DD
    const year = dateStr.substring(0, 4);
    const month = dateStr.substring(4, 6);
    const day = dateStr.substring(6, 8);
    
    // 处理 24 小时的情况：24:00:00 表示当天的结束时间（即第二天的 00:00:00）
    let timeFormatted: string;
    if (timeStr === '24') {
      // 24:00:00 实际上是第二天的 00:00:00，但我们需要返回当天的最后一秒
      // 即 23:59:59，或者使用第二天的 00:00:00 的时间戳
      const nextDay = new Date(`${year}-${month}-${day}`);
      nextDay.setDate(nextDay.getDate() + 1);
      nextDay.setHours(0, 0, 0, 0);
      return Math.floor(nextDay.getTime() / 1000);
    } else {
      // 时间格式为 HH，需要补充为 HH:00:00
      timeFormatted = timeStr.length === 2 ? `${timeStr}:00:00` : timeStr;
      const dateTimeStr = `${year}-${month}-${day} ${timeFormatted}`;
      const date = new Date(dateTimeStr);
      return Math.floor(date.getTime() / 1000); // 转换为秒级时间戳
    }
  } catch (error) {
    console.error('时间转换失败:', error);
    return undefined;
  }
}

// 获取数据的通用函数（使用聚合接口）
async function fetchData() {
  // 在开始加载前清空所有展开的行（通过清空 expandRowKeys 数组）
  expandRowKeys.value = [];
  
  // 清空所有已加载的子表格数据
  tableData.value.forEach((row) => {
    row.children = [];
    row.loading = false;
  });
  
  loading.value = true;
  
  try {
    // 构建请求参数
    const params: Record<string, any> = {
      page: currentPage.value,
      page_size: pageSize.value,
    };

    // 处理时间区间：如果选择了时间范围，传递起始和结束时间戳
    let timeStart: number | undefined;
    let timeEnd: number | undefined;
    if (filterForm.value.timeStart && filterForm.value.timeEnd && filterForm.value.date) {
      timeStart = timeToTimestamp(filterForm.value.timeStart, filterForm.value.date);
      timeEnd = timeToTimestamp(filterForm.value.timeEnd, filterForm.value.date);
    }

    // 字段映射
    if (filterForm.value.date) {
      params.date = toNumber(filterForm.value.date);
    }
    if (timeStart) {
      params.time_start = timeStart;
    }
    if (timeEnd) {
      params.time_end = timeEnd;
    }
    if (filterForm.value.mid) {
      params.mid = toNumber(filterForm.value.mid);
    }
    if (filterForm.value.imp_id) {
      params.imp_id = toNumber(filterForm.value.imp_id);
    }

    // 调用聚合 API
    const response = await getAdTitleDataAggregatedByMidHour(params);
    
    if (response) {
      // 转换聚合数据为表格行数据
      let mappedData = response.list.map((item) => {
        // 将小时转换为 HH:00:00 格式（用于显示）
        const hourStr = String(item.hour).padStart(2, '0');
        const createdTimeStr = `${hourStr}:00:00`;

        // 计算填充率：full_count / count
        const sspFillRate = item.count > 0 ? item.full_count / item.count : 0;

        // 生成唯一 rowKey
        const rowKey = `${item.date}_${item.mid}_${item.hour}`;

        return {
          ...item,
          created_time: createdTimeStr,
          sspFillRate: sspFillRate,
          rowKey: rowKey,
          children: [] as RequestDetailRow[],
          loading: false,
        };
      });
      
      // 如果选择了时间范围，根据小时进行过滤（左闭右开区间）
      if (filterForm.value.timeStart && filterForm.value.timeEnd) {
        const startHour = parseInt(filterForm.value.timeStart, 10);
        const endHour = parseInt(filterForm.value.timeEnd, 10);
        
        // 过滤数据：只保留 hour >= startHour 且 hour < endHour 的数据
        mappedData = mappedData.filter((item) => {
          return item.hour >= startHour && item.hour < endHour;
        });
      }
      
      tableData.value = mappedData;
      
      // 更新总数（使用 API 返回的总数）
      total.value = response.total || 0;
    } else {
      // 如果没有数据，也要清除展开状态
      tableData.value = [];
      total.value = 0;
    }
  } catch (error) {
    console.error('获取请求详情列表失败:', error);
    tableData.value = [];
    total.value = 0;
  } finally {
    loading.value = false;
  }
}

// 获取 DSP 请求明细数据
async function fetchDspData() {
  loading.value = true;
  try {
    const params: Record<string, any> = {
      page: currentPage.value,
      page_size: pageSize.value,
    };
    if (filterForm.value.date) {
      params.date = toNumber(filterForm.value.date);
    }
    let timeStart: number | undefined;
    let timeEnd: number | undefined;
    if (filterForm.value.timeStart && filterForm.value.timeEnd && filterForm.value.date) {
      timeStart = timeToTimestamp(filterForm.value.timeStart, filterForm.value.date);
      timeEnd = timeToTimestamp(filterForm.value.timeEnd, filterForm.value.date);
    }
    if (timeStart) params.time_start = timeStart;
    if (timeEnd) params.time_end = timeEnd;
    if (filterForm.value.cid) params.cid = filterForm.value.cid;
    if (filterForm.value.adid) params.adid = filterForm.value.adid;

    const response = await getDspRequestDataAggregatedByCidHour(params);
    if (response) {
      dspTableData.value = response.list;
      dspTotal.value = response.total ?? 0;
    } else {
      dspTableData.value = [];
      dspTotal.value = 0;
    }
  } catch (error) {
    console.error('获取 DSP 请求明细失败:', error);
    dspTableData.value = [];
    dspTotal.value = 0;
  } finally {
    loading.value = false;
  }
}

function handleTabChange() {
  if (activeTab.value === 'dsp') showColumnDialog.value = false;
  currentPage.value = 1;
  if (activeTab.value === 'ssp') {
    fetchData();
  } else {
    fetchDspData();
  }
}

// 加载子表格数据
async function loadChildTableData(row: RequestDetailRow) {
  if (row.loading || (row.children && row.children.length > 0)) {
    return; // 正在加载或已加载，不重复加载
  }

  row.loading = true;
  
  try {
    const params: AdTitleDataAggregatedByMidHourImpIdParams = {
      date: row.date,
      mid: row.mid,
      hour: row.hour,
    };

    if (filterForm.value.imp_id) {
      params.imp_id = toNumber(filterForm.value.imp_id);
    }

    const response = await getAdTitleDataAggregatedByMidHourImpId(params);

    if (response && response.list) {
      // 转换子表格数据
      row.children = response.list.map((item) => {
        // 将小时转换为 HH:00:00 格式
        const hourStr = String(item.hour).padStart(2, '0');
        const createdTimeStr = `${hourStr}:00:00`;

        // 计算填充率
        const sspFillRate = item.count > 0 ? item.full_count / item.count : 0;

        return {
          ...item,
          created_time: createdTimeStr,
          sspFillRate: sspFillRate,
        } as RequestDetailRow;
      });
    }
  } catch (error) {
    console.error('加载子表格数据失败:', error);
    row.children = [];
  } finally {
    row.loading = false;
  }
}

// 处理表格展开/收起
function handleExpandChange(row: RequestDetailRow, expandedRows: RequestDetailRow[]) {
  // 更新 expandRowKeys 数组，保持与表格展开状态同步
  if (Array.isArray(expandedRows)) {
    expandRowKeys.value = expandedRows.map((expandedRow) => expandedRow.rowKey || '').filter(Boolean);
  } else {
    expandRowKeys.value = [];
  }
  
  // 如果当前行在展开数组中，说明是展开操作，加载子表格数据
  const isExpanded = Array.isArray(expandedRows) && expandedRows.some((expandedRow) => {
    return expandedRow.rowKey === row.rowKey || expandedRow === row;
  });
  if (isExpanded) {
    // 展开：加载子表格数据
    loadChildTableData(row);
  }
}

async function handleSearch() {
  if (!validateTimeSelection()) return;
  currentPage.value = 1;
  if (activeTab.value === 'ssp') {
    await fetchData();
  } else {
    await fetchDspData();
  }
}

async function handleReset() {
  filterForm.value = {
    date: getTodayDate(),
    timeStart: null,
    timeEnd: null,
    mid: null,
    imp_id: null,
    cid: null,
    adid: null,
    os: 'all',
  };
  timeError.value = '';
  currentPage.value = 1;
  if (activeTab.value === 'ssp') {
    await fetchData();
  } else {
    await fetchDspData();
  }
}

async function handleSizeChange(size: number) {
  pageSize.value = size;
  currentPage.value = 1;
  if (activeTab.value === 'ssp') await fetchData();
  else await fetchDspData();
}
async function handleCurrentChange(page: number) {
  currentPage.value = page;
  if (activeTab.value === 'ssp') await fetchData();
  else await fetchDspData();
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

// 平均延迟（毫秒），DSP 明细使用
function fmtLatency(_row: unknown, _col: unknown, cellValue: number | undefined) {
  if (cellValue == null) return '/';
  return `${Number(cellValue).toFixed(2)}`;
}
// 格式化时间字段：将 HH:mm:ss 格式转换为 X时 格式（去掉前导零）
function fmtTime(_row: unknown, _col: unknown, cellValue: string | undefined) {
  if (cellValue == null || cellValue === '') {
    return '/';
  }
  // 从 "HH:mm:ss" 格式中提取小时数
  const match = String(cellValue).match(/^(\d{2}):\d{2}:\d{2}$/);
  if (match) {
    const hour = parseInt(match[1], 10);
    return `${hour}时`;
  }
  return cellValue;
}
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;
.request-detail {
  background: $bg-white;
}
.tab-header {
  @include area-padding;
  @include border-bottom;
  :deep(.el-tabs__header) { margin-bottom: 0; }
  :deep(.el-tabs__item) { font-size: 15px; font-weight: 600; }
  :deep(.el-tabs__nav-wrap::after) { height: 1px; }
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
      
      // 时间选择器需要更宽的宽度
      &.filter-item-time {
        width: 360px;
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

// 小时范围选择器样式
.hour-range-selector-wrapper {
  flex: 1;
  display: flex;
  flex-direction: column;
  gap: 4px;
}

.hour-range-selector {
  display: flex;
  align-items: center;
  gap: $spacing-xs;
  
  .hour-select {
    flex: 1;
    min-width: 0;
  }
  
  .time-separator {
    white-space: nowrap;
    color: #606266;
    font-size: 14px;
    padding: 0 4px;
  }
}

.time-error-text {
  color: var(--el-color-danger);
  font-size: 12px;
  line-height: 1;
  padding-left: 2px;
}

// 子表格样式
.child-table-wrapper {
  padding: 16px;
  background: #f5f7fa;
  
  .child-table {
    background: $bg-white;
    font-size: 14px;
    
    :deep(.el-table__cell) {
      text-align: center;
      .cell {
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
        text-align: center;
      }
    }
    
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
