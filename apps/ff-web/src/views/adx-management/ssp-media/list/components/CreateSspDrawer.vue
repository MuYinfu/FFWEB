<template>
  <el-drawer
    v-model="visible"
    :title="isEditMode ? 'SSP管理' : '新建SSP'"
    :size="600"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item label="SSP名称" prop="ssp_name">
        <el-input
          v-model="formData.ssp_name"
          placeholder="请输入SSP名称"
          :maxlength="10"
          show-word-limit
          clearable
          @blur="handleSspNameBlur"
        />
      </el-form-item>

      <el-form-item label="公司名称" prop="company_name">
        <el-input
          v-model="formData.company_name"
          placeholder="请输入SSP公司名称"
          :maxlength="30"
          show-word-limit
          clearable
          @blur="handleCompanyNameBlur"
        />
      </el-form-item>

      <el-form-item label="超时阈值" prop="timeout_threshold">
        <el-input
          v-model="formData.timeout_threshold"
          placeholder="请输入SSP的超时阈值"
          :maxlength="4"
          clearable
          @input="handleTimeoutInput"
        >
          <template #append>ms</template>
        </el-input>
      </el-form-item>

      <el-form-item label="计费规则" prop="billing_rule">
        <el-select
          v-model="formData.billing_rule"
          placeholder="请选择SSP的计费规则"
          style="width: 100%"
        >
          <el-option label="最高价计费" :value="1" />
          <el-option label="次高价计费" :value="2" disabled />
        </el-select>
      </el-form-item>

      <el-form-item label="扣费比例" prop="deduction_ratio" required>
        <el-input
          v-model="formData.deduction_ratio"
          placeholder="请输入扣费比例"
          :maxlength="4"
          clearable
          @input="handleDeductionInput"
        >
          <template #append>%</template>
        </el-input>
      </el-form-item>

      <el-form-item label="扣费时间" prop="deduction_time" required>
        <el-date-picker
          v-model="formData.deduction_time"
          type="datetime"
          placeholder="请选择扣费时间"
          format="YYYY-MM-DD HH:mm"
          value-format="YYYY-MM-DD HH:mm:ss"
          :disabled-date="disabledDate"
          :disabled-time="disabledTime"
          style="width: 100%"
        />
      </el-form-item>
    </el-form>

    <template #footer>
      <div style="display: flex; justify-content: flex-end; gap: 12px">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          :loading="submitting"
          @click="handleSubmit"
        >
          确定
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed, nextTick } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import {
  createSsp,
  updateSsp,
  checkSspNameExists,
  checkCompanyNameExists,
  type SspListItem,
} from '@/api/ssp';
import { DEDUCTION_RATIO_MAX, DEDUCTION_RATIO_MIN } from '@/config/deductionRatioBounds';
import { authManager } from '@/utils/auth';

// Props
interface Props {
  modelValue: boolean;
  type?: 'create' | 'edit'; // 抽屉类型：create-创建，edit-编辑
  editData?: SspListItem | null; // 编辑模式时传入的数据（type为edit时必须传入）
}

