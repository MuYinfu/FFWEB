<template>
  <el-drawer
    v-model="visible"
    title="广告配置"
    :size="800"
    @close="handleClose"
  >
    <el-scrollbar height="calc(100vh - 120px)">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="ad-config-form"
      >
        <!-- 广告位ID（只读） -->
        <el-form-item label="广告位ID">
          <el-input
            :value="adSlotData?.ad_id"
            disabled
          />
        </el-form-item>

        <!-- 广告位名称（只读） -->
        <el-form-item label="广告位名称">
          <el-input
            :value="adSlotData?.ad_slot_name"
            disabled
          />
        </el-form-item>

        <!-- 底价设置 -->
        <el-form-item label="底价设置">
          <el-radio-group v-model="formData.floor_price_type">
            <el-radio value="unified">统一底价</el-radio>
            <el-radio value="segmented">分时段底价</el-radio>
          </el-radio-group>
        </el-form-item>
        <!-- 统一底价 -->
        <el-form-item v-if="formData.floor_price_type === 'unified'" prop="floor_price">
          <div style="display: flex; align-items: center; width: 100%">
            <el-input-number
              v-model="formData.floor_price"
              :min="0.01"
              :max="1000"
              :precision="2"
              :step="0.01"
              placeholder="请输入底价，不输入则为0"
              :controls-position="'right'"
              style="flex: 1"
            />
            <span style="margin-left: 8px; white-space: nowrap">元/CPM</span>
          </div>
          <div class="form-tip">
            不输入时，请求DSP的广告底价不做过滤，依据SSP的底价进行请求
          </div>
        </el-form-item>
        <!-- 分时段底价 -->
        <template v-if="formData.floor_price_type === 'segmented'">
          <el-form-item
            v-for="(seg, index) in formData.floor_price_segments"
            :key="seg.id"
            label="时段"
            class="floor-segment-row"
          >
            <div class="segment-row">
              <el-select
                v-model="seg.start_hour"
                placeholder="起始时间"
                style="width: 120px"
                @change="validateAllSegments"
              >
                <el-option
                  v-for="h in 24"
                  :key="h - 1"
                  :label="`${h - 1}点`"
                  :value="h - 1"
                />
              </el-select>
              <span class="time-separator">至</span>
              <el-select
                v-model="seg.end_hour"
                placeholder="结束时间"
                style="width: 120px"
                @change="validateAllSegments"
              >
                <el-option
                  v-for="h in 24"
                  :key="h"
                  :label="`${h}点`"
                  :value="h"
                />
              </el-select>
              <el-input-number
                v-model="seg.floor_price"
                :min="0.01"
                :max="1000"
                :precision="2"
                :step="0.01"
                :controls-position="'right'"
                style="width: 140px; margin-left: 8px"
              />
              <span style="margin-left: 4px; white-space: nowrap">元/CPM</span>
              <el-button
                v-if="formData.floor_price_segments.length > 1"
                type="danger"
                circle
                size="small"
                style="margin-left: 8px"
                @click="removeFloorSegment(index)"
              >
                <el-icon><Minus /></el-icon>
              </el-button>
              <el-button
                type="primary"
                circle
                size="small"
                :style="{ marginLeft: formData.floor_price_segments.length > 1 ? '4px' : '8px' }"
                :disabled="!canAddFloorSegment"
                @click="addFloorSegment"
              >
                <el-icon><Plus /></el-icon>
              </el-button>
            </div>
            <div v-if="segmentErrors[index]" class="error-text">{{ segmentErrors[index] }}</div>
          </el-form-item>
        </template>
        <el-form-item v-if="formData.floor_price_type === 'segmented'" label=" ">
          <div class="form-tip">
            未选择的时段沿用SSP底价；当ADX底价≤SSP底价时采用SSP底价，当ADX底价&gt;SSP底价时采用ADX底价。底价支持两位小数，单位元/CPM。
          </div>
        </el-form-item>

        <!-- 请求时间 -->
        <el-form-item label="请求时间" prop="request_start_time" required>
          <div class="request-time-container">
            <el-date-picker
              v-model="formData.request_start_time"
              type="datetime"
              placeholder="请选择开始时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              :picker-options="pickerOptions"
              :default-time="new Date(2000, 1, 1, 0, 0, 0)"
              :disabled-date="disabledStartDate"
              class="time-picker"
              @change="handleStartTimeChange"
            />
            <span class="time-separator">至</span>
            <el-date-picker
              v-model="formData.request_end_time"
              type="datetime"
              placeholder="请选择结束时间"
              format="YYYY-MM-DD HH:mm"
              value-format="YYYY-MM-DD HH:mm:ss"
              :picker-options="pickerOptions"
              :default-time="new Date(2000, 1, 1, 23, 59, 59)"
              :disabled-date="disabledEndDate"
              class="time-picker"
            />
          </div>
          <div class="form-tip">
            在请求时间范围内，请求DSP广告，超过请求时间，则不再请求
          </div>
        </el-form-item>
        <!-- 设备频控 -->
        <el-form-item label="设备频控" prop="device_limit_mode">
          <el-radio-group
            :key="deviceLimitRadioKey"
            v-model="formData.device_limit_mode"
          >
            <el-radio
              :value="DEVICE_LIMIT_MODE_REQ"
              @click="toggleDeviceLimitMode(DEVICE_LIMIT_MODE_REQ, $event)"
            >
              请求频控
            </el-radio>
            <el-radio
              :value="DEVICE_LIMIT_MODE_IMP"
              @click="toggleDeviceLimitMode(DEVICE_LIMIT_MODE_IMP, $event)"
            >
              曝光频控
            </el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="formData.device_limit_mode === DEVICE_LIMIT_MODE_REQ"
          label="请求频控"
          prop="device_limit_value"
        >
          <div style="display: flex; align-items: center; width: 100%">
            <el-input-number
              v-model="formData.device_limit_value"
              :min="1"
              :max="1000000"
              :precision="0"
              :controls-position="'right'"
              placeholder="请输入单设备请求频控次数"
              style="flex: 1"
            />
            <span style="margin-left: 8px; white-space: nowrap">次/天</span>
          </div>
          <div class="form-tip">请求DSP广告时，针对设备维度进行广告请求频控</div>
        </el-form-item>
        <el-form-item
          v-if="formData.device_limit_mode === DEVICE_LIMIT_MODE_IMP"
          label="曝光频控"
          prop="device_limit_value"
        >
          <div style="display: flex; align-items: center; width: 100%">
            <el-input-number
              v-model="formData.device_limit_value"
              :min="1"
              :max="1000000"
              :precision="0"
              :controls-position="'right'"
              placeholder="请输入单设备曝光频控次数"
              style="flex: 1"
            />
            <span style="margin-left: 8px; white-space: nowrap">次/天</span>
          </div>
          <div class="form-tip">请求DSP广告时，针对设备维度进行广告曝光频控。注意：曝光存在延迟</div>
        </el-form-item>

        <!-- 限流方式 -->
        <el-form-item label="限流方式" prop="rate_limit_type" required>
          <el-radio-group v-model="formData.rate_limit_type" @change="onRateLimitTypeChange">
            <el-radio :value="1">请求QPS</el-radio>
            <el-radio :value="2">请求量级</el-radio>
            <el-radio :value="3">曝光量级</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 请求QPS：QPS限额 + 限流时段 -->
        <template v-if="formData.rate_limit_type === 1">
          <el-form-item label="QPS限额" prop="qps_limit" required>
            <el-input
              v-model="formData.qps_limit"
              placeholder="请输入QPS限额"
              :maxlength="6"
              @input="handleQpsLimitInput"
            />
            <div class="form-tip">请求DSP广告时，采用限制QPS的方式进行流量频控。</div>
          </el-form-item>
          <el-form-item label="限流时段" prop="qps_time_segment_type" required>
            <el-radio-group v-model="formData.qps_time_segment_type">
              <el-radio :value="0">不拆分</el-radio>
              <el-radio :value="1">拆分</el-radio>
            </el-radio-group>
          </el-form-item>
          <template v-if="formData.qps_time_segment_type === 1">
            <el-form-item
              v-for="(seg, index) in formData.qps_segments"
              :key="seg.id"
              label="时段"
              class="floor-segment-row"
            >
              <div class="segment-row">
                <el-select v-model="seg.start_hour" placeholder="起始时间" style="width: 120px" @change="validateQpsSegments">
                  <el-option v-for="h in 24" :key="h - 1" :label="`${h - 1}点`" :value="h - 1" />
                </el-select>
                <span class="time-separator">至</span>
                <el-select v-model="seg.end_hour" placeholder="结束时间" style="width: 120px" @change="validateQpsSegments">
                  <el-option v-for="h in 24" :key="h" :label="`${h}点`" :value="h" />
                </el-select>
                <el-input-number v-model="seg.pct_qps" :min="1" :max="100" :precision="0" :controls-position="'right'" style="width: 120px; margin-left: 8px" />
                <span style="margin-left: 4px; white-space: nowrap">%请求QPS</span>
                <el-button v-if="formData.qps_segments.length > 1" type="danger" circle size="small" style="margin-left: 8px" @click="removeQpsSegment(index)">
                  <el-icon><Minus /></el-icon>
                </el-button>
                <el-button type="primary" circle size="small" :style="{ marginLeft: formData.qps_segments.length > 1 ? '4px' : '8px' }" :disabled="!canAddQpsSegment" @click="addQpsSegment">
                  <el-icon><Plus /></el-icon>
                </el-button>
              </div>
              <div v-if="qpsSegmentErrors[index]" class="error-text">{{ qpsSegmentErrors[index] }}</div>
            </el-form-item>
          </template>
        </template>

        <!-- 请求量级：请求量级输入 + 频控方式 -->
        <template v-if="formData.rate_limit_type === 2">
          <el-form-item label="请求量级" prop="request_volume_limit" required>
            <div style="display: flex; align-items: center; width: 100%">
              <el-input-number v-model="formData.request_volume_limit" :min="1" :precision="0" placeholder="请输入请求量级" :controls-position="'right'" style="flex: 1" />
              <span style="margin-left: 8px; white-space: nowrap">万次</span>
            </div>
            <div class="form-tip">请求DSP广告时，采用限制请求量级的方式进行流量频控</div>
          </el-form-item>
          <el-form-item label="频控方式" prop="freq_control_type" required>
            <el-radio-group v-model="formData.freq_control_type">
              <el-radio :value="0">均匀放量</el-radio>
              <el-radio :value="1">优先放量</el-radio>
              <el-radio :value="2">时段控制</el-radio>
            </el-radio-group>
          </el-form-item>
          <template v-if="formData.freq_control_type === 2">
            <el-form-item
              v-for="(seg, index) in formData.request_volume_segments"
              :key="seg.id"
              label="时段"
              class="floor-segment-row"
            >
              <div class="segment-row">
                <el-select v-model="seg.start_hour" placeholder="起始时间" style="width: 120px" @change="validateRequestVolumeSegments">
                  <el-option v-for="h in 24" :key="h - 1" :label="`${h - 1}点`" :value="h - 1" />
                </el-select>
                <span class="time-separator">至</span>
                <el-select v-model="seg.end_hour" placeholder="结束时间" style="width: 120px" @change="validateRequestVolumeSegments">
                  <el-option v-for="h in 24" :key="h" :label="`${h}点`" :value="h" />
                </el-select>
                <el-input-number
                  v-model="seg.pct_volume"
                  :min="1"
                  :max="100"
                  :precision="0"
                  :controls-position="'right'"
                  style="width: 120px; margin-left: 8px"
                  @change="validateRequestVolumeSegments"
                  @input="validateRequestVolumeSegments"
                />
                <span style="margin-left: 4px; white-space: nowrap">%请求量级</span>
                <el-button v-if="formData.request_volume_segments.length > 1" type="danger" circle size="small" style="margin-left: 8px" @click="removeRequestVolumeSegment(index)">
                  <el-icon><Minus /></el-icon>
                </el-button>
                <el-button
                  type="primary"
                  circle
                  size="small"
                  :style="{ marginLeft: formData.request_volume_segments.length > 1 ? '4px' : '8px' }"
                  :disabled="!canAddRequestVolumeSegment"
                  @click="addRequestVolumeSegment"
                >
                  <el-icon><Plus /></el-icon>
                </el-button>
              </div>
              <div v-if="requestVolumeSegmentErrors[index]" class="error-text">{{ requestVolumeSegmentErrors[index] }}</div>
            </el-form-item>
            <div v-if="requestVolumeSegmentSumError" class="error-text" style="margin-bottom: 12px">{{ requestVolumeSegmentSumError }}</div>
          </template>
        </template>

        <!-- 曝光量级 -->
        <template v-if="formData.rate_limit_type === 3">
          <el-form-item label="曝光量级" prop="exposure_limit" required>
            <div style="display: flex; align-items: center; width: 100%">
              <el-input-number v-model="formData.exposure_limit" :min="1" :precision="0" placeholder="请输入曝光量级" :controls-position="'right'" :max="9999999999" style="flex: 1" @input="handleExposureLimitInput" />
              <span style="margin-left: 8px; white-space: nowrap">次</span>
            </div>
            <div class="form-tip">请求DSP广告时，采用限制曝光量级的方式进行流量频控</div>
          </el-form-item>
          <el-form-item label="QPS峰值" prop="qps_peak_limit">
            <el-input-number
              v-model="formData.qps_peak_limit"
              :min="1"
              :precision="0"
              placeholder="请输入QPS峰值限制"
              :controls-position="'right'"
              :max="999999"
              style="width: 100%"
              @input="handleQpsPeakInput"
            />
            <div class="form-tip">曝光量级时的 QPS 峰值限制，默认 500</div>
          </el-form-item>
        </template>
      </el-form>
    </el-scrollbar>

    <template #footer>
      <div style="display: flex; justify-content: flex-end; gap: 12px">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleSubmit"
        >
          确认
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed, nextTick } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { Plus, Minus } from '@element-plus/icons-vue';
import {
  updateDspAdslotConfig,
  getDspAdslotById,
  type DspAdslotDetail,
  RATE_LIMIT_TYPE_QPS,
  RATE_LIMIT_TYPE_REQUEST_VOLUME,
  QPS_TIME_SEGMENT_NO_SPLIT,
  QPS_TIME_SEGMENT_SPLIT,
  FREQ_CONTROL_SEGMENT,
  DEVICE_LIMIT_MODE_REQ,
  DEVICE_LIMIT_MODE_IMP,
  type QpsSegmentItem,
  type RequestVolumeSegmentItem,
} from '@/api/dsp-adslot';
import { getOperatorPayload } from '@/utils/operatorPayload';

