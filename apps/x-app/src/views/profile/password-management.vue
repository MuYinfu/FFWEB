<template>
  <div class="password-management-container">
    <div class="page-header">
      <h2 class="page-title">密码管理</h2>
      <!--      <p class="page-description">修改您的登录密码，确保账号安全</p>-->
    </div>

    <div class="content-wrapper">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="password-form"
      >
        <el-form-item label="当前密码" prop="currentPassword">
          <el-input
            v-model="formData.currentPassword"
            type="password"
            placeholder="请输入当前密码"
            show-password
            autocomplete="current-password"
          />
        </el-form-item>

        <el-form-item label="新密码" prop="newPassword">
          <el-input
            v-model="formData.newPassword"
            type="password"
            placeholder="请输入新密码"
            show-password
            autocomplete="new-password"
          />
          <div class="password-tips">
            <div class="tip-item" :class="{ valid: passwordValidation.length }">
              <el-icon
                ><Check v-if="passwordValidation.length" /><Close v-else
              /></el-icon>
              密码长度至少8位
            </div>
            <div
              class="tip-item"
              :class="{ valid: passwordValidation.hasLetter }"
            >
              <el-icon
                ><Check v-if="passwordValidation.hasLetter" /><Close v-else
              /></el-icon>
              包含字母
            </div>
            <div
              class="tip-item"
              :class="{ valid: passwordValidation.hasNumber }"
            >
              <el-icon
                ><Check v-if="passwordValidation.hasNumber" /><Close v-else
              /></el-icon>
              包含数字
            </div>
            <div
              class="tip-item"
              :class="{ valid: passwordValidation.hasSpecial }"
            >
              <el-icon
                ><Check v-if="passwordValidation.hasSpecial" /><Close v-else
              /></el-icon>
              包含特殊字符
            </div>
          </div>
        </el-form-item>

        <el-form-item label="确认密码" prop="confirmPassword">
          <el-input
            v-model="formData.confirmPassword"
            type="password"
            placeholder="请再次输入新密码"
            show-password
            autocomplete="new-password"
          />
        </el-form-item>

        <el-form-item>
          <div class="form-actions">
            <el-button @click="resetForm">重置</el-button>
            <el-button
              type="primary"
              @click="changePassword"
              :loading="changing"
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
import { ref, reactive, computed, watch } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';
import { Check, Close } from '@element-plus/icons-vue';

interface PasswordFormData {
  currentPassword: string;
  newPassword: string;
  confirmPassword: string;
}

const formRef = ref<FormInstance>();
const changing = ref(false);

const formData = reactive<PasswordFormData>({
  currentPassword: '',
  newPassword: '',
  confirmPassword: '',
});

// 密码强度验证
const passwordValidation = computed(() => {
  const password = formData.newPassword;
  return {
    length: password.length >= 8,
    hasLetter: /[a-zA-Z]/.test(password),
    hasNumber: /\d/.test(password),
    hasSpecial: /[!@#$%^&*(),.?":{}|<>]/.test(password),
  };
});

const isPasswordValid = computed(() => {
  return Object.values(passwordValidation.value).every(Boolean);
});

// 自定义验证规则
const validateCurrentPassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (!value) {
    callback(new Error('请输入当前密码'));
  } else {
    callback();
  }
};

const validateNewPassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (!value) {
    callback(new Error('请输入新密码'));
  } else if (!isPasswordValid.value) {
    callback(new Error('密码不符合安全要求'));
  } else if (value === formData.currentPassword) {
    callback(new Error('新密码不能与当前密码相同'));
  } else {
    // 如果确认密码已输入，重新验证确认密码
    if (formData.confirmPassword) {
      formRef.value?.validateField('confirmPassword');
    }
    callback();
  }
};

const validateConfirmPassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (!value) {
    callback(new Error('请确认新密码'));
  } else if (value !== formData.newPassword) {
    callback(new Error('两次输入的密码不一致'));
  } else {
    callback();
  }
};

const rules: FormRules<PasswordFormData> = {
  currentPassword: [{ validator: validateCurrentPassword, trigger: 'blur' }],
  newPassword: [{ validator: validateNewPassword, trigger: 'blur' }],
  confirmPassword: [{ validator: validateConfirmPassword, trigger: 'blur' }],
};

// 监听新密码变化，实时验证确认密码
watch(
  () => formData.newPassword,
  () => {
    if (formData.confirmPassword) {
      formRef.value?.validateField('confirmPassword');
    }
  }
);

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

    // 模拟API调用
    await new Promise((resolve) => setTimeout(resolve, 1500));

    ElMessage.success('密码修改成功，请重新登录');
    resetForm();

    // 这里可以添加跳转到登录页的逻辑
    // router.push('/login');
  } catch (error) {
    ElMessage.error('密码修改失败，请检查当前密码是否正确');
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

  .page-description {
    color: $text-medium;
    margin: 0;
    font-size: 14px;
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

.password-tips {
  margin-top: $spacing-small;

  .tip-item {
    @include display-flex;
    align-items: center;
    gap: $spacing-tiny;
    font-size: 12px;
    color: $text-light;
    margin-bottom: $spacing-tiny;

    &.valid {
      color: $color-success;
    }

    .el-icon {
      font-size: 14px;
    }
  }
}

.form-actions {
  @include display-flex;
  gap: $spacing-medium;

  .el-button {
    min-width: 80px;
  }
}

// 响应式设计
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
