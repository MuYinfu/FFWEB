<template>
  <auth-background>
    <div class="reset-password-page">
      <div class="reset-password-container">
        <!-- 重置密码表单 -->
        <div class="form-section">
          <div class="form-header">
            <h2 class="form-title">找回密码</h2>
            <div class="tips-info" v-if="currentStep === 2">邮箱验证码已发送，请至邮箱查收</div>
          </div>

          <!-- 步骤一：输入邮箱 -->
          <div v-if="currentStep === 1" class="step-content">
            <el-form
              :model="emailForm"
              ref="emailFormRef"
              class="reset-form"
              :rules="emailRules"
            >
              <el-form-item prop="email">
                <el-input
                  v-model="emailForm.email"
                  placeholder="请输入注册邮箱"
                  size="large"
                  maxlength="30"
                />
              </el-form-item>

              <el-button
                type="primary"
                @click="sendResetCode"
                :disabled="!emailForm.email"
                size="large"
                class="submit-button"
                :loading="sending"
              >
                下一步
              </el-button>
            </el-form>

            <div class="register-section">
              <span>还没有账户？</span>
              <a
                href="javascript:void(0)"
                class="register-link"
                @click="toRegister"
                >立即注册</a
              >
            </div>
          </div>

          <!-- 步骤二：验证邮箱和设置新密码 -->
          <div v-if="currentStep === 2" class="step-content">
            <el-form
              :model="resetForm"
              ref="resetFormRef"
              class="reset-form"
              :rules="resetRules"
            >
              <el-form-item prop="email">
                <el-input
                  class="disabled-input"
                  v-model="emailForm.email"
                  placeholder="请输入邮箱"
                  size="large"
                  maxlength="30"
                  disabled
                />
              </el-form-item>
              <el-form-item prop="captcha">
                <el-input
                  v-model="resetForm.captcha"
                  placeholder="请输入邮箱验证码"
                  size="large"
                  maxlength="6"
                >
                  <template #append>
                    <el-button
                      :disabled="captchaSent"
                      @click="resendCaptcha"
                      class="captcha-btn"
                      type="primary"
                      :loading="captchaSending"
                    >
                      {{ captchaSending ? '' : ((captchaSent ? `${countdown}s` : '重新发送')) }}
                    </el-button>
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item prop="password">
                <el-tooltip placement="right" effect="light" trigger="hover">
                  <template #content>
                    <div class="password-tooltip-content">
                      <p
                        v-for="tip in passwordRulesTips"
                        :key="`reset-password-tip-${tip}`"
                      >
                        - {{ tip }}
                      </p>
                    </div>
                  </template>
                  <el-input
                    v-model="resetForm.password"
                    type="password"
                    placeholder="请输入新密码"
                    size="large"
                    show-password
                    maxlength="20"
                  />
                </el-tooltip>
              </el-form-item>

              <el-form-item prop="confirmPassword">
                <el-tooltip placement="right" effect="light" trigger="hover">
                  <template #content>
                    <div class="password-tooltip-content">
                      <p
                        v-for="tip in passwordRulesTips"
                        :key="`reset-confirm-password-tip-${tip}`"
                      >
                        - {{ tip }}
                      </p>
                    </div>
                  </template>
                  <el-input
                    v-model="resetForm.confirmPassword"
                    type="password"
                    placeholder="请再次输入新密码"
                    size="large"
                    show-password
                    maxlength="20"
                  />
                </el-tooltip>
              </el-form-item>

              <el-button
                type="primary"
                @click="resetPassword"
                :disabled="!canReset"
                size="large"
                class="submit-button"
                :loading="resetting"
              >
                确认
              </el-button>
            </el-form>

            <div class="register-section">
              <span>还没有账户？</span>
              <a
                href="javascript:void(0)"
                class="register-link"
                @click="toRegister"
                >立即注册</a
              >
            </div>
          </div>
        </div>
      </div>
    </div>
  </auth-background>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import {
  checkEmailRegistration,
  sendVerificationCode,
  resetPassword as resetPasswordApi,
} from '@/api';