// 分时段底价单项
interface FloorPriceSegment {
  id: number;
  start_hour: number;
  end_hour: number;
  floor_price: number;
}

let segmentIdCounter = 0;
function newSegmentId() {
  return ++segmentIdCounter;
}
function createDefaultSegment(): FloorPriceSegment {
  return { id: newSegmentId(), start_hour: 0, end_hour: 1, floor_price: 0.01 };
}
/** 根据起止小时创建分时段底价项（用于新增条） */
function createFloorSegment(start_hour: number, end_hour: number, floor_price = 0.01): FloorPriceSegment {
  return { id: newSegmentId(), start_hour, end_hour, floor_price };
}

/** 计算当前分时段底价已覆盖的小时集合（0–23） */
function getFloorSegmentCoveredHours(): Set<number> {
  const covered = new Set<number>();
  for (const seg of formData.floor_price_segments) {
    for (let h = seg.start_hour; h < seg.end_hour && h < 24; h++) {
      covered.add(h);
    }
  }
  return covered;
}

/** 判断 0–23 是否已被完全覆盖 */
function isFloorSegmentsFullCoverage(): boolean {
  const covered = getFloorSegmentCoveredHours();
  return covered.size >= 24;
}

/** 返回第一个未被覆盖的小时（0–23），若已全覆盖则返回 null */
function getFirstUncoveredHour(): number | null {
  const covered = getFloorSegmentCoveredHours();
  for (let h = 0; h < 24; h++) {
    if (!covered.has(h)) return h;
  }
  return null;
}

