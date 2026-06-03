<template>
  <div class="adx-page">
    <div class="filter-area">
      <div class="filter-controls">
        <el-form-item label="账号名称:" class="filter-form-item">
          <el-input
            v-model="searchForm.username"
            placeholder="请输入账号名称"
            class="filter-input"
            clearable
            @keyup.enter="loadList"
          />
        </el-form-item>
        <el-button type="primary" @click="loadList">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </div>
      <el-button type="primary" @click="openAddDrawer">新增成员</el-button>
    </div>

    <div class="table-section">
      <el-table v-loading="loading" :data="tableData" border style="width: 100%">
        <el-table-column prop="username" label="账号名称" min-width="140" align="center" />
        <el-table-column prop="company_name" label="公司名称" min-width="140" align="center" />
        <el-table-column label="超时阈值" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.timeout_threshold != null ? `${row.timeout_threshold} ms` : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="计费规则" min-width="140" align="center">
          <template #default="{ row }">
            {{ billingLabel(row.billing_rule) }}
          </template>
        </el-table-column>
        <el-table-column label="扣费比例" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.deduction_ratio != null ? `${row.deduction_ratio} %` : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="create_time" label="创建时间" min-width="180" align="center" />
        <el-table-column prop="last_login_time" label="最后登录时间" min-width="180" align="center">
          <template #default="{ row }">
            {{ row.last_login_time || '-' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" min-width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEdit(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-drawer
      v-model="drawerVisible"
      :title="drawerMode === 'create' ? '新增外部合作方(SSP)' : '编辑外部合作方(SSP)'"
      size="560px"
      destroy-on-close
    >
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="drawer-form"
      >
        <el-form-item label="SSP名称" prop="ssp_name">
          <el-input
            v-model="formData.ssp_name"
            placeholder="请输入SSP名称"
            maxlength="10"
            show-word-limit
            clearable
            @blur="onSspNameBlur"
          />
        </el-form-item>
        <el-form-item label="公司名称" prop="company_name">
          <el-input
            v-model="formData.company_name"
            placeholder="请输入SSP公司名称"
            maxlength="30"
            show-word-limit
            clearable
            @blur="onCompanyNameBlur"
          />
        </el-form-item>
        <el-form-item label="超时阈值" prop="timeout_threshold">
          <el-input
            v-model="formData.timeout_threshold"
            placeholder="请输入SSP的超时阈值"
            maxlength="4"
            clearable
            @input="onTimeoutInput"
          >
            <template #append>ms</template>
          </el-input>
        </el-form-item>
        <el-form-item label="计费规则" prop="billing_rule">
          <el-select v-model="formData.billing_rule" placeholder="请选择计费规则" style="width: 100%">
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
            @input="onDeductionInput"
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
        <el-form-item label="登陆账号" prop="login_account" required>
          <el-input
            v-model="formData.login_account"
            placeholder="请输入外部合作方(SSP)登陆账号"
            maxlength="30"
            show-word-limit
            clearable
            @input="onLoginAccountInput"
          />
        </el-form-item>
        <el-form-item label="初始化密码" required>
          <div class="pwd-inline">
            <el-input v-model="formData.password" readonly />
            <el-button @click="copyPwd">复制</el-button>
            <el-button @click="regenPwd">重置</el-button>
          </div>
        </el-form-item>
      </el-form>
      <div class="drawer-footer">
        <el-button @click="drawerVisible = false">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submitForm">确定</el-button>
      </div>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, nextTick } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import {
  listSspPartners,
  createSspPartner,
  updateSspPartner,
  type SspPartnerListItem,
  type UpdateSspPartnerBody,
} from '@/api/ssp-partner';
import { checkSspNameExists, checkCompanyNameExists } from '@/api/ssp';
import { copyTextExecCommand } from '@/utils/copyTextExecCommand';

const loading = ref(false);
const submitting = ref(false);
const tableData = ref<SspPartnerListItem[]>([]);
const searchForm = reactive({ username: '' });

const drawerVisible = ref(false);
const drawerMode = ref<'create' | 'edit'>('create');
const editingUserId = ref(0);
const editSspId = ref(0);
interface EditSnapshot {
  login_account: string;
  password: string;
  ssp_name: string;
  company_name: string;
  timeout_threshold: number | null;
  billing_rule: number;
  deduction_ratio: number | null;
  deduction_time: string;
}
const initialEditSnapshot = ref<EditSnapshot | null>(null);
const formRef = ref<FormInstance>();

const formData = reactive({
  login_account: '',
  password: '',
  ssp_name: '',
  company_name: '',
  timeout_threshold: '' as string | number | undefined,
  billing_rule: 1,
  deduction_ratio: '' as string | number | undefined,
  deduction_time: '',
});

const randomPwd = () => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let s = '';
  for (let i = 0; i < 8; i += 1) {
    s += chars[Math.floor(Math.random() * chars.length)];
  }
  return s;
};