const router = useRouter();

// 当前步骤
const currentStep = ref(1);

// 邮箱表单
const emailForm = ref({
  email: '',
});

// 重置密码表单
const resetForm = ref({
  captcha: '',
  password: '',
  confirmPassword: '',
});

const emailFormRef = ref();
const resetFormRef = ref();
const sending = ref(false);
const resetting = ref(false);
const captchaSent = ref(false);
const captchaSending = ref(false);
const countdown = ref(60);

const passwordRulesTips = [
  '8-20个字符，不可包含用户名',
  '只能包含大小写字母、数字以及标点符号（空格除外）',
  '字母、数字、标点符号，至少包含2种',
];

const validateEmailRegistered = async (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const email = (value || '').trim();
  if (!email) {
    callback();
    return;
  }
  try {
    const resp = await checkEmailRegistration(email);
    if (!resp?.registered) {
      callback(new Error('当前邮箱尚未注册'));
      return;
    }
    if (resp.status !== undefined && resp.status !== 1) {
      callback(new Error('账号已禁用'));
      return;
    }
    callback();
  } catch {
    callback(new Error('邮箱校验失败，请稍后重试'));
  }
};

// 邮箱验证规则
const emailRules = {
  email: [
    { required: true, message: '请输入注册邮箱', trigger: 'blur' },
    { type: 'email', message: '请确认邮箱格式是否正确', trigger: 'blur' },
    { validator: validateEmailRegistered, trigger: 'blur' },
  ],
};

// 验证密码
const validatePassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (value === '') {
    callback(new Error('请输入新密码'));
    return;
  }

  // 长度校验：8-20个字符
  if (value.length < 8 || value.length > 20) {
    callback(new Error('密码长度必须为8-20个字符'));
    return;
  }

  // 不能包含用户名（这里使用邮箱前缀作为用户名）
  const username = emailForm.value.email.split('@')[0];
  if (username && value.toLowerCase().includes(username.toLowerCase())) {
    callback(new Error('密码不能包含用户名'));
    return;
  }

  // 只能包含大小写字母、数字以及标点符号（空格除外）
  const validCharsRegex = /^[a-zA-Z0-9\p{P}]+$/u;
  if (!validCharsRegex.test(value)) {
    callback(new Error('密码只能包含大小写字母、数字以及标点符号'));
    return;
  }

  // 至少包含2种字符类型
  let typeCount = 0;
  if (/[a-z]/.test(value)) typeCount++; // 小写字母
  if (/[A-Z]/.test(value)) typeCount++; // 大写字母
  if (/[0-9]/.test(value)) typeCount++; // 数字
  if (/[\p{P}]/u.test(value)) typeCount++; // 标点符号

  if (typeCount < 2) {
    callback(new Error('密码至少包含字母、数字、标点符号中的2种'));
    return;
  }

  callback();
};

// 验证确认密码
const validateConfirmPassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (value === '') {
    callback(new Error('请再次输入密码'));
  } else if (value !== resetForm.value.password) {
    callback(new Error('请确认两次输入的密码是否一致'));
  } else {
    callback();
  }
};

// 重置密码验证规则
const resetRules = {
  captcha: [
    { required: true, message: '请输入验证码', trigger: 'blur' },
    {
      pattern: /^[A-Za-z0-9]{6}$/,
      message: '验证码为6位字母或数字',
      trigger: 'blur',
    },
  ],
  password: [
    { required: true, message: '请输入新密码', trigger: 'blur' },
    { validator: validatePassword, trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
};

// 计算是否可以重置密码
const canReset = computed(() => {
  return (
    resetForm.value.captcha &&
    resetForm.value.password &&
    resetForm.value.confirmPassword &&
    resetForm.value.password === resetForm.value.confirmPassword
  );
});

// 发送重置验证码
const sendResetCode = async () => {
  if (!emailFormRef.value) return;

  try {
    await emailFormRef.value.validateField('email');
    sending.value = true;

    // 调用发送验证码的API
    await sendVerificationCode(emailForm.value.email, 'reset_password');

    sending.value = false;
    currentStep.value = 2;
    startCountdown();
    ElMessage.success('验证码已发送到您的邮箱');
  } catch (error) {
    sending.value = false;
    console.log('表单验证失败:', error);
  }
};

// 重新发送验证码
const resendCaptcha = async () => {
  await sendVerificationCode(emailForm.value.email, 'reset_password')
    .then(() => {
      startCountdown();
      ElMessage.success('验证码已重新发送');
    })
    .finally(() => {
      captchaSending.value = false;
    });
};

// 开始倒计时
const startCountdown = () => {
  captchaSent.value = true;
  countdown.value = 60;
  const timer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      clearInterval(timer);
      captchaSent.value = false;
    }
  }, 1000);
};

