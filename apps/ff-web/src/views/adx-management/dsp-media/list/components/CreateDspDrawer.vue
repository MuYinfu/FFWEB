<template>
  <el-drawer
    v-model="visible"
    :title="isEditMode ? 'DSP管理' : 'DSP新建'"
    :size="600"
    @close="handleClose"
  >
    <el-form
      ref="formRef"
      :model="formData"
      :rules="rules"
      label-width="120px"
    >
      <el-form-item label="DSP名称" prop="dsp_name" required>
        <el-input
          v-model="formData.dsp_name"
          placeholder="请输入DSP名称"
          :maxlength="10"
          show-word-limit
          clearable
        />
      </el-form-item>

      <el-form-item label="公司名称" prop="company_name" required>
        <el-input
          v-model="formData.company_name"
          placeholder="请输入DSP公司名称"
          :maxlength="30"
          show-word-limit
          clearable
        />
      </el-form-item>

      <el-form-item label="请求地址" prop="request_url" required>
        <el-input
          v-model="formData.request_url"
          placeholder="请输入广告竞价请求地址"
          :maxlength="100"
          show-word-limit
          clearable
        />
      </el-form-item>

      <el-form-item label="媒体ID" prop="media_id" :required="!isEditMode">
        <el-input
          v-model="formData.media_id"
          placeholder="请输入DSP给到的媒体ID"
          :maxlength="10"
          clearable
        />
      </el-form-item>

      <el-form-item label="鉴权参数" prop="auth_params">
        <el-input
          v-model="formData.auth_params"
          placeholder="请输入DSP的鉴权参数"
          :maxlength="30"
          show-word-limit
          clearable
        />
      </el-form-item>

      <el-form-item label="QPS限额" prop="qps_limit">
        <el-input
          v-model="formData.qps_limit"
          placeholder="请输入DSP的QPS限额"
          :maxlength="6"
          clearable
          @input="handleQpsInput"
          @blur="handleQpsLimitBlur"
        >
          <template #append>不填则不限制</template>
        </el-input>
      </el-form-item>

      <el-form-item label="超时阈值" prop="timeout_threshold">
        <el-input
          v-model="formData.timeout_threshold"
          placeholder="请输入DSP的超时阈值"
          :maxlength="4"
          clearable
          @input="handleTimeoutInput"
        >
          <template #append>ms</template>
        </el-input>
      </el-form-item>

      <el-form-item label="计费规则" prop="billing_rule" required>
        <el-select
          v-model="formData.billing_rule"
          placeholder="请选择DSP的计费规则"
          style="width: 100%"
        >
          <el-option label="最高价计费" :value="1" />
          <el-option label="次高价计费" :value="2" disabled />
        </el-select>
      </el-form-item>

      <el-form-item label="分成比例" prop="revenue_share_ratio" required>
        <el-input
          v-model="formData.revenue_share_ratio"
          placeholder="请输入分成比例"
          :maxlength="3"
          clearable
          @input="handleRevenueShareInput"
        >
          <template #append>%</template>
        </el-input>
      </el-form-item>

      <el-form-item label="回调配置" prop="callback_config" required>
        <el-input
          v-model="formData.callback_config"
          type="textarea"
          :rows="3"
          placeholder="请填写DSP曝光&点击监测回调配置飞书文档地址"
          clearable
        />
      </el-form-item>

      <el-form-item label="Notice配置" prop="notice_config" required>
        <el-input
          v-model="formData.notice_config"
          type="textarea"
          :rows="3"
          placeholder="请填写DSP竞胜&竞败Notice配置飞书文档地址"
          clearable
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
  createDsp,
  updateDsp,
  checkDspNameExists,
  checkDspCompanyNameExists,
  checkRequestURLExists,
  checkDspQpsLimit,
  type DspListItem,
} from '@/api/dsp';

