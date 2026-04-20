<template>
  <div class="password-management-container">
    <div class="page-header">
      <h2 class="page-title">密码管理</h2>
    </div>

    <div class="content-wrapper">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="password-form"
      >
        <el-form-item label="当前密码" prop="currentPassword" required>
          <el-input
            v-model="formData.currentPassword"
            type="password"
            placeholder="请输入当前密码"
            show-password
            autocomplete="current-password"
            maxlength="20"
            clearable
          />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword" required>
          <el-tooltip placement="right" effect="light" trigger="hover">
            <template #content>
              <div class="password-tooltip-content">
                <p
                  v-for="tip in passwordRulesTips"
                  :key="`new-tip-${tip}`"
                >
                  - {{ tip }}
                </p>
              </div>
            </template>
            <el-input
              v-model="formData.newPassword"
              type="password"
              placeholder="请输入新密码（8-20位）"
              show-password
              autocomplete="new-password"
              maxlength="20"
              clearable
            />
          </el-tooltip>
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword" required>
          <el-tooltip placement="right" effect="light" trigger="hover">
            <template #content>
              <div class="password-tooltip-content">
                <p
                  v-for="tip in passwordRulesTips"
                  :key="`confirm-tip-${tip}`"
                >
                  - {{ tip }}
                </p>
              </div>
            </template>
            <el-input
              v-model="formData.confirmPassword"
              type="password"
              placeholder="请确认新密码（8-20位）"
              show-password
              autocomplete="new-password"
              maxlength="20"
              clearable
            />
          </el-tooltip>
        </el-form-item>

        <el-form-item>
          <div class="form-actions">
            <el-button @click="resetForm">重置</el-button>
            <el-button
              type="primary"
              :loading="changing"
              @click="changePassword"
            >
              修改密码
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, watch, onMounted } from 'vue';
import {
  ElMessage,
  type FormInstance,
  type FormRules,
} from 'element-plus';
import { useAuth } from '@/composables/useAuth';
import {
  getPortalProfile,
  verifyPortalCurrentPassword,
  changePortalPassword,
} from '@/api';

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const { logout } = useAuth();
const formRef = ref<FormInstance>();
const changing = ref(false);
const userEmail = ref('');

const passwordRulesTips = [
  '8-20个字符，不可包含用户名',
  '只能包含大小写字母、数字以及标点符号（空格除外）',
  '字母、数字、标点符号，至少包含2种',
];

const formData = reactive<PasswordFormData>({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

/** 与 ad_admin ValidatePortalNewPassword 对齐（Unicode 长度、字符集、至少 2 类） */
function validatePortalNewPassword(
  password: string,
  email: string
): string | null {
  const p = password.trim();
  const n = [...p].length;
  if (n < 8 || n > 20) {
    return '密码长度为8-20个字符，且不可包含用户名！';
  }
  const em = email.trim();
  const at = em.indexOf('@');
  if (at > 0) {
    const prefix = em.slice(0, at).toLowerCase();
    if (prefix && p.toLowerCase().includes(prefix)) {
      return '密码不能包含用户名';
    }
  }
  let hasLower = false;
  let hasUpper = false;
  let hasDigit = false;
  let hasPunct = false;
  for (const ch of p) {
    if (/\s/.test(ch)) {
      return '只能包含大小写字母、数字以及标点符号（空格除外）';
    }
    if (ch >= 'a' && ch <= 'z') hasLower = true;
    else if (ch >= 'A' && ch <= 'Z') hasUpper = true;
    else if (ch >= '0' && ch <= '9') hasDigit = true;
    else if (/[\p{P}]/u.test(ch)) hasPunct = true;
    else return '只能包含大小写字母、数字以及标点符号（空格除外）';
  }
  const tc = [hasLower, hasUpper, hasDigit, hasPunct].filter(Boolean).length;
  if (tc < 2) {
    return '密码至少包含字母、数字、标点符号中的2种';
  }
  return null;
}

const validateCurrentPassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const v = (value ?? '').trim();
  if (!v) {
    callback(new Error('密码不能为空！'));
    return;
  }
  verifyPortalCurrentPassword(v)
    .then(({ valid }) => {
      if (!valid) {
        callback(new Error('当前密码不正确！'));
      } else {
        callback();
      }
    })
    .catch(() => {
      callback(new Error('校验失败，请稍后重试'));
    });
};

const validateNewPassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const v = value ?? '';
  const err = validatePortalNewPassword(v, userEmail.value);
  if (err) {
    callback(new Error(err));
    return;
  }
  if (v.trim() === (formData.currentPassword ?? '').trim()) {
    callback(new Error('新密码不能与当前密码相同'));
    return;
  }
  if (formData.confirmPassword) {
    formRef.value?.validateField('confirmPassword');
  }
  callback();
};

const validateConfirmPassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const v = (value ?? '').trim();
  if (!v) {
    callback(new Error('请再次输入新密码'));
    return;
  }
  if (v !== formData.newPassword.trim()) {
    callback(new Error('请确认两次输入的密码是否一致'));
    return;
  }
  const err = validatePortalNewPassword(formData.newPassword, userEmail.value);
  if (err) {
    callback(new Error(err));
    return;
  }
  callback();
};

const rules: FormRules<PasswordFormData> = {
  currentPassword: [
    { required: true, message: '请输入当前密码', trigger: 'blur' },
    { validator: validateCurrentPassword, trigger: 'blur' },
  ],
  newPassword: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { validator: validateNewPassword, trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入新密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
};

watch(
  () => formData.newPassword,
  () => {
    if (formData.confirmPassword) {
      formRef.value?.validateField('confirmPassword');
    }
  }
);

watch(
  () => formData.currentPassword,
  () => {
    if (formData.newPassword) {
      formRef.value?.validateField('newPassword');
    }
  }
);

onMounted(() => {
  getPortalProfile()
    .then((p) => {
      userEmail.value = p.email ?? '';
    })
    .catch(() => {
      /* 错误由拦截器处理；邮箱为空时新密码规则仍可做长度与字符集校验 */
    });
});

const resetForm = () => {
  formRef.value?.resetFields();
  Object.assign(formData, {
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
};

const changePassword = async () => {
  if (!formRef.value) return;
  try {
    await formRef.value.validate();
    changing.value = true;
    await changePortalPassword({
      old_password: formData.currentPassword.trim(),
      new_password: formData.newPassword.trim(),
    });
    ElMessage.success('密码修改成功');
    resetForm();
    await logout(true);
  } catch {
    /* 校验失败或接口错误：校验无 message；接口由 http 提示 */
  } finally {
    changing.value = false;
  }
};
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.password-management-container {
  padding: $spacing-xl;
  max-width: 800px;
  background: $bg-white;
  border-radius: $border-radius-xs;
  box-shadow: $shadow-light;
}

.page-header {
  margin-bottom: $spacing-xxxl;

  .page-title {
    font-size: 24px;
    font-weight: 600;
    color: $text-dark;
    margin: 0 0 $spacing-small 0;
  }
}

.content-wrapper {
  margin-bottom: $spacing-xl;
}

.password-form {
  .el-form-item {
    margin-bottom: $spacing-xl;

    :deep(.el-form-item__label) {
      font-weight: 500;
      color: $text-dark;
    }

    :deep(.el-input__wrapper) {
      border-radius: $border-radius-tiny;
    }
  }
}

.password-tooltip-content {
  p {
    margin: 0;
    line-height: 1.6;
    white-space: nowrap;
  }
}

.form-actions {
  @include display-flex;
  gap: $spacing-medium;

  .el-button {
    min-width: 80px;
  }
}

@include mobile {
  .password-management-container {
    padding: $spacing-large;
  }

  .content-wrapper {
    padding: $spacing-large;
  }

  .password-form {
    :deep(.el-form-item__label) {
      width: 100px !important;
    }
  }
}
</style>