const billingLabel = (v: number | null | undefined) => {
  if (v === 1) return '最高价计费';
  if (v === 2) return '次高价计费';
  return '-';
};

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
  if (drawerMode.value !== 'edit' || !initialEditSnapshot.value) return true;
  const snap = initialEditSnapshot.value;
  return (
    normalizeDeductionRatio(formData.deduction_ratio) !== snap.deduction_ratio ||
    (formData.deduction_time || '') !== snap.deduction_time
  );
});

const validatePositiveInt = (_r: unknown, v: unknown, cb: (e?: Error) => void) => {
  if (v === '' || v === undefined || v === null) {
    cb();
    return;
  }
  const n = Number(v);
  if (!Number.isInteger(n) || n <= 0) cb(new Error('请输入正整数'));
  else cb();
};

const validateDeductionRatio = (_r: unknown, v: unknown, cb: (e?: Error) => void) => {
  if (drawerMode.value === 'edit' && !isDeductionChangedInEdit.value) {
    cb();
    return;
  }
  if (v === '' || v === undefined || v === null || v === '-') {
    cb(new Error('请输入扣费比例'));
    return;
  }
  const numValue = Number(v);
  if (
    Number.isNaN(numValue) ||
    numValue < -20 ||
    numValue > 100 ||
    !Number.isInteger(numValue)
  ) {
    cb(new Error('请输入-20到100之间的整数'));
    return;
  }
  cb();
};

const validateDeductionTime = (_r: unknown, v: unknown, cb: (e?: Error) => void) => {
  if (drawerMode.value === 'edit' && !isDeductionChangedInEdit.value) {
    cb();
    return;
  }
  if (v === '' || v === undefined || v === null) {
    cb(new Error('请选择扣费时间'));
    return;
  }
  const selectedTime = new Date(String(v).replace(' ', 'T'));
  if (Number.isNaN(selectedTime.getTime())) {
    cb(new Error('扣费时间格式错误'));
    return;
  }
  if (selectedTime.getTime() < Date.now()) {
    cb(new Error('扣费时间不能早于当前时间'));
    return;
  }
  cb();
};

const validateLogin = (_r: unknown, v: string, cb: (e?: Error) => void) => {
  const s = String(v ?? '').replace(/[^a-zA-Z0-9]/g, '');
  if (!s) {
    cb(new Error('请输入外部合作方(SSP)登陆账号'));
    return;
  }
  if (s.length > 30) {
    cb(new Error('最多支持30个字符'));
    return;
  }
  if (!/^[a-zA-Z0-9]+$/.test(s)) {
    cb(new Error('仅支持英文与数字'));
    return;
  }
  cb();
};

const onLoginAccountInput = (value: string) => {
  formData.login_account = String(value ?? '').replace(/[^a-zA-Z0-9]/g, '').slice(0, 30);
};

const formRules: FormRules = {
  ssp_name: [{ required: true, message: '请输入SSP名称', trigger: 'blur' }],
  company_name: [{ required: true, message: '请输入公司名称', trigger: 'blur' }],
  timeout_threshold: [{ validator: validatePositiveInt, trigger: 'blur' }],
  billing_rule: [{ required: true, message: '请选择计费规则', trigger: 'change' }],
  deduction_ratio: [{ validator: validateDeductionRatio, trigger: ['change', 'blur'] }],
  deduction_time: [{ validator: validateDeductionTime, trigger: ['change', 'blur'] }],
  login_account: [{ validator: validateLogin, trigger: ['blur', 'change'] }],
};

const disabledDate = (time: Date) =>
  time.getTime() < Date.now() - 24 * 60 * 60 * 1000;

