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

      <el-form-item label="媒体ID" prop="split_os_m_cid">
        <el-radio-group v-model="formData.split_os_m_cid">
          <el-radio :label="0">不拆分OS</el-radio>
          <el-radio :label="1">拆分OS</el-radio>
        </el-radio-group>
      </el-form-item>
      <template v-if="formData.split_os_m_cid === 0">
        <el-form-item label=" " prop="m_cid" class="media-id-input-item">
          <el-input
            v-model="formData.m_cid"
            placeholder="请输入DSP给到的媒体ID"
            :maxlength="10"
            clearable
          />
        </el-form-item>
      </template>
      <template v-else>
        <el-form-item label="iOS" prop="m_cid_ios" class="media-id-split-item">
          <el-input
            v-model="formData.m_cid_ios"
            placeholder="请输入DSP给到的iOS媒体ID"
            :maxlength="10"
            clearable
          />
        </el-form-item>
        <el-form-item label="android" prop="m_cid_android" class="media-id-split-item">
          <el-input
            v-model="formData.m_cid_android"
            placeholder="请输入DSP给到的android媒体ID"
            :maxlength="10"
            clearable
          />
        </el-form-item>
      </template>
      <!-- 拆分媒体投放单选框 默认选中否-->
      <el-form-item label="拆分媒体投放" prop="need_split_media" required>
        <el-radio-group v-model="formData.need_split_media">
          <el-radio :label="0">否</el-radio>
          <el-radio :label="1">是</el-radio>
        </el-radio-group>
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
  type DspListItem,
} from '@/api/dsp';
import { getOperatorPayload } from '@/utils/operatorPayload';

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
  split_os_m_cid: number;
  m_cid?: string | null;
  m_cid_ios?: string | null;
  m_cid_android?: string | null;
  need_split_media: number;
  auth_params?: string | null;
  timeout_threshold?: string | number | null;
  billing_rule: number;
}

const formData = reactive<FormDataType>({
  dsp_name: '',
  company_name: '',
  request_url: '',
  split_os_m_cid: 0,
  m_cid: null,
  m_cid_ios: null,
  m_cid_android: null,
  need_split_media: 0, // 默认选中“否”
  auth_params: null,
  timeout_threshold: null,
  billing_rule: 1, // 默认最高价计费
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

// 拆分媒体投放：必选，且只允许 0/1
const validateNeedSplitMedia = (_rule: any, value: any, callback: any) => {
  if (value === 0 || value === 1) {
    callback();
    return;
  }
  callback(new Error('请选择拆分媒体投放（否/是）'));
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
  split_os_m_cid: [
    { validator: validateNeedSplitMedia, trigger: 'change' },
  ],
  m_cid: [
    { max: 10, message: '最多10个字符', trigger: 'blur' },
  ],
  m_cid_ios: [
    { max: 10, message: '最多10个字符', trigger: 'blur' },
  ],
  m_cid_android: [
    { max: 10, message: '最多10个字符', trigger: 'blur' },
  ],
  need_split_media: [
    { validator: validateNeedSplitMedia, trigger: 'change' },
  ],
  auth_params: [
    { max: 30, message: '最多30个字符', trigger: 'blur' },
  ],
  timeout_threshold: [
    { validator: validatePositiveInteger, trigger: 'blur' },
  ],
  billing_rule: [
    { required: true, message: '请选择计费规则', trigger: 'change' },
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
      split_os_m_cid: props.editData.split_os_m_cid ?? 0,
      m_cid: props.editData.m_cid ?? null,
      m_cid_ios: props.editData.m_cid_ios ?? null,
      m_cid_android: props.editData.m_cid_android ?? null,
      need_split_media: props.editData.need_split_media ?? 0,
      auth_params: props.editData.auth_params ?? null,
      timeout_threshold: props.editData.timeout_threshold ?? null,
      billing_rule: props.editData.billing_rule ?? 1,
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
    split_os_m_cid: 0,
    m_cid: null,
    m_cid_ios: null,
    m_cid_android: null,
    need_split_media: 0,
    auth_params: null,
    timeout_threshold: null,
    billing_rule: 1,
  });
  // 清空验证缓存
  validatedCache.dsp_name = undefined;
  validatedCache.company_name = undefined;
  validatedCache.request_url = undefined;
  formRef.value?.resetFields();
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

// 空字符串转 null
const emptyToNull = (value?: string | null) => {
  if (value === undefined || value === null || value === '') {
    return null;
  }
  return value;
};

// 构建媒体ID提交字段
const buildMediaCidPayload = () => {
  const payload: Record<string, string | null | number> = {
    split_os_m_cid: formData.split_os_m_cid,
  };
  if (formData.split_os_m_cid === 0) {
    payload.m_cid = emptyToNull(formData.m_cid);
    payload.m_cid_ios = null;
    payload.m_cid_android = null;
  } else {
    payload.m_cid = null;
    payload.m_cid_ios = emptyToNull(formData.m_cid_ios);
    payload.m_cid_android = emptyToNull(formData.m_cid_android);
  }
  return payload;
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

      // 所有验证通过，提交数据
      submitting.value = true;

      try {
        const submitData: any = {
          dsp_name: formData.dsp_name,
          company_name: formData.company_name,
          request_url: formData.request_url,
          billing_rule: formData.billing_rule,
          need_split_media: formData.need_split_media,
          ...buildMediaCidPayload(),
          ...getOperatorPayload(),
        };

        // 可选字段：如果为空则显式传递 null
        // auth_params
        if (formData.auth_params !== undefined && formData.auth_params !== '' && formData.auth_params !== null) {
          submitData.auth_params = formData.auth_params;
        } else {
          submitData.auth_params = null;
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

:deep(.media-id-input-item .el-form-item__label) {
  visibility: hidden;
}

:deep(.media-id-input-item) {
  margin-top: -12px;
}

:deep(.media-id-split-item) {
  margin-top: -12px;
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