const props = withDefaults(defineProps<Props>(), {
  type: 'create',
  editData: null,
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

// 是否为编辑模式
const isEditMode = computed(() => props.type === 'edit');

// 表单数据（使用扩展类型以支持字符串输入）
interface FormDataType {
  ssp_name: string;
  company_name: string;
  timeout_threshold?: string | number;
  billing_rule: number;
  deduction_ratio?: string | number;
  deduction_time: string;
}

const formData = reactive<FormDataType>({
  ssp_name: '',
  company_name: '',
  timeout_threshold: undefined,
  billing_rule: 1, // 默认最高价计费
  deduction_ratio: undefined,
  deduction_time: '',
});

interface EditSnapshot {
  ssp_name: string;
  company_name: string;
  timeout_threshold: number | null;
  billing_rule: number;
  deduction_ratio: number | null;
  deduction_time: string;
}

const initialEditSnapshot = ref<EditSnapshot | null>(null);

const normalizeTimeout = (value: string | number | undefined): number | null => {
  if (value === '' || value === undefined || value === null) return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const normalizeDeductionRatio = (value: string | number | undefined): number | null => {
  if (value === '' || value === undefined || value === null || value === '-') return null;
  const num = Number(value);
  return Number.isNaN(num) ? null : num;
};

const isDeductionChangedInEdit = computed(() => {
  if (!isEditMode.value || !initialEditSnapshot.value) return true;
  return (
    normalizeDeductionRatio(formData.deduction_ratio) !== initialEditSnapshot.value.deduction_ratio
    || (formData.deduction_time || '') !== initialEditSnapshot.value.deduction_time
  );
});

// 自定义验证器：正整数
const validatePositiveInteger = (_rule: any, value: any, callback: any) => {
  if (value === '' || value === undefined || value === null) {
    callback(); // 非必填项允许为空
    return;
  }
  const numValue = Number(value);
  if (isNaN(numValue) || numValue <= 0 || !Number.isInteger(numValue)) {
    callback(new Error('请输入正整数'));
  } else {
    callback();
  }
};

// 自定义验证器：扣费比例（配置区间内整数）
const validateDeductionRatio = (_rule: any, value: any, callback: any) => {
  if (value === '' || value === undefined || value === null) {
    callback(new Error('请输入扣费比例'));
    return;
  }
  const numValue = Number(value);
  if (
    isNaN(numValue)
    || numValue < DEDUCTION_RATIO_MIN
    || numValue > DEDUCTION_RATIO_MAX
    || !Number.isInteger(numValue)
  ) {
    callback(new Error(`请输入${DEDUCTION_RATIO_MIN}到${DEDUCTION_RATIO_MAX}之间的整数`));
  } else {
    callback();
  }
};

const validateDeductionTime = (_rule: any, value: string, callback: any) => {
  if (isEditMode.value && !isDeductionChangedInEdit.value) {
    callback();
    return;
  }
  if (value === '' || value === undefined || value === null) {
    callback(new Error('请选择扣费时间'));
    return;
  }
  const selectedTime = new Date(String(value).replace(' ', 'T'));
  if (Number.isNaN(selectedTime.getTime())) {
    callback(new Error('扣费时间格式错误'));
    return;
  }
  // 相对「当前时刻」：不得早于提交/校验瞬间（含编辑保存）
  if (selectedTime.getTime() < Date.now()) {
    callback(new Error('扣费时间不能早于当前时间'));
    return;
  }
  callback();
};

// 禁用日期（不能选择今天之前的日期）
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000;
};

// 禁用时间（最小粒度半小时，与广告位扣费时间一致）
const disabledTime = (date: Date) => {
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    const currentMinute = now.getMinutes();
    const currentHour = now.getHours();
    const disabledHours: number[] = [];
    const disabledMinutes: number[] = [];
    for (let i = 0; i < currentHour; i++) {
      disabledHours.push(i);
    }
    if (date.getHours() === currentHour) {
      const halfHour = Math.floor(currentMinute / 30) * 30;
      for (let i = 0; i < halfHour; i += 30) {
        disabledMinutes.push(i);
      }
    }
    return {
      disabledHours: () => disabledHours,
      disabledMinutes: () => disabledMinutes,
      disabledSeconds: () => [],
    };
  }
  return {
    disabledHours: () => [],
    disabledMinutes: () => [],
    disabledSeconds: () => [],
  };
};

// 缓存最近一次验证结果，避免重复请求
let lastSspNameCheck: { name: string; excludeId?: number; result: boolean } | null = null;
let lastCompanyNameCheck: { name: string; excludeId?: number; result: boolean } | null = null;

// 校验SSP名称是否已存在
const validateSspName = async (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback();
    return;
  }
  if (
    isEditMode.value
    && initialEditSnapshot.value
    && value === initialEditSnapshot.value.ssp_name
  ) {
    callback();
    return;
  }
  try {
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    
    // 检查缓存，避免重复请求
    if (lastSspNameCheck && lastSspNameCheck.name === value && lastSspNameCheck.excludeId === excludeId) {
      if (lastSspNameCheck.result) {
        callback(new Error('该SSP名称已存在，请确认'));
      } else {
        callback();
      }
      return;
    }
    
    const response = await checkSspNameExists(value, excludeId);
    // 更新缓存
    lastSspNameCheck = { name: value, excludeId, result: response.exists };
    
    if (response.exists) {
      callback(new Error('该SSP名称已存在，请确认'));
    } else {
      callback();
    }
  } catch (error: any) {
    // 如果接口调用失败，不阻止提交，只记录错误
    console.error('检查SSP名称失败:', error);
    callback();
  }
};