// Props
interface Props {
  modelValue: boolean;
  type?: 'create' | 'edit'; // 抽屉类型：create-创建，edit-编辑
  editData?: DspListItem | null; // 编辑模式时传入的数据（type为edit时必须传入）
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

// 缓存已验证的字段值，避免重复调用接口
const validatedCache = reactive<{
  dsp_name?: { value: string; exists: boolean; excludeId?: number };
  company_name?: { value: string; exists: boolean; excludeId?: number };
  request_url?: { value: string; exists: boolean; excludeId?: number };
}>({});

// 表单数据（使用扩展类型以支持字符串输入）
interface FormDataType {
  dsp_name: string;
  company_name: string;
  request_url: string;
  media_id?: string | null;
  auth_params?: string | null;
  qps_limit?: string | number | null;
  timeout_threshold?: string | number | null;
  billing_rule: number;
  revenue_share_ratio?: string | number;
  callback_config?: string;
  notice_config?: string;
}

const formData = reactive<FormDataType>({
  dsp_name: '',
  company_name: '',
  request_url: '',
  media_id: null,
  auth_params: null,
  qps_limit: null,
  timeout_threshold: null,
  billing_rule: 1, // 默认最高价计费
  revenue_share_ratio: undefined,
  callback_config: undefined,
  notice_config: undefined,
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

// 自定义验证器：QPS限额（根据新建/编辑模式和access_status决定是否限制最大值）
const validateQpsLimit = (_rule: any, value: any, callback: any) => {
  if (value === '' || value === undefined || value === null) {
    callback(); // 非必填项允许为空
    return;
  }
  const numValue = Number(value);
  if (isNaN(numValue) || numValue <= 0 || !Number.isInteger(numValue)) {
    callback(new Error('请输入正整数'));
    return;
  }
  
  // 新建时：qps_limit 最高为 100
  if (!isEditMode.value) {
    if (numValue > 100) {
      callback(new Error('QPS限额最高为100'));
      return;
    }
  } else {
    // 编辑时：除了 access_status 为 2 和 3 的时候其余都需要限制 qps_limit 最高为 100
    const accessStatus = props.editData?.access_status;
    if (accessStatus !== 2 && accessStatus !== 3) {
      if (numValue > 100) {
        callback(new Error('QPS限额最高为100'));
        return;
      }
    }
  }
  
  callback();
};

// 校验DSP QPS限额是否小于关联广告位的总QPS限额
const validateDspQpsLimit = async (_rule: any, value: any, callback: any) => {
  // 如果QPS限额为空，不进行校验（允许不限制）
  if (value === '' || value === undefined || value === null) {
    callback();
    return;
  }

  // 只在编辑模式下进行校验（创建模式下还没有DSP ID）
  if (!isEditMode.value || !props.editData) {
    callback();
    return;
  }

  try {
    const response = await checkDspQpsLimit({
      dsp_id: props.editData.id,
      qps_limit: value,
    });

    if (!response.valid) {
      callback(new Error(response.message || '该DSP所有广告位的累加QPS已超总额，请调整后提交'));
    } else {
      callback();
    }
  } catch (error: any) {
    // 如果接口调用失败，不阻止提交，只记录错误
    console.error('检查DSP QPS限额失败:', error);
    callback();
  }
};

// 自定义验证器：分成比例（0-20的正整数）
const validateRevenueShareRatio = (_rule: any, value: any, callback: any) => {
  if (value === '' || value === undefined || value === null) {
    callback(new Error('请输入分成比例'));
    return;
  }
  const numValue = Number(value);
  if (isNaN(numValue) || numValue < 0 || numValue > 20 || !Number.isInteger(numValue)) {
    callback(new Error('请输入0-20之间的整数'));
  } else {
    callback();
  }
};

// 自定义验证器：请求地址格式
const validateRequestURL = (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback(new Error('请输入请求地址'));
    return;
  }
  // 验证格式为 http://xxx 或 https://xxx
  const urlPattern = /^(http|https):\/\/.+/;
  if (!urlPattern.test(value)) {
    callback(new Error('该请求地址格式错误，请确认'));
  } else {
    callback();
  }
};

// 自定义验证器：媒体ID（新建时必填）
const validateMediaId = (_rule: any, value: any, callback: any) => {
  // 新建时必填，编辑时可选
  if (!isEditMode.value) {
    if (!value || (typeof value === 'string' && value.trim() === '')) {
      callback(new Error('请输入媒体ID'));
      return;
    }
  }
  callback();
};

// 校验DSP名称是否已存在
const validateDspName = async (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback();
    return;
  }
  try {
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    // 检查缓存，如果值相同且已验证过，直接使用缓存结果
    const cacheKey = validatedCache.dsp_name;
    if (cacheKey && cacheKey.value === value && cacheKey.excludeId === excludeId) {
      if (cacheKey.exists) {
        callback(new Error('该DSP名称已存在，请确认'));
      } else {
        callback();
      }
      return;
    }
    // 调用接口验证
    const response = await checkDspNameExists(value, excludeId);
    // 更新缓存
    validatedCache.dsp_name = { value, exists: response.exists, excludeId };
    if (response.exists) {
      callback(new Error('该DSP名称已存在，请确认'));
    } else {
      callback();
    }
  } catch (error: any) {
    // 如果接口调用失败，不阻止提交，只记录错误
    console.error('检查DSP名称失败:', error);
    callback();
  }
};

// 校验公司名称是否已存在
const validateCompanyName = async (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback();
    return;
  }
  try {
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    // 检查缓存，如果值相同且已验证过，直接使用缓存结果
    const cacheKey = validatedCache.company_name;
    if (cacheKey && cacheKey.value === value && cacheKey.excludeId === excludeId) {
      if (cacheKey.exists) {
        callback(new Error('该DSP公司已存在，请确认'));
      } else {
        callback();
      }
      return;
    }
    // 调用接口验证
    const response = await checkDspCompanyNameExists(value, excludeId);
    // 更新缓存
    validatedCache.company_name = { value, exists: response.exists, excludeId };
    if (response.exists) {
      callback(new Error('该DSP公司已存在，请确认'));
    } else {
      callback();
    }
  } catch (error: any) {
    // 如果接口调用失败，不阻止提交，只记录错误
    console.error('检查公司名称失败:', error);
    callback();
  }
};