/** 按起始时间、结束时间排序分时段底价列表 */
function sortFloorSegmentsByTime() {
  formData.floor_price_segments.sort((a, b) => a.start_hour - b.start_hour || a.end_hour - b.end_hour);
}

interface QpsSegmentWithId extends QpsSegmentItem {
  id: number;
}
function createDefaultQpsSegment(): QpsSegmentWithId {
  return { id: newSegmentId(), start_hour: 0, end_hour: 1, pct_qps: 1 };
}
/** 根据起止小时创建 QPS 时段项（用于新增条） */
function createQpsSegment(start_hour: number, end_hour: number, pct_qps = 1): QpsSegmentWithId {
  return { id: newSegmentId(), start_hour, end_hour, pct_qps };
}
/** 计算当前 QPS 时段已覆盖的小时集合（0–23） */
function getQpsSegmentCoveredHours(): Set<number> {
  const covered = new Set<number>();
  for (const seg of formData.qps_segments) {
    for (let h = seg.start_hour; h < seg.end_hour && h < 24; h++) covered.add(h);
  }
  return covered;
}
/** QPS 时段是否已全覆盖 0–23 */
function isQpsSegmentsFullCoverage(): boolean {
  return getQpsSegmentCoveredHours().size >= 24;
}
/** QPS 时段中第一个未覆盖的小时，已全覆盖则返回 null */
function getFirstUncoveredQpsHour(): number | null {
  const covered = getQpsSegmentCoveredHours();
  for (let h = 0; h < 24; h++) if (!covered.has(h)) return h;
  return null;
}
/** 按起始/结束时间排序 QPS 时段 */
function sortQpsSegmentsByTime() {
  formData.qps_segments.sort((a, b) => a.start_hour - b.start_hour || a.end_hour - b.end_hour);
}