// 重置密码
const resetPassword = async () => {
  if (!resetFormRef.value) return;

  await resetFormRef.value.validate((valid: boolean) => {
    if (valid) {
      resetting.value = true;
      resetPasswordApi({
        email: emailForm.value.email,
        email_code: resetForm.value.captcha,
        new_password: resetForm.value.password,
      })
        .then(() => {
          resetting.value = false;
          ElMessage.success('密码重置成功！');
          router.push('/login');
        })
        .catch(() => {
          resetting.value = false;
        });
    }
  });
};

// 跳转到注册页面
const toRegister = () => {
  router.push('/register');
};
</script>

<style scoped lang="scss">
.reset-password-page {
  min-height: 100vh;
  @include flex-center-all;
  padding: 20px;
  position: relative;
  box-sizing: border-box;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: url('data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 100 100"><defs><pattern id="grain" width="100" height="100" patternUnits="userSpaceOnUse"><circle cx="50" cy="50" r="0.5" fill="%23ffffff" opacity="0.1"/></pattern></defs><rect width="100" height="100" fill="url(%23grain)"/></svg>')
      repeat;
    pointer-events: none;
  }
}

.reset-password-container {
  width: 100%;
  max-width: $container-max-width;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: $border-radius-large;
  box-shadow:
    0 25px 50px rgba(0, 0, 0, 0.15),
    0 0 0 1px rgba(255, 255, 255, 0.2);
  overflow: hidden;
  position: relative;
  z-index: 1;
  animation: fadeInUp 0.6s ease-out;
}

.form-section {
  padding: $spacing-xxl;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 32px;
}

.form-title {
  font-size: 24px;
  font-weight: 600;
  color: $text-dark;
  margin: 0;
  position: relative;
  text-align: center;

  &::after {
    content: '';
    position: absolute;
    bottom: -12px;
    left: 0;
    right: 0;
    margin: 0 auto;
    width: 60px;
    height: 3px;
    background-color: $primary-color;
    border-radius: 2px;
  }
}

.tips-info {
  font-size: 15px;
  color: $text-medium;
  margin: 0;
}

.back-link {
  .link {
    font-size: 14px;
    color: $primary-text-color;
    text-decoration: none;
    font-weight: 500;
    transition: all 0.2s;
    position: relative;

    &::after {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 0;
      height: 2px;
      background: $primary-color;
      transition: width 0.3s ease;
    }

    &:hover {
      color: $primary-dark;

      &::after {
        width: 100%;
      }
    }
  }
}

.step-content {
  animation: fadeInUp 0.6s ease-out;
}

.step-info {
  text-align: center;
  margin-bottom: $spacing-xl;
  padding: 20px;
  background: $info-bg;
  border-radius: $border-radius-small;
  border: 1px solid $info-border;
}

.info-text {
  font-size: 14px;
  color: $text-medium;
  margin: 0 0 $spacing-small 0;
}

.email-display {
  font-size: 16px;
  color: $primary-color;
  font-weight: 600;
  margin: 0;
}