// 校验请求地址是否已存在
const validateRequestURLExists = async (_rule: any, value: any, callback: any) => {
  if (!value) {
    callback();
    return;
  }
  try {
    const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
    // 检查缓存，如果值相同且已验证过，直接使用缓存结果
    const cacheKey = validatedCache.request_url;
    if (cacheKey && cacheKey.value === value && cacheKey.excludeId === excludeId) {
      if (cacheKey.exists) {
        callback(new Error('该请求地址已被其他DSP媒体使用，请确认'));
      } else {
        callback();
      }
      return;
    }
    // 调用接口验证
    const response = await checkRequestURLExists(value, excludeId);
    // 更新缓存
    validatedCache.request_url = { value, exists: response.exists, excludeId };
    if (response.exists) {
      callback(new Error('该请求地址已被其他DSP媒体使用，请确认'));
    } else {
      callback();
    }
  } catch (error: any) {
    // 如果接口调用失败，不阻止提交，只记录错误
    console.error('检查请求地址失败:', error);
    callback();
  }
};

// 表单验证规则
const rules: FormRules = {
  dsp_name: [
    { required: true, message: '请输入DSP名称', trigger: 'blur' },
    { max: 10, message: '最多10个字符', trigger: 'blur' },
    { validator: validateDspName as any, trigger: 'blur' },
  ],
  company_name: [
    { required: true, message: '请输入公司名称', trigger: 'blur' },
    { max: 30, message: '最多30个字符', trigger: 'blur' },
    { validator: validateCompanyName as any, trigger: 'blur' },
  ],
  request_url: [
    { required: true, message: '请输入请求地址', trigger: 'blur' },
    { max: 100, message: '最多100个字符', trigger: 'blur' },
    { validator: validateRequestURL, trigger: 'blur' },
    { validator: validateRequestURLExists as any, trigger: 'blur' },
  ],
  media_id: [
    { validator: validateMediaId, trigger: 'blur' },
    { max: 10, message: '最多10个字符', trigger: 'blur' },
  ],
  auth_params: [
    { max: 30, message: '最多30个字符', trigger: 'blur' },
  ],
  qps_limit: [
    { validator: validateQpsLimit, trigger: 'blur' },
    { validator: validateDspQpsLimit as any, trigger: 'manual' }, // 改为 manual，避免提交时重复调用
  ],
  timeout_threshold: [
    { validator: validatePositiveInteger, trigger: 'blur' },
  ],
  billing_rule: [
    { required: true, message: '请选择计费规则', trigger: 'change' },
  ],
  revenue_share_ratio: [
    { required: true, validator: validateRevenueShareRatio, trigger: 'blur' },
  ],
  callback_config: [
    { required: true, message: '请填写回调配置', trigger: 'blur' },
  ],
  notice_config: [
    { required: true, message: '请填写Notice配置', trigger: 'blur' },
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
    // 先填充数据，非必填项如果为 undefined 则转换为 null
    Object.assign(formData, {
      dsp_name: props.editData.dsp_name || '',
      company_name: props.editData.company_name || '',
      request_url: props.editData.request_url || '',
      media_id: props.editData.media_id ?? null,
      auth_params: props.editData.auth_params ?? null,
      qps_limit: props.editData.qps_limit ?? null,
      timeout_threshold: props.editData.timeout_threshold ?? null,
      billing_rule: props.editData.billing_rule ?? 1,
      revenue_share_ratio: props.editData.revenue_share_ratio,
      callback_config: props.editData.callback_config,
      notice_config: props.editData.notice_config,
    });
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
    dsp_name: '',
    company_name: '',
    request_url: '',
    media_id: null,
    auth_params: null,
    qps_limit: null,
    timeout_threshold: null,
    billing_rule: 1,
    revenue_share_ratio: undefined,
    callback_config: undefined,
    notice_config: undefined,
  });
  // 清空验证缓存
  validatedCache.dsp_name = undefined;
  validatedCache.company_name = undefined;
  validatedCache.request_url = undefined;
  formRef.value?.resetFields();
};