interface RequestVolumeSegmentWithId extends RequestVolumeSegmentItem {
  id: number;
}
function createDefaultRequestVolumeSegment(): RequestVolumeSegmentWithId {
  return { id: newSegmentId(), start_hour: 0, end_hour: 1, pct_volume: 1 };
}
/** 按起止小时创建请求量级时段项（用于新增条） */
function createRequestVolumeSegment(start_hour: number, end_hour: number, pct_volume = 1): RequestVolumeSegmentWithId {
  return { id: newSegmentId(), start_hour, end_hour, pct_volume };
}
/** 请求量级时段已覆盖的小时集合（0–23） */
function getRequestVolumeSegmentCoveredHours(): Set<number> {
  const covered = new Set<number>();
  for (const seg of formData.request_volume_segments) {
    for (let h = seg.start_hour; h < seg.end_hour && h < 24; h++) covered.add(h);
  }
  return covered;
}
/** 请求量级时段是否已全覆盖 0–23 */
function isRequestVolumeSegmentsFullCoverage(): boolean {
  return getRequestVolumeSegmentCoveredHours().size >= 24;
}
/** 请求量级时段中第一个未覆盖的小时，已全覆盖则返回 null */
function getFirstUncoveredRequestVolumeHour(): number | null {
  const covered = getRequestVolumeSegmentCoveredHours();
  for (let h = 0; h < 24; h++) if (!covered.has(h)) return h;
  return null;
}
/** 按起始/结束时间排序请求量级时段 */
function sortRequestVolumeSegmentsByTime() {
  formData.request_volume_segments.sort((a, b) => a.start_hour - b.start_hour || a.end_hour - b.end_hour);
}

interface Props {
  modelValue: boolean;
  adslotId: number | null;
}