// 处理SSP名称输入框失去焦点
const handleSspNameBlur = async () => {
  if (!formData.ssp_name) {
    return;
  }
  
  try {
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;

    if (lastSspNameCheck && lastSspNameCheck.name === formData.ssp_name && lastSspNameCheck.excludeId === excludeId) {
      if (lastSspNameCheck.result) {
        formRef.value?.validateField('ssp_name');
      }
      return;
    }
    
    const response = await checkSspNameExists(formData.ssp_name, excludeId);
    // 更新缓存
    lastSspNameCheck = { name: formData.ssp_name, excludeId, result: response.exists };
    
    if (response.exists) {
      // ElMessage.warning('该SSP名称已存在，请确认');
      // 同时触发表单验证，显示错误信息
      formRef.value?.validateField('ssp_name');
    }
  } catch (error: any) {
    // 如果接口调用失败，只记录错误，不显示提示
    console.error('检查SSP名称失败:', error);
  }
};

// 校验公司名称是否已存在
const validateCompanyName = async (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback();
    return;
  }
  if (
    isEditMode.value
    && initialEditSnapshot.value
    && value === initialEditSnapshot.value.company_name
  ) {
    callback();
    return;
  }
  try {
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    
    // 检查缓存，避免重复请求
    if (lastCompanyNameCheck && lastCompanyNameCheck.name === value && lastCompanyNameCheck.excludeId === excludeId) {
      if (lastCompanyNameCheck.result) {
        callback(new Error('该SSP公司已存在，请确认'));
      } else {
        callback();
      }
      return;
    }
    
    const response = await checkCompanyNameExists(value, excludeId);
    // 更新缓存
    lastCompanyNameCheck = { name: value, excludeId, result: response.exists };
    
    if (response.exists) {
      callback(new Error('该SSP公司已存在，请确认'));
    } else {
      callback();
    }
  } catch (error: any) {
    // 如果接口调用失败，不阻止提交，只记录错误
    console.error('检查公司名称失败:', error);
    callback();
  }
};

// 处理公司名称输入框失去焦点
const handleCompanyNameBlur = async () => {
  if (!formData.company_name) {
    return;
  }
  
  try {
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    
    // 检查缓存，避免重复请求
    if (lastCompanyNameCheck && lastCompanyNameCheck.name === formData.company_name && lastCompanyNameCheck.excludeId === excludeId) {
      if (lastCompanyNameCheck.result) {
        // ElMessage.warning('该SSP公司已存在，请确认');
        // 同时触发表单验证，显示错误信息
        formRef.value?.validateField('company_name');
      }
      return;
    }
    
    const response = await checkCompanyNameExists(formData.company_name, excludeId);
    // 更新缓存
    lastCompanyNameCheck = { name: formData.company_name, excludeId, result: response.exists };
    
    if (response.exists) {
      // ElMessage.warning('该SSP公司已存在，请确认');
      // 同时触发表单验证，显示错误信息
      formRef.value?.validateField('company_name');
    }
  } catch (error: any) {
    // 如果接口调用失败，只记录错误，不显示提示
    console.error('检查公司名称失败:', error);
  }
};

// 表单验证规则
const rules: FormRules = {
  ssp_name: [
    { required: true, message: '请输入SSP名称', trigger: 'blur' },
    { max: 10, message: '最多10个字符', trigger: 'blur' },
    { validator: validateSspName as any, trigger: 'manual' }, // 改为 manual，避免提交时重复调用
  ],
  company_name: [
    { required: true, message: '请输入公司名称', trigger: 'blur' },
    { max: 30, message: '最多30个字符', trigger: 'blur' },
    { validator: validateCompanyName as any, trigger: 'manual' }, // 改为 manual，避免提交时重复调用
  ],
  timeout_threshold: [
    { validator: validatePositiveInteger, trigger: 'blur' },
  ],
  billing_rule: [
    { required: true, message: '请选择计费规则', trigger: 'change' },
  ],
  deduction_ratio: [
    { validator: validateDeductionRatio, trigger: ['change', 'blur'] },
  ],
  deduction_time: [
    { validator: validateDeductionTime, trigger: ['change', 'blur'] },
  ],
};