// 处理QPS输入（只允许正整数，并根据条件限制最大值）
const handleQpsInput = (value: string) => {
  // 移除非数字字符
  const numericValue = value.replace(/[^\d]/g, '');
  
  // 如果输入框为空，设置为 null
  if (!numericValue || numericValue.trim() === '') {
    formData.qps_limit = null;
    return;
  }
  
  // 根据新建/编辑模式和access_status限制最大值
  const numValue = Number(numericValue);
  let maxValue: number | null = null;
  
  // 新建时：qps_limit 最高为 100
  if (!isEditMode.value) {
    maxValue = 100;
  } else {
    // 编辑时：除了 access_status 为 2 和 3 的时候其余都需要限制 qps_limit 最高为 100
    const accessStatus = props.editData?.access_status;
    if (accessStatus !== 2 && accessStatus !== 3) {
      maxValue = 100;
    }
  }
  
  // 如果设置了最大值且输入值超过最大值，则限制为最大值；否则使用处理后的数值
  if (maxValue !== null && numValue > maxValue) {
    formData.qps_limit = String(maxValue);
  } else {
    formData.qps_limit = numericValue;
  }
};

// 处理超时阈值输入（只允许正整数）
const handleTimeoutInput = (value: string) => {
  // 移除非数字字符
  const numericValue = value.replace(/[^\d]/g, '');
  if (numericValue !== value) {
    formData.timeout_threshold = numericValue || null;
  }
  // 如果输入框为空，设置为 null
  if (!value || value.trim() === '') {
    formData.timeout_threshold = null;
  }
};

// 处理QPS限额输入框失去焦点
const handleQpsLimitBlur = async () => {
  // 如果QPS限额为空，不进行校验（允许不限制）
  if (!formData.qps_limit || formData.qps_limit === '' || formData.qps_limit === undefined || formData.qps_limit === null) {
    return;
  }

  // 只在编辑模式下进行校验（创建模式下还没有DSP ID）
  if (!isEditMode.value || !props.editData) {
    return;
  }

  try {
    const response = await checkDspQpsLimit({
      dsp_id: props.editData.id,
      qps_limit: formData.qps_limit,
    });

    if (!response.valid) {
      // 触发表单验证，显示错误信息
      formRef.value?.validateField('qps_limit');
    } else {
      // 校验通过，清除可能的错误信息
      formRef.value?.clearValidate('qps_limit');
    }
  } catch (error: any) {
    // 如果接口调用失败，只记录错误，不显示提示
    console.error('检查DSP QPS限额失败:', error);
  }
};

// 处理分成比例输入（只允许0-20的整数，不允许前导零）
const handleRevenueShareInput = (value: string) => {
  // 移除非数字字符
  let numericValue = value.replace(/[^\d]/g, '');
  
  // 移除前导零（例如 01 -> 1, 02 -> 2, 000 -> 0），但允许单个 0
  if (numericValue.length > 1 && numericValue.startsWith('0')) {
    numericValue = Number(numericValue).toString();
  }
  
  // 限制最大值20
  if (numericValue && Number(numericValue) > 20) {
    formData.revenue_share_ratio = '20';
  } else {
    formData.revenue_share_ratio = numericValue || undefined;
  }
};