const props = withDefaults(defineProps<Props>(), {
  adslotId: null,
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  success: [];
}>();

const formRef = ref<FormInstance>();
const submitting = ref(false);
const adSlotData = ref<DspAdslotDetail | null>(null);
const originalRequestStartTime = ref<string | undefined>(undefined);
const originalRequestEndTime = ref<string | undefined>(undefined);

const formData = reactive<{
  floor_price_type: 'unified' | 'segmented';
  floor_price?: number;
  floor_price_segments: FloorPriceSegment[];
  request_start_time?: string;
  request_end_time?: string;
  rate_limit_type: number;
  qps_limit?: string;
  qps_time_segment_type: number;
  qps_segments: QpsSegmentWithId[];
  request_volume_limit?: number;
  freq_control_type: number;
  request_volume_segments: RequestVolumeSegmentWithId[];
  exposure_limit?: number;
  qps_peak_limit?: number;
  device_limit_mode?: string;
  device_limit_value?: number;
}>({
  floor_price_type: 'unified',
  floor_price: undefined,
  floor_price_segments: [createDefaultSegment()],
  request_start_time: undefined,
  request_end_time: undefined,
  rate_limit_type: 1,
  qps_limit: undefined,
  qps_time_segment_type: QPS_TIME_SEGMENT_NO_SPLIT,
  qps_segments: [createDefaultQpsSegment()],
  request_volume_limit: undefined,
  freq_control_type: 0,
  request_volume_segments: [createDefaultRequestVolumeSegment()],
  exposure_limit: undefined,
  qps_peak_limit: 500,
  device_limit_mode: undefined,
  device_limit_value: undefined,
});

/** 取消选中时强制重渲染 radio-group，否则 EP 内部状态与 v-model 不同步 */
const deviceLimitRadioKey = ref(0);

/** 分时段底价是否还能添加（未全覆盖 24h 时可添加） */
const canAddFloorSegment = computed(() => formData.floor_price_type !== 'segmented' || !isFloorSegmentsFullCoverage());
/** QPS 时段是否还能添加（未全覆盖 24h 时可添加） */
const canAddQpsSegment = computed(
  () => formData.qps_time_segment_type !== 1 || !isQpsSegmentsFullCoverage(),
);
/** 请求量级时段是否还能添加（未全覆盖 24h 时可添加） */
const canAddRequestVolumeSegment = computed(
  () =>
    formData.rate_limit_type !== 2 ||
    formData.freq_control_type !== FREQ_CONTROL_SEGMENT ||
    !isRequestVolumeSegmentsFullCoverage(),
);

const segmentErrors = ref<Record<number, string>>({});
const qpsSegmentErrors = ref<Record<number, string>>({});
const requestVolumeSegmentErrors = ref<Record<number, string>>({});
const requestVolumeSegmentSumError = ref('');

function segmentsOverlap(a: number, b: number, c: number, d: number): boolean {
  return a < d && c < b;
}

function validateAllSegments(): boolean {
  const errs: Record<number, string> = {};
  const list = formData.floor_price_segments;
  for (let i = 0; i < list.length; i++) {
    const seg = list[i];
    if (seg.end_hour <= seg.start_hour) {
      errs[i] = '结束时间须大于起始时间';
      continue;
    }
    let overlap = false;
    for (let j = 0; j < list.length; j++) {
      if (j === i) continue;
      const other = list[j];
      if (segmentsOverlap(seg.start_hour, seg.end_hour, other.start_hour, other.end_hour)) {
        overlap = true;
        break;
      }
    }
    errs[i] = overlap ? '时段不可重叠' : '';
  }
  segmentErrors.value = errs;
  return !Object.values(errs).some(Boolean);
}

const addFloorSegment = () => {
  // 已全覆盖 24h 时不再添加
  if (isFloorSegmentsFullCoverage()) {
    return;
  }
  const list = formData.floor_price_segments;
  const last = list[list.length - 1];
  if (!last) {
    formData.floor_price_segments.push(createDefaultSegment());
    sortFloorSegmentsByTime();
    nextTick(() => validateAllSegments());
    return;
  }
  if (last.end_hour < 24) {
    // 新条起始时间 = 上一条的结束时间，结束时间 = 起始+1（不超过 24）
    const start = last.end_hour;
    const end = Math.min(24, start + 1);
    formData.floor_price_segments.push(createFloorSegment(start, end, 0.01));
  } else {
    // 上一条结束时间为 24，在第一个缺失时段添加 1 小时
    const firstGap = getFirstUncoveredHour();
    if (firstGap === null) return;
    formData.floor_price_segments.push(createFloorSegment(firstGap, firstGap + 1, 0.01));
  }
  sortFloorSegmentsByTime();
  nextTick(() => validateAllSegments());
};
const removeFloorSegment = (index: number) => {
  formData.floor_price_segments.splice(index, 1);
  nextTick(() => validateAllSegments());
};

function validateQpsSegments(): boolean {
  sortQpsSegmentsByTime();
  const errs: Record<number, string> = {};
  const list = formData.qps_segments;
  for (let i = 0; i < list.length; i++) {
    const seg = list[i];
    if (seg.end_hour <= seg.start_hour) {
      errs[i] = '结束时间须大于起始时间';
      continue;
    }
    let overlap = false;
    for (let j = 0; j < list.length; j++) {
      if (j === i) continue;
      const other = list[j];
      if (segmentsOverlap(seg.start_hour, seg.end_hour, other.start_hour, other.end_hour)) {
        overlap = true;
        break;
      }
    }
    errs[i] = overlap ? '时段不可重叠' : '';
  }
  qpsSegmentErrors.value = errs;
  return !Object.values(errs).some(Boolean);
}
const addQpsSegment = () => {
  if (isQpsSegmentsFullCoverage()) return;
  const list = formData.qps_segments;
  const last = list[list.length - 1];
  if (!last) {
    formData.qps_segments.push(createDefaultQpsSegment());
    sortQpsSegmentsByTime();
    nextTick(() => validateQpsSegments());
    return;
  }
  if (last.end_hour < 24) {
    const start = last.end_hour;
    const end = Math.min(24, start + 1);
    formData.qps_segments.push(createQpsSegment(start, end, 1));
  } else {
    const firstGap = getFirstUncoveredQpsHour();
    if (firstGap === null) return;
    formData.qps_segments.push(createQpsSegment(firstGap, firstGap + 1, 1));
  }
  sortQpsSegmentsByTime();
  nextTick(() => validateQpsSegments());
};
const removeQpsSegment = (index: number) => {
  formData.qps_segments.splice(index, 1);
  nextTick(() => validateQpsSegments());
};

function validateRequestVolumeSegments(): boolean {
  const errs: Record<number, string> = {};
  const list = formData.request_volume_segments;
  for (let i = 0; i < list.length; i++) {
    const seg = list[i];
    if (seg.end_hour <= seg.start_hour) {
      errs[i] = '结束时间须大于起始时间';
      continue;
    }
    let overlap = false;
    for (let j = 0; j < list.length; j++) {
      if (j === i) continue;
      const other = list[j];
      if (segmentsOverlap(seg.start_hour, seg.end_hour, other.start_hour, other.end_hour)) {
        overlap = true;
        break;
      }
    }
    errs[i] = overlap ? '时段不可重叠' : '';
  }
  requestVolumeSegmentErrors.value = errs;
  const sum = list.reduce((s, seg) => s + (seg.pct_volume || 0), 0);
  requestVolumeSegmentSumError.value = sum > 100 ? '分小时量级总量已超整体总量，请确认' : '';
  return !Object.values(errs).some(Boolean) && sum <= 100;
}
const addRequestVolumeSegment = () => {
  if (isRequestVolumeSegmentsFullCoverage()) return;
  const list = formData.request_volume_segments;
  const last = list[list.length - 1];
  if (!last) {
    formData.request_volume_segments.push(createDefaultRequestVolumeSegment());
    sortRequestVolumeSegmentsByTime();
    nextTick(() => validateRequestVolumeSegments());
    return;
  }
  if (last.end_hour < 24) {
    const start = last.end_hour;
    const end = Math.min(24, start + 1);
    formData.request_volume_segments.push(createRequestVolumeSegment(start, end, 1));
  } else {
    const firstGap = getFirstUncoveredRequestVolumeHour();
    if (firstGap === null) return;
    formData.request_volume_segments.push(createRequestVolumeSegment(firstGap, firstGap + 1, 1));
  }
  sortRequestVolumeSegmentsByTime();
  nextTick(() => validateRequestVolumeSegments());
};
const removeRequestVolumeSegment = (index: number) => {
  formData.request_volume_segments.splice(index, 1);
  nextTick(() => validateRequestVolumeSegments());
};

const pickerOptions = {
  steps: [1, 30, 0],
};

const rules: FormRules = {
  request_start_time: [
    { required: true, message: '请选择请求开始时间', trigger: 'change' },
  ],
  request_end_time: [
    {
      validator: (_rule, value, callback) => {
        if (!value) {
          callback();
          return;
        }
        if (originalRequestEndTime.value && value === originalRequestEndTime.value) {
          if (formData.request_start_time) {
            const startTime = new Date(formData.request_start_time);
            const endTime = new Date(value);
            if (endTime < startTime) {
              callback(new Error('请求结束时间不能小于请求开始时间'));
              return;
            }
          }
          callback();
          return;
        }
        const endTime = new Date(value);
        const now = new Date();
        if (endTime < now) {
          callback(new Error('请求结束时间不能小于当前时间'));
          return;
        }
        if (formData.request_start_time) {
          const startTime = new Date(formData.request_start_time);
          if (endTime < startTime) {
            callback(new Error('请求结束时间不能小于请求开始时间'));
            return;
          }
        }
        callback();
      },
      trigger: 'change',
    },
  ],
  rate_limit_type: [{ required: true, message: '请选择限流方式', trigger: 'change' }],
  qps_limit: [
    {
      validator: (_rule: unknown, _value: unknown, callback: (e?: Error) => void) => {
        if (formData.rate_limit_type !== 1) {
          callback();
          return;
        }
        const value = formData.qps_limit;
        if (!value || String(value).trim() === '') {
          callback(new Error('请输入QPS限额'));
          return;
        }
        const num = parseInt(String(value), 10);
        if (isNaN(num) || num <= 0) {
          callback(new Error('QPS限额必须是大于0的正整数'));
          return;
        }
        if (String(value).length > 6) {
          callback(new Error('QPS限额最多6个字符'));
          return;
        }
        callback();
      },
      trigger: 'blur',
    },
  ],
  request_volume_limit: [
    {
      validator: (_rule: unknown, _value: unknown, callback: (e?: Error) => void) => {
        if (formData.rate_limit_type !== 2) {
          callback();
          return;
        }
        const v = formData.request_volume_limit;
        if (v === undefined || v === null || v <= 0) {
          callback(new Error('请输入请求量级'));
          return;
        }
        callback();
      },
      trigger: 'blur',
    },
  ],
  exposure_limit: [
    {
      validator: (_rule: unknown, _value: unknown, callback: (e?: Error) => void) => {
        if (formData.rate_limit_type !== 3) {
          callback();
          return;
        }
        const v = formData.exposure_limit;
        if (v === undefined || v === null || v <= 0) {
          callback(new Error('请输入曝光量级'));
          return;
        }
        callback();
      },
      trigger: 'blur',
    },
  ],
  device_limit_value: [
    {
      validator: (_rule: unknown, _value: unknown, callback: (e?: Error) => void) => {
        const mode = formData.device_limit_mode;
        if (mode !== DEVICE_LIMIT_MODE_REQ && mode !== DEVICE_LIMIT_MODE_IMP) {
          callback();
          return;
        }
        const v = formData.device_limit_value;
        if (v === undefined || v === null || !Number.isInteger(v) || v < 1 || v > 1000000) {
          const label = mode === DEVICE_LIMIT_MODE_REQ ? '请求' : '曝光';
          callback(new Error(`请输入单设备${label}频控次数（1-1000000）`));
          return;
        }
        callback();
      },
      trigger: 'blur',
    },
  ],
};

const disabledStartDate = (time: Date) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return time.getTime() < now.getTime();
};
const disabledEndDate = (time: Date) => {
  const now = new Date();
  now.setHours(0, 0, 0, 0);
  return time.getTime() < now.getTime();
};

