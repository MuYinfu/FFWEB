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
        <el-form-item label="底价设置" prop="floor_price">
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

        <!-- 曝光量级 -->
        <el-form-item label="曝光量级" prop="exposure_limit" required>
          <div style="display: flex; align-items: center; width: 100%">
            <el-input-number
              v-model="formData.exposure_limit"
              :min="1"
              :precision="0"
              placeholder="请输入每日广告曝光上限"
              :controls-position="'right'"
              :max="9999999999"
              style="flex: 1"
              @input="handleExposureLimitInput"
            />
            <span style="margin-left: 8px; white-space: nowrap">CPM</span>
          </div>
          <div class="form-tip">
            请求DSP广告时，按照配置的曝光量级进行请求，当超过配置曝光量级时，则不再请求
          </div>
        </el-form-item>

        <!-- QPS限额 -->
        <el-form-item label="QPS限额" prop="qps_limit" required>
          <el-input
            v-model="formData.qps_limit"
            placeholder="请输入QPS限额"
            :maxlength="6"
            @input="handleQpsLimitInput"
            @blur="handleQpsLimitBlur"
          />
          <div v-if="qpsLimitError" class="error-text">
            {{ qpsLimitError }}
          </div>
          <div v-if="remainingQps !== null && !qpsLimitError" class="remaining-qps-text">
            剩余QPS：{{ remainingQps }}
          </div>
          <div class="form-tip">
            QPS限额不可为0，同一DSP下所有广告位配置的QPS限额累加值不能超过DSP总QPS限额
          </div>
        </el-form-item>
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
import {
  updateDspAdslotConfig,
  getDspAdslotById,
  checkQpsLimit,
  type DspAdslotDetail,
} from '@/api/dsp-adslot';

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

// QPS限额错误提示
const qpsLimitError = ref('');

// 剩余QPS数量
const remainingQps = ref<number | null>(null);

// 广告位详情数据
const adSlotData = ref<DspAdslotDetail | null>(null);

// 保存原始时间值（用于编辑时判断是否变化）
const originalRequestStartTime = ref<string | undefined>(undefined);
const originalRequestEndTime = ref<string | undefined>(undefined);

// 表单数据
const formData = reactive<{
  floor_price?: number;
  request_start_time?: string;
  request_end_time?: string;
  exposure_limit?: number;
  qps_limit?: string;
}>({
  floor_price: undefined,
  request_start_time: undefined,
  request_end_time: undefined,
  exposure_limit: undefined,
  qps_limit: undefined,
});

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
  exposure_limit: [
    { required: true, message: '请输入每日广告曝光上限', trigger: 'blur' },
    { type: 'number', min: 1, message: '曝光量级必须大于0', trigger: 'blur' },
  ],
  qps_limit: [
    { required: true, message: '请输入QPS限额', trigger: 'blur' },
    {
      validator: (_rule, value, callback) => {
        if (!value || value.trim() === '') {
          callback(new Error('请输入QPS限额'));
          return;
        }
        const num = parseInt(value, 10);
        if (isNaN(num) || num <= 0) {
          callback(new Error('QPS限额必须是大于0的正整数'));
          return;
        }
        if (value.length > 6) {
          callback(new Error('QPS限额最多6个字符'));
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

// QPS限额输入处理（只允许数字）
const handleQpsLimitInput = (value: string) => {
  // 只允许数字
  formData.qps_limit = value.replace(/[^\d]/g, '');
  if (formData.qps_limit.length > 6) {
    formData.qps_limit = formData.qps_limit.substring(0, 6);
    ElMessage.warning('QPS限额最多支持6个字符');
  }
  // 清除错误提示，等待失焦时重新验证
  qpsLimitError.value = '';
};

// QPS限额失焦处理
const handleQpsLimitBlur = async () => {
  if (!formData.qps_limit || !props.adslotId || !adSlotData.value) {
    qpsLimitError.value = '';
    remainingQps.value = null;
    return;
  }

  const qpsLimitInt = parseInt(formData.qps_limit, 10);
  if (isNaN(qpsLimitInt) || qpsLimitInt <= 0) {
    qpsLimitError.value = '';
    remainingQps.value = null;
    return;
  }

  try {
    const result = await checkQpsLimit({
      cid: adSlotData.value.cid,
      qps_limit: qpsLimitInt,
      exclude_adslot_id: props.adslotId,
    });

    if (!result.valid) {
      qpsLimitError.value = result.message || '该DSP所有广告位的累加QPS已超总额，请调整后提交';
      remainingQps.value = result.remaining_qps ?? null;
    } else {
      qpsLimitError.value = '';
      remainingQps.value = result.remaining_qps ?? null;
    }
  } catch (error: any) {
    // 如果API调用失败，清空显示
    qpsLimitError.value = '';
    remainingQps.value = null;
  }
};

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
    // 更新表单数据
    Object.assign(formData, {
      floor_price: detail.floor_price,
      request_start_time: detail.request_start_time,
      request_end_time: detail.request_end_time || undefined,
      exposure_limit: detail.exposure_limit,
      qps_limit: detail.qps_limit || undefined,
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
      qpsLimitError.value = '';
      remainingQps.value = null;
    });
  } else {
    clearForm();
  }
};

// 清空表单
const clearForm = () => {
  Object.assign(formData, {
    floor_price: undefined,
    request_start_time: undefined,
    request_end_time: undefined,
    exposure_limit: undefined,
    qps_limit: undefined,
  });
  adSlotData.value = null;
  originalRequestStartTime.value = undefined;
  originalRequestEndTime.value = undefined;
  qpsLimitError.value = '';
  remainingQps.value = null;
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

    // 如果有QPS限额错误，不允许提交
    if (qpsLimitError.value) {
      // ElMessage.error(qpsLimitError.value);
      return;
    }

    submitting.value = true;

    try {
      const submitData: any = {
        floor_price: formData.floor_price !== undefined && formData.floor_price !== null ? formData.floor_price : 0,
        request_start_time: formData.request_start_time,
        request_end_time: formData.request_end_time !== undefined ? (formData.request_end_time || '') : undefined,
        exposure_limit: formData.exposure_limit,
        qps_limit: formData.qps_limit,
      };

      // 修复 lint 报错：props.adslotId 可能为 null，updateDspAdslotConfig 要求 number 类型
      await updateDspAdslotConfig(Number(props.adslotId), submitData);

      ElMessage.success('更新广告配置成功');
      emit('success');
      handleClose();
    } catch (error: any) {
      // 检查是否是QPS限额超限错误
      if (error?.message?.includes('累加QPS已超总额')) {
        qpsLimitError.value = '该DSP所有广告位的累加QPS已超总额，请调整后提交';
      }
      ElMessage.error(error?.message || '更新广告配置失败');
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

.remaining-qps-text {
  margin-top: 4px;
  font-size: 12px;
  color: #67c23a;
  line-height: 14px;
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