// 显示/隐藏
const visible = computed({
  get: () => props.modelValue,
  set: (val) => emit('update:modelValue', val),
});

// 重置表单（根据 type 和 editData 填充或清空）
const resetForm = () => {
  if (props.type === 'edit' && props.editData) {
    // 编辑模式：填充编辑数据
    // 先填充数据
    Object.assign(formData, {
      ssp_name: props.editData.ssp_name || '',
      company_name: props.editData.company_name || '',
      timeout_threshold: props.editData.timeout_threshold,
      billing_rule: props.editData.billing_rule ?? 1,
      deduction_ratio: props.editData.deduction_ratio ?? undefined,
      deduction_time: props.editData.deduction_time || '',
    });
    initialEditSnapshot.value = {
      ssp_name: props.editData.ssp_name || '',
      company_name: props.editData.company_name || '',
      timeout_threshold: normalizeTimeout(props.editData.timeout_threshold),
      billing_rule: props.editData.billing_rule ?? 1,
      deduction_ratio: normalizeDeductionRatio(props.editData.deduction_ratio),
      deduction_time: props.editData.deduction_time || '',
    };
    // 使用 nextTick 确保数据更新后再清除验证状态
    nextTick(() => {
      formRef.value?.clearValidate();
    });
  } else {
    // 创建模式：重置为空
    clearForm();
  }
};

// 清空表单
const clearForm = () => {
  Object.assign(formData, {
    ssp_name: '',
    company_name: '',
    timeout_threshold: undefined,
    billing_rule: 1,
    deduction_ratio: undefined,
    deduction_time: '',
  });
  initialEditSnapshot.value = null;
  formRef.value?.resetFields();
  // 清空缓存
  lastSspNameCheck = null;
  lastCompanyNameCheck = null;
};

// 处理超时阈值输入（只允许正整数）
const handleTimeoutInput = (value: string) => {
  // 移除非数字字符
  const numericValue = value.replace(/[^\d]/g, '');
  if (numericValue !== value) {
    formData.timeout_threshold = numericValue || undefined;
  }
};

// 处理扣费比例输入（只允许配置区间内整数）
const handleDeductionInput = (value: string) => {
  // 仅保留数字和负号，且负号只能在首位
  const cleanedValue = value.replace(/[^\d-]/g, '');
  const normalizedValue = `${cleanedValue.startsWith('-') ? '-' : ''}${cleanedValue.replace(/-/g, '')}`;

  if (!normalizedValue) {
    formData.deduction_ratio = undefined;
    return;
  }

  // 允许输入过程中的单独负号
  if (normalizedValue === '-') {
    formData.deduction_ratio = normalizedValue;
    return;
  }

  const numericValue = Number(normalizedValue);
  if (Number.isNaN(numericValue)) return;

  const boundedValue = Math.min(DEDUCTION_RATIO_MAX, Math.max(DEDUCTION_RATIO_MIN, numericValue));
  const nextValue = String(boundedValue);
  if (nextValue !== value) {
    formData.deduction_ratio = nextValue;
  }
};

// 关闭抽屉
const handleClose = () => {
  clearForm(); // 关闭时总是清空表单
  visible.value = false;
};

/** 编辑模式下收集有变更的字段，仅校验这些字段 */
function getEditChangedFields(): string[] {
  const snapshot = initialEditSnapshot.value;
  if (!snapshot) {
    return [];
  }

  const fields: string[] = [];
  if (formData.ssp_name !== snapshot.ssp_name) {
    fields.push('ssp_name');
  }
  if (formData.company_name !== snapshot.company_name) {
    fields.push('company_name');
  }
  if (formData.billing_rule !== snapshot.billing_rule) {
    fields.push('billing_rule');
  }
  if (normalizeTimeout(formData.timeout_threshold) !== snapshot.timeout_threshold) {
    fields.push('timeout_threshold');
  }
  if (isDeductionChangedInEdit.value) {
    fields.push('deduction_ratio', 'deduction_time');
  }
  return fields;
}