:deep(.el-input__wrapper) {
    border: 1px solid $border-color;
    box-shadow: none;
    padding: $spacing-small 10px;
    background: $bg-white;
    @include transition-smooth;

    &:hover {
      border-color: $primary-color;
      box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
      transform: translateY(-1px);
    }

    &.is-focus {
      border-color: $primary-color;
      box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
      transform: translateY(-1px);
    }
  }

.reset-form {
  :deep(.el-form-item) {
    margin-bottom: $spacing-large;
    animation: fadeInUp 0.6s ease-out;
    animation-fill-mode: both;

    &:nth-child(1) {
      animation-delay: 0.1s;
    }
    &:nth-child(2) {
      animation-delay: 0.2s;
    }
    &:nth-child(3) {
      animation-delay: 0.3s;
    }

    &.is-error {
      .el-input__wrapper {
        border-color: $error-color;

        &:hover {
          border-color: $error-color;
          box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
        }
      }
    }

    &.is-disabled {
      .el-input__wrapper {
        background: $bg-disabled !important;
        color: $text-disabled !important;
        cursor: not-allowed !important;
      }
    }
  }


  :deep(.el-input__inner) {
    font-size: 16px;
    color: $text-dark;
    font-weight: 500;

    &::placeholder {
      color: $text-placeholder;
      font-weight: 400;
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

.captcha-btn {
  width: 102px;
  border-radius: 0;
  border: none;
  background: $primary-color;
  color: white;
  font-size: 14px;
  padding: 0 $spacing-medium;
  height: 100%;
  transition: all 0.3s;

  &:hover:not(:disabled) {
    background: $primary-dark;
  }

  &:disabled {
    background: $bg-disabled;
    color: $text-disabled;
  }
}

.submit-button {
  width: 100%;
  height: 52px;
  border-radius: $border-radius-small;
  font-size: 16px;
  font-weight: 600;
  @include gradient-primary;
  border: none;
  color: white;
  @include transition-smooth;
  position: relative;
  overflow: hidden;
  margin-top: $spacing-small;
  animation: fadeInUp 0.6s ease-out 0.4s both;

  &::before {
    content: '';
    position: absolute;
    top: 0;
    left: -100%;
    width: 100%;
    height: 100%;
    background: linear-gradient(
      90deg,
      transparent,
      rgba(255, 255, 255, 0.2),
      transparent
    );
    transition: left 0.5s;
  }

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow:
      0 12px 24px rgba(102, 126, 234, 0.4),
      0 0 0 1px rgba(255, 255, 255, 0.1);

    &::before {
      left: 100%;
    }
  }

  &:active:not(:disabled) {
    transform: translateY(0);
  }

  &:disabled {
    background: $bg-disabled;
    color: $text-disabled;
    cursor: not-allowed;
    transform: none;
    box-shadow: none;
  }
}

.register-section {
  text-align: center;
  font-size: 15px;
  color: $text-light;
  padding-top: $spacing-large;
  animation: fadeInUp 0.6s ease-out 0.5s both;
}

.register-link {
  color: $primary-text-color;
  text-decoration: none;
  font-weight: 600;
  margin-left: $spacing-xs;
  transition: all 0.2s;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: -2px;
    left: 0;
    width: 0;
    height: 2px;
    background: $primary-color;
    transition: width 0.3s ease;
  }

  &:hover {
    color: $primary-dark;

    &::after {
      width: 100%;
    }
  }
}

// 响应式设计
@include mobile-auth {
  .reset-password-page {
    padding: 15px;
  }

  .reset-password-container {
    max-width: 100%;
    border-radius: $border-radius-medium;
  }

  .form-section {
    padding: $spacing-large;
  }

  .form-title {
    font-size: 20px;
  }

  .reset-form :deep(.el-input__wrapper) {
    padding: 7px $spacing-small;
  }

  .form-header {
    flex-direction: column;
    align-items: flex-start;
    gap: $spacing-medium;
  }
}

// 动画效果
@keyframes fadeInUp {
  from {
    opacity: 0;
    transform: translateY(30px);
  }
  to {
    opacity: 1;
    transform: translateY(0);
  }
}
</style>