const handleStartTimeChange = () => {
  if (formData.request_start_time && formData.request_end_time) {
    const startTime = new Date(formData.request_start_time);
    const endTime = new Date(formData.request_end_time);
    if (endTime < startTime) {
      formData.request_end_time = undefined;
      nextTick(() => formRef.value?.validateField('request_end_time'));
    }
  }
  nextTick(() => {
    formRef.value?.validateField('request_start_time');
    formRef.value?.validateField('request_end_time');
  });
};

const handleExposureLimitInput = (value: number | null) => {
  if (value !== null && value.toString().length > 10) {
    const maxValue = parseInt(value.toString().substring(0, 10), 10);
    formData.exposure_limit = maxValue;
    ElMessage.warning('曝光量级最多支持10个字符');
  }
};

const handleQpsPeakInput = (value: number | null) => {
  if (value === null || value === undefined || value < 1) {
    formData.qps_peak_limit = 500;
  }
};

const handleQpsLimitInput = (value: string) => {
  formData.qps_limit = value.replace(/[^\d]/g, '');
  if (formData.qps_limit.length > 6) {
    formData.qps_limit = formData.qps_limit.substring(0, 6);
    ElMessage.warning('QPS限额最多支持6个字符');
  }
};

/**
 * 设备频控：二选一，再次点击已选项可取消。
 * 仅改 v-model 无效：el-radio 在 click 后会把值写回；空字符串 '' 也无法表示未选中。
 */
function toggleDeviceLimitMode(mode: string, e: MouseEvent) {
  if (formData.device_limit_mode === mode) {
    e.preventDefault();
    e.stopPropagation();
    formData.device_limit_mode = undefined;
    formData.device_limit_value = undefined;
    deviceLimitRadioKey.value += 1;
  } else {
    formData.device_limit_mode = mode;
    formData.device_limit_value = undefined;
  }
  nextTick(() => formRef.value?.clearValidate('device_limit_value'));
}