// 关闭抽屉
const handleClose = () => {
  clearForm(); // 关闭时总是清空表单
  visible.value = false;
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;

  // 先进行基础验证
  await formRef.value.validate(async (valid) => {
    if (!valid) {
      return;
    }

    // 再进行重复性校验（直接调用后端接口）
    // 注意：如果字段已经在 blur 时验证过且值未变化，则使用缓存结果，避免重复调用接口
    try {
      const excludeId = props.type === 'edit' && props.editData ? props.editData.id : undefined;
      
      // 校验DSP名称
      let dspNameCheck;
      const dspNameCache = validatedCache.dsp_name;
      if (dspNameCache && dspNameCache.value === formData.dsp_name && dspNameCache.excludeId === excludeId) {
        // 使用缓存结果
        dspNameCheck = { exists: dspNameCache.exists };
      } else {
        // 调用接口验证
        dspNameCheck = await checkDspNameExists(formData.dsp_name, excludeId);
        // 更新缓存
        validatedCache.dsp_name = { value: formData.dsp_name, exists: dspNameCheck.exists, excludeId };
      }
      if (dspNameCheck.exists) {
        // 触发字段验证以显示错误信息
        await formRef.value?.validateField('dsp_name');
        ElMessage.error('该DSP名称已存在，请确认');
        return;
      }

      // 校验公司名称
      let companyNameCheck;
      const companyNameCache = validatedCache.company_name;
      if (companyNameCache && companyNameCache.value === formData.company_name && companyNameCache.excludeId === excludeId) {
        // 使用缓存结果
        companyNameCheck = { exists: companyNameCache.exists };
      } else {
        // 调用接口验证
        companyNameCheck = await checkDspCompanyNameExists(formData.company_name, excludeId);
        // 更新缓存
        validatedCache.company_name = { value: formData.company_name, exists: companyNameCheck.exists, excludeId };
      }
      if (companyNameCheck.exists) {
        // 触发字段验证以显示错误信息
        await formRef.value?.validateField('company_name');
        ElMessage.error('该DSP公司已存在，请确认');
        return;
      }

      // 校验请求地址
      let requestURLCheck;
      const requestURLCache = validatedCache.request_url;
      if (requestURLCache && requestURLCache.value === formData.request_url && requestURLCache.excludeId === excludeId) {
        // 使用缓存结果
        requestURLCheck = { exists: requestURLCache.exists };
      } else {
        // 调用接口验证
        requestURLCheck = await checkRequestURLExists(formData.request_url, excludeId);
        // 更新缓存
        validatedCache.request_url = { value: formData.request_url, exists: requestURLCheck.exists, excludeId };
      }
      if (requestURLCheck.exists) {
        // 触发字段验证以显示错误信息
        await formRef.value?.validateField('request_url');
        ElMessage.error('该请求地址已被其他DSP媒体使用，请确认');
        return;
      }

      // 校验DSP QPS限额（仅在编辑模式下且qps_limit不为空时校验）
      if (isEditMode.value && props.editData && formData.qps_limit !== undefined && formData.qps_limit !== '' && formData.qps_limit !== null) {
        if (formRef.value) {
          try {
            await formRef.value.validateField('qps_limit');
          } catch (error) {
            // 验证失败，错误信息已由验证器显示
            return;
          }
        }
      }

      // 所有验证通过，提交数据
      submitting.value = true;

      try {
        const submitData: any = {
          dsp_name: formData.dsp_name,
          company_name: formData.company_name,
          request_url: formData.request_url,
          billing_rule: formData.billing_rule,
          revenue_share_ratio: Number(formData.revenue_share_ratio),
          callback_config: formData.callback_config,
          notice_config: formData.notice_config,
        };

        // 可选字段：如果为空则显式传递 null
        // media_id
        if (formData.media_id !== undefined && formData.media_id !== '' && formData.media_id !== null) {
          submitData.media_id = formData.media_id;
        } else {
          submitData.media_id = null;
        }
        // auth_params
        if (formData.auth_params !== undefined && formData.auth_params !== '' && formData.auth_params !== null) {
          submitData.auth_params = formData.auth_params;
        } else {
          submitData.auth_params = null;
        }
        // qps_limit
        if (formData.qps_limit !== undefined && formData.qps_limit !== '' && formData.qps_limit !== null) {
          submitData.qps_limit = Number(formData.qps_limit);
        } else {
          submitData.qps_limit = null;
        }
        // timeout_threshold
        if (formData.timeout_threshold !== undefined && formData.timeout_threshold !== '' && formData.timeout_threshold !== null) {
          submitData.timeout_threshold = Number(formData.timeout_threshold);
        } else {
          submitData.timeout_threshold = null;
        }

        if (props.type === 'edit' && props.editData) {
          // 编辑模式：调用更新接口
          await updateDsp(props.editData.id, submitData);
          ElMessage.success('更新DSP成功');
        } else {
          // 创建模式：调用创建接口
          await createDsp(submitData);
          ElMessage.success('创建DSP成功');
        }

        emit('success');
        handleClose();
      } catch (error: any) {
        ElMessage.error(error?.message || (isEditMode.value ? '更新DSP失败' : '创建DSP失败'));
      } finally {
        submitting.value = false;
      }
    } catch (error: any) {
      // 重复性校验失败，错误信息已显示在表单中
      console.error('重复性校验失败:', error);
    }
  });
};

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