const disabledTime = (date: Date) => {
  const now = new Date();
  if (date.toDateString() === now.toDateString()) {
    const ch = now.getHours();
    const cm = now.getMinutes();
    const dh: number[] = [];
    for (let i = 0; i < ch; i += 1) dh.push(i);
    const dm: number[] = [];
    if (date.getHours() === ch) {
      const half = Math.floor(cm / 30) * 30;
      for (let i = 0; i < half; i += 30) dm.push(i);
    }
    return {
      disabledHours: () => dh,
      disabledMinutes: () => dm,
      disabledSeconds: () => [],
    };
  }
  return {
    disabledHours: () => [],
    disabledMinutes: () => [],
    disabledSeconds: () => [],
  };
};

const onTimeoutInput = () => {
  const raw = String(formData.timeout_threshold ?? '').replace(/\D/g, '');
  formData.timeout_threshold = raw.slice(0, 4);
};

const onDeductionInput = () => {
  let raw = String(formData.deduction_ratio ?? '');
  if (raw === '-') {
    formData.deduction_ratio = '-';
    return;
  }
  raw = raw.replace(/[^\d-]/g, '');
  if (raw.startsWith('-')) {
    raw = '-' + raw.slice(1).replace(/\D/g, '');
  } else {
    raw = raw.replace(/\D/g, '');
  }
  formData.deduction_ratio = raw.slice(0, 4);
};

const onSspNameBlur = async () => {
  if (!formData.ssp_name) return;
  const exclude =
    drawerMode.value === 'edit' && editSspId.value > 0 ? editSspId.value : undefined;
  try {
    const { exists } = await checkSspNameExists(formData.ssp_name, exclude);
    if (exists) formRef.value?.validateField('ssp_name');
  } catch {
  }
};

const onCompanyNameBlur = async () => {
  if (!formData.company_name) return;
  const exclude =
    drawerMode.value === 'edit' && editSspId.value > 0 ? editSspId.value : undefined;
  try {
    const { exists } = await checkCompanyNameExists(formData.company_name, exclude);
    if (exists) formRef.value?.validateField('company_name');
  } catch {
  }
};

const loadList = async () => {
  loading.value = true;
  try {
    const res = await listSspPartners({
      username: searchForm.username.trim() || undefined,
    });
    tableData.value = res?.list || [];
  } catch {
    tableData.value = [];
  } finally {
    loading.value = false;
  }
};

const resetSearch = () => {
  searchForm.username = '';
  void loadList();
};

const resetForm = () => {
  formData.login_account = '';
  formData.password = randomPwd();
  formData.ssp_name = '';
  formData.company_name = '';
  formData.timeout_threshold = '';
  formData.billing_rule = 1;
  formData.deduction_ratio = '';
  formData.deduction_time = '';
  editSspId.value = 0;
};

const openAddDrawer = () => {
  drawerMode.value = 'create';
  editingUserId.value = 0;
  editSspId.value = 0;
  initialEditSnapshot.value = null;
  resetForm();
  drawerVisible.value = true;
  void nextTick(() => {
    formRef.value?.clearValidate();
  });
};

const openEdit = (row: SspPartnerListItem) => {
  drawerMode.value = 'edit';
  editingUserId.value = row.user_id;
  editSspId.value = row.ssp_id || 0;
  formData.login_account = row.username;
  formData.password = row.initial_password_plain || '';
  formData.ssp_name = row.ssp_name || '';
  formData.company_name = row.company_name;
  formData.timeout_threshold = row.timeout_threshold ?? '';
  formData.billing_rule = row.billing_rule ?? 1;
  formData.deduction_ratio = row.deduction_ratio ?? '';
  formData.deduction_time = row.deduction_time || '';
  initialEditSnapshot.value = {
    login_account: row.username,
    password: row.initial_password_plain || '',
    ssp_name: row.ssp_name || '',
    company_name: row.company_name,
    timeout_threshold: normalizeTimeout(row.timeout_threshold ?? ''),
    billing_rule: row.billing_rule ?? 1,
    deduction_ratio: normalizeDeductionRatio(row.deduction_ratio ?? ''),
    deduction_time: row.deduction_time || '',
  };
  drawerVisible.value = true;
  void nextTick(() => {
    formRef.value?.clearValidate();
  });
};