function onRateLimitTypeChange(rateLimitType: number) {
  if (rateLimitType === RATE_LIMIT_TYPE_QPS) {
    formData.qps_limit = undefined;
    formData.qps_time_segment_type = QPS_TIME_SEGMENT_NO_SPLIT;
    formData.qps_segments = [createDefaultQpsSegment()];
    formData.request_volume_limit = undefined;
    formData.freq_control_type = 0;
    formData.request_volume_segments = [createDefaultRequestVolumeSegment()];
    formData.exposure_limit = undefined;
    formData.qps_peak_limit = undefined;
    requestVolumeSegmentErrors.value = {};
    requestVolumeSegmentSumError.value = '';
    qpsSegmentErrors.value = {};
  } else if (rateLimitType === RATE_LIMIT_TYPE_REQUEST_VOLUME) {
    formData.qps_limit = undefined;
    formData.qps_time_segment_type = QPS_TIME_SEGMENT_NO_SPLIT;
    formData.qps_segments = [createDefaultQpsSegment()];
    formData.exposure_limit = undefined;
    formData.qps_peak_limit = undefined;
    formData.request_volume_limit = undefined;
    formData.freq_control_type = 0;
    formData.request_volume_segments = [createDefaultRequestVolumeSegment()];
    qpsSegmentErrors.value = {};
    requestVolumeSegmentErrors.value = {};
    requestVolumeSegmentSumError.value = '';
  } else {
    formData.qps_limit = undefined;
    formData.qps_time_segment_type = QPS_TIME_SEGMENT_NO_SPLIT;
    formData.qps_segments = [createDefaultQpsSegment()];
    formData.request_volume_limit = undefined;
    formData.freq_control_type = 0;
    formData.request_volume_segments = [createDefaultRequestVolumeSegment()];
    formData.exposure_limit = undefined;
    formData.qps_peak_limit = 500;
    qpsSegmentErrors.value = {};
    requestVolumeSegmentErrors.value = {};
    requestVolumeSegmentSumError.value = '';
  }
}

const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

const loadAdSlotDetail = async () => {
  if (!props.adslotId) return;
  try {
    const detail = await getDspAdslotById(props.adslotId);
    adSlotData.value = detail;
    originalRequestStartTime.value = detail.request_start_time;
    originalRequestEndTime.value = detail.request_end_time || undefined;

    const segments = detail.floor_price_segments;
    const priceType = (detail.floor_price_type as 'unified' | 'segmented') || 'unified';
    if (priceType === 'segmented' && Array.isArray(segments) && segments.length > 0) {
      formData.floor_price_type = 'segmented';
      formData.floor_price_segments = segments.map((s) => ({
        id: newSegmentId(),
        start_hour: s.start_hour,
        end_hour: s.end_hour,
        floor_price: Math.max(s.floor_price ?? 0.01, 0.01),
      }));
    } else {
      formData.floor_price_type = 'unified';
      formData.floor_price = detail.floor_price && detail.floor_price >= 0.01 ? detail.floor_price : 0.01;
      formData.floor_price_segments = [createDefaultSegment()];
    }

    const qpsSegs = detail.qps_segments;
    const rvSegs = detail.request_volume_segments;
    const rateLimitType = detail.rate_limit_type ?? 1;
    const qpsTimeSegType = detail.qps_time_segment_type ?? QPS_TIME_SEGMENT_NO_SPLIT;
    const freqControlType = detail.freq_control_type ?? 0;

    Object.assign(formData, {
      request_start_time: detail.request_start_time,
      request_end_time: detail.request_end_time || undefined,
      rate_limit_type: rateLimitType,
      qps_limit: detail.qps_limit ?? undefined,
      qps_time_segment_type: qpsTimeSegType,
      qps_segments: Array.isArray(qpsSegs) && qpsSegs.length > 0
        ? qpsSegs.map((s) => ({ id: newSegmentId(), ...s }))
        : [createDefaultQpsSegment()],
      request_volume_limit: detail.request_volume_limit ?? undefined,
      freq_control_type: freqControlType,
      request_volume_segments: Array.isArray(rvSegs) && rvSegs.length > 0
        ? rvSegs.map((s) => ({ id: newSegmentId(), ...s }))
        : [createDefaultRequestVolumeSegment()],
      exposure_limit: detail.exposure_limit ?? undefined,
      qps_peak_limit: detail.qps_peak_limit ?? 500,
      device_limit_mode: detail.device_limit_mode || undefined,
      device_limit_value: detail.device_limit_value ?? undefined,
    });
  } catch (error: unknown) {
    const msg = error && typeof error === 'object' && 'message' in error ? String((error as { message: unknown }).message) : '加载广告位详情失败';
    ElMessage.error(msg);
  }
};

const resetForm = async () => {
  if (props.adslotId) {
    await loadAdSlotDetail();
    nextTick(() => formRef.value?.clearValidate());
  } else {
    clearForm();
  }
};

const clearForm = () => {
  Object.assign(formData, {
    floor_price_type: 'unified',
    floor_price: undefined,
    floor_price_segments: [createDefaultSegment()],
    request_start_time: undefined,
    request_end_time: undefined,
    rate_limit_type: 1,
    qps_limit: undefined,
    qps_time_segment_type: QPS_TIME_SEGMENT_NO_SPLIT,
    qps_segments: [createDefaultQpsSegment()],
    request_volume_limit: undefined,
    freq_control_type: 0,
    request_volume_segments: [createDefaultRequestVolumeSegment()],
    exposure_limit: undefined,
    qps_peak_limit: 500,
    device_limit_mode: undefined,
    device_limit_value: undefined,
  });
  deviceLimitRadioKey.value += 1;
  segmentErrors.value = {};
  qpsSegmentErrors.value = {};
  requestVolumeSegmentErrors.value = {};
  requestVolumeSegmentSumError.value = '';
  adSlotData.value = null;
  originalRequestStartTime.value = undefined;
  originalRequestEndTime.value = undefined;
  formRef.value?.resetFields();
};

const handleClose = () => {
  clearForm();
  visible.value = false;
};

