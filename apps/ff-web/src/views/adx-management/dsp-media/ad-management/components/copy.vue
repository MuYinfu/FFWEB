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
                :min="0"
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
                  :min="0"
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
                  <el-button type="primary" circle size="small" :style="{ marginLeft: formData.qps_segments.length > 1 ? '4px' : '8px' }" @click="addQpsSegment">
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
                  <el-button type="primary" circle size="small" :style="{ marginLeft: formData.request_volume_segments.length > 1 ? '4px' : '8px' }" @click="addRequestVolumeSegment">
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
    RATE_LIMIT_TYPE_EXPOSURE,
    QPS_TIME_SEGMENT_NO_SPLIT,
    QPS_TIME_SEGMENT_SPLIT,
    FREQ_CONTROL_SEGMENT,
    type QpsSegmentItem,
    type RequestVolumeSegmentItem,
  } from '@/api/dsp-adslot';
  
  // 分时段底价单项：起始小时 0-23，结束小时 1-24（不含），底价元/CPM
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
    return { id: newSegmentId(), start_hour: 0, end_hour: 1, floor_price: 0 };
  }
  
  // QPS 分时段（带 id 用于 v-for key）
  interface QpsSegmentWithId extends QpsSegmentItem {
    id: number;
  }
  function createDefaultQpsSegment(): QpsSegmentWithId {
    return { id: newSegmentId(), start_hour: 0, end_hour: 1, pct_qps: 50 };
  }
  
  // 请求量级分时段（带 id）
  interface RequestVolumeSegmentWithId extends RequestVolumeSegmentItem {
    id: number;
  }
  function createDefaultRequestVolumeSegment(): RequestVolumeSegmentWithId {
    return { id: newSegmentId(), start_hour: 0, end_hour: 1, pct_volume: 100 };
  }
  
  // Props
  interface Props {
    modelValue: boolean;
    adslotId: number | null;
  }
  
  const props = withDefaults(defineProps<Props>(), {
    adslotId: null,
  });
  
  // Emits
  const emit = defineEmits<{
    'update:modelValue': [value: boolean];
    success: [];
  }>();
  
  // 表单引用
  const formRef = ref<FormInstance>();
  
  // 提交状态
  const submitting = ref(false);
  
  // 广告位详情数据
  const adSlotData = ref<DspAdslotDetail | null>(null);
  
  // 保存原始时间值（用于编辑时判断是否变化）
  const originalRequestStartTime = ref<string | undefined>(undefined);
  const originalRequestEndTime = ref<string | undefined>(undefined);
  
  // 表单数据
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
    qps_peak_limit?: number; // 曝光量级时 QPS 峰值，默认 500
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
  });
  
  // 分时段校验错误（按行）
  const segmentErrors = ref<Record<number, string>>({});
  const qpsSegmentErrors = ref<Record<number, string>>({});
  const requestVolumeSegmentErrors = ref<Record<number, string>>({});
  const requestVolumeSegmentSumError = ref('');
  
  // 检查两时段是否重叠：[a,b) 与 [c,d) 重叠等价于 a<d 且 c<b
  function segmentsOverlap(a: number, b: number, c: number, d: number): boolean {
    return a < d && c < b;
  }
  
  // 校验全部分时段（结束>起始，时段互不重叠）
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
    formData.floor_price_segments.push(createDefaultSegment());
    nextTick(() => validateAllSegments());
  };
  
  const removeFloorSegment = (index: number) => {
    formData.floor_price_segments.splice(index, 1);
    nextTick(() => validateAllSegments());
  };
  
  // QPS 时段校验（不重叠、结束>起始）
  function validateQpsSegments(): boolean {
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
    formData.qps_segments.push(createDefaultQpsSegment());
    nextTick(() => validateQpsSegments());
  };
  const removeQpsSegment = (index: number) => {
    formData.qps_segments.splice(index, 1);
    nextTick(() => validateQpsSegments());
  };
  
  // 请求量级时段校验（不重叠、结束>起始、总和不可超过100%）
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
    // sum 不可大于 100，可以 <= 100
    return !Object.values(errs).some(Boolean) && sum <= 100;
  }
  const addRequestVolumeSegment = () => {
    formData.request_volume_segments.push(createDefaultRequestVolumeSegment());
    nextTick(() => validateRequestVolumeSegments());
  };
  const removeRequestVolumeSegment = (index: number) => {
    formData.request_volume_segments.splice(index, 1);
    nextTick(() => validateRequestVolumeSegments());
  };
  
  const pickerOptions = {
    // 设置时间选择器的步长：小时步长1，分钟步长30，秒步长0（半小时粒度）
    steps: [1, 30, 0]
  }
  
  // 表单验证规则
  const rules: FormRules = {
    request_start_time: [
      { required: true, message: '请选择请求开始时间', trigger: 'change' },
      {
        validator: (_rule, value, callback) => {
          if (!value) {
            callback();
            return;
          }
          // 如果是编辑状态且时间值没有变化，不做拦截校验
          if (originalRequestStartTime.value && value === originalRequestStartTime.value) {
            callback();
            return;
          }
          const startTime = new Date(value);
          const now = new Date();
          if (startTime < now) {
            callback(new Error('请求开始时间不能小于当前时间'));
            return;
          }
          callback();
        },
        trigger: 'change',
      },
    ],
    request_end_time: [
      {
        validator: (_rule, value, callback) => {
          // 结束时间为可选，如果未填写则直接通过
          if (!value) {
            callback();
            return;
          }
          // 如果是编辑状态且时间值没有变化，不做拦截校验
          if (originalRequestEndTime.value && value === originalRequestEndTime.value) {
            // 仍然需要检查结束时间是否小于开始时间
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
  };
  
  // 禁用开始时间的日期（不能选择当前时间之前的日期）
  const disabledStartDate = (time: Date) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return time.getTime() < now.getTime();
  };
  
  // 禁用结束时间的日期（不能选择当前时间之前的日期）
  const disabledEndDate = (time: Date) => {
    const now = new Date();
    now.setHours(0, 0, 0, 0);
    return time.getTime() < now.getTime();
  };
  
  
  // 开始时间变化时的处理
  const handleStartTimeChange = () => {
    // 如果结束时间小于开始时间，清空结束时间
    if (formData.request_start_time && formData.request_end_time) {
      const startTime = new Date(formData.request_start_time);
      const endTime = new Date(formData.request_end_time);
      if (endTime < startTime) {
        formData.request_end_time = undefined;
        // 触发表单验证
        nextTick(() => {
          formRef.value?.validateField('request_end_time');
        });
      }
    }
    // 触发表单验证
    nextTick(() => {
      formRef.value?.validateField('request_start_time');
      formRef.value?.validateField('request_end_time');
    });
  };
  
  // 曝光量级输入处理（限制最大值为10位数字）
  const handleExposureLimitInput = (value: number | null) => {
    if (value !== null && value.toString().length > 10) {
      // 如果超过10位，截取前10位
      const maxValue = parseInt(value.toString().substring(0, 10));
      formData.exposure_limit = maxValue;
      ElMessage.warning('曝光量级最多支持10个字符');
    }
  };
  
  // QPS峰值输入处理（曝光量级时使用，空或小于1则视为默认500）
  const handleQpsPeakInput = (value: number | null) => {
    if (value === null || value === undefined || value < 1) {
      formData.qps_peak_limit = 500;
    }
  };
  
  // QPS限额输入处理（只允许数字）
  const handleQpsLimitInput = (value: string) => {
    // 只允许数字
    formData.qps_limit = value.replace(/[^\d]/g, '');
    if (formData.qps_limit.length > 6) {
      formData.qps_limit = formData.qps_limit.substring(0, 6);
      ElMessage.warning('QPS限额最多支持6个字符');
    }
  };
  
  // 用户切换限流方式时清空非当前类型的字段，并重置当前类型的默认结构
  function onRateLimitTypeChange(rateLimitType: number) {
    clearRateLimitFieldsByType(rateLimitType);
  }
  function clearRateLimitFieldsByType(rateLimitType: number) {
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
  
  // 显示/隐藏
  const visible = computed({
    get: () => props.modelValue,
    set: (val) => emit('update:modelValue', val),
  });
  
  // 加载广告位详情
  const loadAdSlotDetail = async () => {
    if (!props.adslotId) return;
    try {
      const detail = await getDspAdslotById(props.adslotId);
      adSlotData.value = detail;
      // 保存原始时间值
      originalRequestStartTime.value = detail.request_start_time;
      originalRequestEndTime.value = detail.request_end_time || undefined;
      // 更新表单数据；若后端返回分时段数据则回填，否则按统一底价回填
      const detailAny = detail as unknown as Record<string, unknown>;
      const segments = detailAny.floor_price_segments as Array<{ start_hour: number; end_hour: number; floor_price: number }> | undefined;
      const priceType = detailAny.floor_price_type as 'unified' | 'segmented' | undefined;
      if (priceType === 'segmented' && Array.isArray(segments) && segments.length > 0) {
        formData.floor_price_type = 'segmented';
        formData.floor_price_segments = segments.map((s) => ({
          id: newSegmentId(),
          start_hour: s.start_hour,
          end_hour: s.end_hour,
          floor_price: s.floor_price,
        }));
      } else {
        formData.floor_price_type = 'unified';
        formData.floor_price = detail.floor_price;
        formData.floor_price_segments = [createDefaultSegment()];
      }
      const qpsSegs = (detail as unknown as Record<string, unknown>).qps_segments as Array<{ start_hour: number; end_hour: number; pct_qps: number }> | undefined;
      const rvSegs = (detail as unknown as Record<string, unknown>).request_volume_segments as Array<{ start_hour: number; end_hour: number; pct_volume: number }> | undefined;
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
      });
    } catch (error: any) {
      console.error('加载广告位详情失败:', error);
      ElMessage.error(error?.message || '加载广告位详情失败');
    }
  };
  
  // 重置表单
  const resetForm = async () => {
    if (props.adslotId) {
      await loadAdSlotDetail();
      nextTick(() => {
        formRef.value?.clearValidate();
      });
    } else {
      clearForm();
    }
  };
  
  // 清空表单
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
    });
    segmentErrors.value = {};
    qpsSegmentErrors.value = {};
    requestVolumeSegmentErrors.value = {};
    requestVolumeSegmentSumError.value = '';
    adSlotData.value = null;
    originalRequestStartTime.value = undefined;
    originalRequestEndTime.value = undefined;
    formRef.value?.resetFields();
  };
  
  // 关闭抽屉
  const handleClose = () => {
    clearForm();
    visible.value = false;
  };
  
  // 提交表单
  const handleSubmit = async () => {
    if (!formRef.value || !props.adslotId) return;
  
    await formRef.value.validate(async (valid) => {
      if (!valid) {
        return;
      }
  
      if (formData.floor_price_type === 'segmented') {
        if (!validateAllSegments()) {
          ElMessage.warning('请修正分时段底价的时段设置（结束时间须大于起始时间，且时段不可重叠）');
          return;
        }
      }
  
      if (formData.rate_limit_type === 1 && formData.qps_time_segment_type === QPS_TIME_SEGMENT_SPLIT) {
        if (!validateQpsSegments()) {
          ElMessage.warning('请修正QPS限流时段设置（结束时间须大于起始时间，且时段不可重叠）');
          return;
        }
      }
  
      if (formData.rate_limit_type === 2 && formData.freq_control_type === FREQ_CONTROL_SEGMENT) {
        if (!validateRequestVolumeSegments()) {
          if (requestVolumeSegmentSumError.value) {
            ElMessage.warning(requestVolumeSegmentSumError.value);
          } else {
            ElMessage.warning('请修正请求量级时段设置（结束时间须大于起始时间，时段不可重叠，且占比总和不可超过100%）');
          }
          return;
        }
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
          submitData.floor_price = formData.floor_price !== undefined && formData.floor_price !== null ? formData.floor_price : 0;
          submitData.floor_price_segments = [];
        } else {
          submitData.floor_price = null;
          submitData.floor_price_segments = formData.floor_price_segments.map((s) => ({
            start_hour: s.start_hour,
            end_hour: s.end_hour,
            floor_price: s.floor_price,
          }));
        }
  
        // 始终提交所有限流相关字段：当前类型传值，未选中的类型传空，便于后端统一更新并清空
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
  
        await updateDspAdslotConfig(Number(props.adslotId), submitData as Parameters<typeof updateDspAdslotConfig>[1]);
  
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
  
  // 监听抽屉打开和adslotId变化，重置表单
  watch([visible, () => props.adslotId], ([newVisible]) => {
    if (newVisible) {
      nextTick(() => {
        resetForm();
      });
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
  
  /* 修复多行错误信息显示问题 */
  :deep(.el-form-item) {
    margin-bottom: 28px; /* 默认间距，当有错误信息时会自动撑开 */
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
  
  