const copyPwd = () => {
  if (copyTextExecCommand(formData.password ?? '')) {
    ElMessage.success('密码已复制到剪贴板');
  } else {
    ElMessage.error('复制失败，请手动复制');
  }
};

const regenPwd = () => {
  formData.password = randomPwd();
};

function getEditChangedFields(): string[] {
  const snapshot = initialEditSnapshot.value;
  if (!snapshot) return [];

  const fields: string[] = [];
  if (formData.login_account.trim() !== snapshot.login_account) {
    fields.push('login_account');
  }
  if (formData.ssp_name.trim() !== snapshot.ssp_name.trim()) {
    fields.push('ssp_name');
  }
  if (formData.company_name.trim() !== snapshot.company_name.trim()) {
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
  if (!formRef.value || !fields.length) return true;
  try {
    for (const field of fields) {
      await formRef.value.validateField(field);
    }
    return true;
  } catch {
    return false;
  }
}

function buildEditSubmitData(): UpdateSspPartnerBody {
  const snapshot = initialEditSnapshot.value;
  if (!snapshot) return {};

  const submitData: UpdateSspPartnerBody = {};
  const login = formData.login_account.trim();
  if (login !== snapshot.login_account) {
    submitData.username = login;
  }
  if (formData.password !== snapshot.password) {
    submitData.password = formData.password;
  }
  if (formData.ssp_name.trim() !== snapshot.ssp_name.trim()) {
    submitData.ssp_name = formData.ssp_name.trim();
  }
  if (formData.company_name.trim() !== snapshot.company_name.trim()) {
    submitData.company_name = formData.company_name.trim();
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
  return submitData;
}

const submitForm = async () => {
  if (!formRef.value) return;

  if (drawerMode.value === 'edit') {
    const changedFields = getEditChangedFields();
    const snapshot = initialEditSnapshot.value;
    const passwordChanged = snapshot && formData.password !== snapshot.password;
    if (!changedFields.length && !passwordChanged) {
      ElMessage.info('未检测到变更，无需提交');
      return;
    }
    const valid = await validateChangedFields(changedFields);
    if (!valid) return;

    const submitData = buildEditSubmitData();
    if (!Object.keys(submitData).length) {
      ElMessage.info('未检测到变更，无需提交');
      return;
    }

    submitting.value = true;
    try {
      await updateSspPartner(editingUserId.value, submitData);
      ElMessage.success('保存成功');
      drawerVisible.value = false;
      await loadList();
    } catch {
    } finally {
      submitting.value = false;
    }
    return;
  }

  await formRef.value.validate();
  const timeout =
    formData.timeout_threshold === '' || formData.timeout_threshold === undefined
      ? undefined
      : Number(formData.timeout_threshold);
  const ratio =
    formData.deduction_ratio === '' || formData.deduction_ratio === undefined
      ? undefined
      : Number(formData.deduction_ratio);
  submitting.value = true;
  try {
    const login = formData.login_account.trim();
    await createSspPartner({
      username: login,
      password: formData.password,
      ssp_name: formData.ssp_name.trim(),
      company_name: formData.company_name.trim(),
      timeout_threshold: timeout,
      billing_rule: formData.billing_rule,
      deduction_ratio: ratio,
      deduction_time: formData.deduction_time,
    });
    ElMessage.success('创建成功');
    drawerVisible.value = false;
    await loadList();
  } catch {
  } finally {
    submitting.value = false;
  }
};

void loadList();
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.adx-page {
  background: $bg-white;
  border-radius: $border-radius-xs;
}

.filter-area {
  padding: $spacing-xl;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
  align-items: center;

  .filter-controls {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-medium;

    .filter-form-item {
      width: 320px;
      margin-bottom: 0;
      :deep(.el-form-item__label) {
        padding-right: $spacing-xs;
        white-space: nowrap;
        font-weight: 600;
        font-size: 15px;
      }
      :deep(.el-form-item__content) {
        .filter-input {
          width: 100%;
        }
      }
    }
  }
}

.table-section {
  padding: $spacing-xl;
}

.drawer-form {
  padding-right: 8px;
}
.pwd-inline {
  display: flex;
  gap: 8px;
  width: 100%;
}
.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
  margin-top: 16px;
}
</style>