async function validateChangedFields(fields: string[]): Promise<boolean> {
  if (!formRef.value || !fields.length) {
    return true;
  }
  try {
    for (const field of fields) {
      await formRef.value.validateField(field);
    }
    return true;
  } catch {
    return false;
  }
}

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;

  if (isEditMode.value) {
    const changedFields = getEditChangedFields();
    if (!changedFields.length) {
      ElMessage.info('未检测到变更，无需提交');
      return;
    }
    const valid = await validateChangedFields(changedFields);
    if (!valid) {
      return;
    }
    await submitForm();
    return;
  }

  await formRef.value.validate(async (valid) => {
    if (!valid) {
      return;
    }

    try {
      await formRef.value!.validateField('ssp_name');
      await formRef.value!.validateField('company_name');
      await formRef.value!.validateField('deduction_ratio');
      await formRef.value!.validateField('deduction_time');
    } catch {
      return;
    }

    await submitForm();
  });
};

async function submitForm() {
  if (!formRef.value) return;

      submitting.value = true;
      const userInfo = authManager.getUserInfo();
      const operatorAccount = userInfo?.username || userInfo?.email || '';
      const operatorEmail = userInfo?.email || '';

      try {
        if (props.type === 'edit' && props.editData) {
          const submitData: any = {};
          const snapshot = initialEditSnapshot.value;
          if (!snapshot) return;

          if (formData.ssp_name !== snapshot.ssp_name) {
            submitData.ssp_name = formData.ssp_name;
          }
          if (formData.company_name !== snapshot.company_name) {
            submitData.company_name = formData.company_name;
          }
          if (formData.billing_rule !== snapshot.billing_rule) {
            submitData.billing_rule = formData.billing_rule;
          }
          const currentTimeout = normalizeTimeout(formData.timeout_threshold);
          if (currentTimeout !== snapshot.timeout_threshold) {
            submitData.timeout_threshold = currentTimeout;
          }
          if (isDeductionChangedInEdit.value) {
            submitData.deduction_ratio = Number(formData.deduction_ratio);
            submitData.deduction_time = formData.deduction_time;
          }

          if (Object.keys(submitData).length === 0) {
            ElMessage.info('未检测到变更，无需提交');
            return;
          }
          submitData.operator_account = operatorAccount;
          submitData.operator_email = operatorEmail;

          await updateSsp(props.editData.id, submitData);
          ElMessage.success('更新SSP成功');
        } else {
          const submitData: any = {
            ssp_name: formData.ssp_name,
            company_name: formData.company_name,
            billing_rule: formData.billing_rule,
            deduction_ratio: Number(formData.deduction_ratio),
            deduction_time: formData.deduction_time,
            operator_account: operatorAccount,
            operator_email: operatorEmail,
          };
          if (formData.timeout_threshold !== undefined && formData.timeout_threshold !== '' && formData.timeout_threshold !== null) {
            submitData.timeout_threshold = Number(formData.timeout_threshold);
          }
          await createSsp(submitData);
          ElMessage.success('创建SSP成功');
        }

        emit('success');
        handleClose();
      } catch (error: any) {
        ElMessage.error(error?.message || (isEditMode.value ? '更新SSP失败' : '创建SSP失败'));
      } finally {
        submitting.value = false;
      }
}

// 监听抽屉打开，重置表单
watch(visible, (newVisible, oldVisible) => {
  if (newVisible) {
    // 抽屉打开时，使用 nextTick 确保在 DOM 更新后再重置表单
    nextTick(() => {
      resetForm();
    });
  } else if (oldVisible && !newVisible) {
    // 抽屉关闭时，清空表单
    clearForm();
  }
});

// 监听 type 和 editData 变化，更新表单
watch([() => props.type, () => props.editData], () => {
  if (visible.value) {
    // 抽屉打开时，使用 nextTick 确保在 DOM 更新后再重置表单
    nextTick(() => {
      resetForm();
    });
  }
}, { deep: true });
</script>

<style scoped>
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