const handleSubmit = async () => {
  if (!formRef.value || !props.adslotId) return;

  await formRef.value.validate(async (valid) => {
    if (!valid) return;
    if (formData.floor_price_type === 'segmented' && !validateAllSegments()) {
      ElMessage.warning('请修正分时段底价的时段设置（结束时间须大于起始时间，且时段不可重叠）');
      return;
    }
    if (formData.rate_limit_type === 1 && formData.qps_time_segment_type === QPS_TIME_SEGMENT_SPLIT && !validateQpsSegments()) {
      ElMessage.warning('请修正QPS限流时段设置（结束时间须大于起始时间，且时段不可重叠）');
      return;
    }
    if (formData.rate_limit_type === 2 && formData.freq_control_type === FREQ_CONTROL_SEGMENT && !validateRequestVolumeSegments()) {
      if (requestVolumeSegmentSumError.value) {
        ElMessage.warning(requestVolumeSegmentSumError.value);
      } else {
        ElMessage.warning('请修正请求量级时段设置（结束时间须大于起始时间，时段不可重叠，且占比总和不可超过100%）');
      }
      return;
    }

    submitting.value = true;
    try {
      const submitData: Record<string, unknown> = {
        floor_price_type: formData.floor_price_type,
        request_start_time: formData.request_start_time,
        request_end_time: formData.request_end_time !== undefined ? (formData.request_end_time || '') : undefined,
        rate_limit_type: formData.rate_limit_type,
      };

      if (formData.floor_price_type === 'unified') {
        submitData.floor_price = formData.floor_price !== undefined && formData.floor_price !== null ? formData.floor_price : 0.01;
        submitData.floor_price_segments = [];
      } else {
        submitData.floor_price = null;
        submitData.floor_price_segments = formData.floor_price_segments.map((s) => ({
          start_hour: s.start_hour,
          end_hour: s.end_hour,
          floor_price: s.floor_price,
        }));
      }

      if (formData.rate_limit_type === 1) {
        submitData.qps_limit = formData.qps_limit ?? '';
        submitData.qps_time_segment_type = formData.qps_time_segment_type;
        submitData.qps_segments = formData.qps_time_segment_type === QPS_TIME_SEGMENT_SPLIT
          ? formData.qps_segments.map((s) => ({ start_hour: s.start_hour, end_hour: s.end_hour, pct_qps: s.pct_qps }))
          : [];
        submitData.request_volume_limit = null;
        submitData.freq_control_type = null;
        submitData.request_volume_segments = null;
        submitData.exposure_limit = null;
        submitData.qps_peak_limit = null;
      } else if (formData.rate_limit_type === 2) {
        submitData.qps_limit = null;
        submitData.qps_time_segment_type = null;
        submitData.qps_segments = null;
        submitData.request_volume_limit = formData.request_volume_limit ?? 0;
        submitData.freq_control_type = formData.freq_control_type;
        submitData.request_volume_segments = formData.freq_control_type === FREQ_CONTROL_SEGMENT
          ? formData.request_volume_segments.map((s) => ({ start_hour: s.start_hour, end_hour: s.end_hour, pct_volume: s.pct_volume }))
          : [];
        submitData.exposure_limit = null;
        submitData.qps_peak_limit = null;
      } else {
        submitData.qps_limit = null;
        submitData.qps_time_segment_type = null;
        submitData.qps_segments = null;
        submitData.request_volume_limit = null;
        submitData.freq_control_type = null;
        submitData.request_volume_segments = null;
        submitData.exposure_limit = formData.exposure_limit ?? 0;
        submitData.qps_peak_limit = formData.qps_peak_limit ?? 500;
      }

      if (formData.device_limit_mode === DEVICE_LIMIT_MODE_REQ || formData.device_limit_mode === DEVICE_LIMIT_MODE_IMP) {
        submitData.device_limit_mode = formData.device_limit_mode;
        submitData.device_limit_value = formData.device_limit_value ?? 0;
      } else {
        submitData.device_limit_mode = null;
        submitData.device_limit_value = null;
      }

      await updateDspAdslotConfig(Number(props.adslotId), {
        ...(submitData as Parameters<typeof updateDspAdslotConfig>[1]),
        ...getOperatorPayload(),
      });

      ElMessage.success('更新广告配置成功');
      emit('success');
      handleClose();
    } catch (error: unknown) {
      const msg = error && typeof error === 'object' && 'message' in error ? String((error as { message: unknown }).message) : '更新广告配置失败';
      ElMessage.error(msg);
    } finally {
      submitting.value = false;
    }
  });
};

watch([visible, () => props.adslotId], ([newVisible]) => {
  if (newVisible) {
    nextTick(() => resetForm());
  } else {
    clearForm();
  }
}, { deep: true });
</script>

<style scoped>
.ad-config-form {
  padding: 20px;
}

.request-time-container {
  display: flex;
  align-items: center;
  width: 100%;
  gap: 12px;
}

.time-picker {
  flex: 1;
}

.time-separator {
  color: #606266;
  font-size: 14px;
  white-space: nowrap;
}

.form-tip {
  margin-top: 4px;
  font-size: 12px;
  color: #909399;
  line-height: 14px;
}

.error-text {
  margin-top: 4px;
  font-size: 12px;
  color: #f56c6c;
  line-height: 14px;
}

.floor-segment-row :deep(.el-form-item__content) {
  display: block;
}

.segment-row {
  display: flex;
  align-items: center;
  flex-wrap: wrap;
  gap: 4px;
}

:deep(.el-form-item) {
  margin-bottom: 28px;
}

:deep(.el-form-item__error) {
  line-height: 1.2;
  min-height: auto !important;
  white-space: normal;
  word-wrap: break-word;
  word-break: break-all;
  font-size: 12px;
  padding-top: 0px;
}
</style>
