<template>
  <auth-background>
    <div class="register-page">
      <div class="register-container">
        <!-- 注册表单 -->
        <div class="form-section">
          <div class="form-header">
            <h2 class="form-title">注册账号</h2>
            <div class="login-link">
              <span>已有账户？</span>
              <a href="javascript:void(0)" class="link" @click="toLogin"
                >登录</a
              >
            </div>
          </div>

          <el-form
            :model="form"
            ref="formRef"
            class="register-form"
            :rules="rules"
          >
            <el-form-item prop="company">
              <el-input
                v-model="form.company"
                placeholder="请输入公司全称"
                size="large"
                maxlength="30"
              />
            </el-form-item>

            <el-form-item prop="email">
              <el-input
                v-model="form.email"
                placeholder="请输入注册邮箱"
                size="large"
                maxlength="30"
              />
            </el-form-item>

            <el-form-item prop="phone">
              <el-input
                v-model="form.phone"
                placeholder="请输入手机号"
                size="large"
                maxlength="11"
                @input="onPhoneInput"
                autocomplete="off"
                clearable
              >
                <template #prepend> +86 </template>
              </el-input>
            </el-form-item>

            <el-form-item prop="password">
              <el-tooltip placement="right" effect="light" trigger="hover">
                <template #content>
                  <div class="password-tooltip-content">
                    <p
                      v-for="tip in passwordRulesTips"
                      :key="`password-tip-${tip}`"
                    >
                      - {{ tip }}
                    </p>
                  </div>
                </template>
                <el-input
                  v-model="form.password"
                  type="password"
                  placeholder="请输入密码"
                  size="large"
                  show-password
                  autocomplete="off"
                  maxlength="20"
                  clearable
                />
              </el-tooltip>
            </el-form-item>

            <el-form-item prop="confirmPassword">
              <el-tooltip placement="right" effect="light" trigger="hover">
                <template #content>
                  <div class="password-tooltip-content">
                    <p
                      v-for="tip in passwordRulesTips"
                      :key="`confirm-password-tip-${tip}`"
                    >
                      - {{ tip }}
                    </p>
                  </div>
                </template>
                <el-input
                  v-model="form.confirmPassword"
                  type="password"
                  placeholder="请再次输入密码"
                  size="large"
                  show-password
                  autocomplete="off"
                  maxlength="20"
                  clearable
                />
              </el-tooltip>
            </el-form-item>

            <el-form-item prop="captcha">
              <el-input
                v-model="form.captcha"
                placeholder="请输入邮箱验证码"
                size="large"
                maxlength="6"
              >
                <template #append>
                  <el-button
                    :disabled="captchaSent || !form.email"
                    @click="sendCaptcha"
                    class="captcha-btn"
                    type="primary"
                    :loading="captchaSending"
                  >
                    {{ captchaSending ? '' : (captchaSent ? `${countdown}s` : '发送验证码') }}
                  </el-button>
                </template>
              </el-input>
            </el-form-item>

            <div class="agreement">
              <el-checkbox v-model="form.agree" class="agree-checkbox">
                我已阅读并同意智讯蜂巢
                <a
                  href="javascript:void(0)"
                  class="link"
                  @click="toPrivacy('userAgreement')"
                  >服务条款</a
                >
                及
                <a
                  href="javascript:void(0)"
                  class="link"
                  @click="toPrivacy('privacyPolicy')"
                  >隐私政策</a
                >
              </el-checkbox>
            </div>

            <el-button
              type="primary"
              @click="onRegister"
              :disabled="!canRegister"
              size="large"
              class="register-button"
            >
              确认
            </el-button>
          </el-form>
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
  sendVerificationCode,
  register,
  checkCompanyRegistration,
  checkEmailRegistration,
} from '@/api';
import type { RegisterFormData } from '@/types/user';
import {
  isValidMainlandMobile,
  MAINLAND_MOBILE_INVALID_MESSAGE,
} from '@/utils/phone-cn';

const router = useRouter();
const formRef = ref();
const form = ref<RegisterFormData>({
  company: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  captcha: '',
  agree: false
});

const captchaSent = ref(false);
const captchaSending = ref(false);
const countdown = ref(60);
let timer: number | undefined;

const passwordRulesTips = [
  '8-20个字符，不可包含用户名',
  '只能包含大小写字母、数字以及标点符号（空格除外）',
  '字母、数字、标点符号，至少包含2种',
];

const validateCompanyRegistration = async (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const companyName = value.trim();
  if (!companyName) {
    callback();
    return;
  }
  try {
    const resp = await checkCompanyRegistration(companyName);
    if (resp?.registered) {
      const adminEmail = resp.admin_email || '管理员邮箱';
      callback(
        new Error(
          `“${companyName}”已注册本平台，请联系管理员${adminEmail}进行授权`
        )
      );
      return;
    }
    callback();
  } catch {
    // 校验接口失败时不阻塞注册，避免网络抖动影响提交流程。
    callback();
  }
};

const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const validateEmailRegistration = async (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const email = value.trim();
  if (!email) {
    callback(new Error('请输入注册邮箱'));
    return;
  }
  if (!emailPattern.test(email)) {
    callback(new Error('请确认邮箱格式是否正确'));
    return;
  }
  try {
    const resp = await checkEmailRegistration(email);
    if (resp?.registered) {
      callback(new Error('该邮箱已被使用，请确认后重新输入'));
      return;
    }
    callback();
  } catch {
    // 校验接口失败时不阻塞注册，避免偶发网络问题影响流程。
    callback();
  }
};

// 验证密码
const validatePassword = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (value === '') {
    callback(new Error('请输入密码'));
    return;
  }

  // 长度校验：8-20个字符
  if (value.length < 8 || value.length > 20) {
    callback(new Error('密码长度必须为8-20个字符'));
    return;
  }

  // 不能包含用户名（这里使用邮箱前缀作为用户名）
  const username = form.value.email.split('@')[0];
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
  } else if (value !== form.value.password) {
    callback(new Error('请确认两次输入的密码是否一致'));
  } else {
    callback();
  }
};

const validateMainlandPhone = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const phone = (value || '').trim();
  if (!phone) {
    callback();
    return;
  }
  if (!isValidMainlandMobile(phone)) {
    callback(new Error(MAINLAND_MOBILE_INVALID_MESSAGE));
    return;
  }
  callback();
};

// 表单验证规则
const rules = {
  company: [
    { required: true, message: '请输入公司全称', trigger: 'blur' },
    { validator: validateCompanyRegistration, trigger: 'blur' },
  ],
  email: [
    { validator: validateEmailRegistration, trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入手机号', trigger: 'blur' },
    { validator: validateMainlandPhone, trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { validator: validatePassword, trigger: 'blur' },
  ],
  confirmPassword: [
    { required: true, message: '请再次输入密码', trigger: 'blur' },
    { validator: validateConfirmPassword, trigger: 'blur' },
  ],
  captcha: [
    { required: true, message: '请输入邮箱验证码', trigger: 'blur' },
    {
      pattern: /^[A-Za-z0-9]{6}$/,
      message: '验证码为6位字母或数字',
      trigger: 'blur',
    },
  ],
};

const onPhoneInput = (value: string) => {
  form.value.phone = value.replace(/\D/g, '').slice(0, 11);
};

// 计算是否可以注册
const canRegister = computed(() => {
  return (
    form.value.company &&
    form.value.email &&
    form.value.phone &&
    form.value.password &&
    form.value.confirmPassword &&
    form.value.captcha &&
    form.value.agree
  );
});

const sendCaptcha = async () => {
  if (!formRef.value) return;

  try {
    // 只验证邮箱字段
    await formRef.value.validateField('email');
  } catch (_error) {
    ElMessage.warning('请先输入正确的注册邮箱');
    return;
  }

  captchaSending.value = true;

  // 调用发送验证码的API
  sendVerificationCode(form.value.email, 'register')
    .then(() => {
      captchaSent.value = true;
      countdown.value = 60;
      timer = setInterval(() => {
        countdown.value--;
        if (countdown.value <= 0) {
          captchaSent.value = false;
          clearInterval(timer);
        }
      }, 1000);
      ElMessage.success('验证码已发送');
    })
    .catch(() => {
      /* 错误提示由 http 拦截器统一处理 */
    })
    .finally(() => {
      captchaSending.value = false;
    });
};

const onRegister = async () => {
  if (!formRef.value) return;
  formRef.value.validate(async (valid: boolean) => {
    if (valid) {
      await register({
        user_info: {
          company_name: form.value.company,
          email: form.value.email,
          phone_number: parseInt(form.value.phone),
          password: form.value.password,
          email_code: form.value.captcha,
          agree: form.value.agree ? 1 : 0,
        },
      }).then(() => {
        ElMessage.success('注册成功！');
        router.push('/login');
      });
    }
  });
};

const toLogin = () => {
  router.push('/login');
};

const toPrivacy = (tag: string = 'userAgreement') => {
  window.open(
    `https://www.adloop.cn/website/privacy.html?tag=${tag}`,
    '_blank'
  );
};
</script>

<style scoped lang="scss">
.register-page {
  min-height: 100vh;
  @include flex-center-all;
  padding: 20px;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;
}

.register-container {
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

@keyframes shimmer {
  0%,
  100% {
    background-position: 200% 0;
  }
  50% {
    background-position: -200% 0;
  }
}

.form-section {
  padding: $spacing-xl;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $spacing-xxl;
  text-align: left;
}

.form-title {
  font-size: 24px;
  font-weight: 600;
  color: $text-dark;
  margin: 0;
  position: relative;

  &::after {
    content: '';
    position: absolute;
    bottom: -12px;
    left: 50%;
    transform: translateX(-50%);
    width: 60px;
    height: 3px;
    background: $primary-color;
    border-radius: 2px;
  }
}

.login-link {
  font-size: 14px;
  color: $text-light;

  .link {
    color: $primary-text-color;
    text-decoration: none;
    font-weight: 500;
    position: relative;
    transition: all 0.3s ease;

    &::after {
      content: '';
      position: absolute;
      bottom: -2px;
      left: 0;
      width: 0;
      height: 2px;
      @include gradient-primary;
      transition: width 0.3s ease;
    }

    &:hover::after {
      width: 100%;
    }
  }
}

.register-form {
  :deep(.el-form-item) {
    margin-bottom: $spacing-large;
    animation: fadeInUp 0.6s ease-out;
    animation-fill-mode: both;

    @for $i from 1 through 6 {
      &:nth-child(#{$i}) {
        animation-delay: #{$i * 0.1}s;
      }
    }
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

  :deep(.el-form-item.is-error .el-input__wrapper) {
    border-color: $error-color;

    &:hover {
      border-color: $error-color;
      box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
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

.register-button {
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
  animation: fadeInUp 0.6s ease-out 0.7s both;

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
.captcha-btn{
  width: 102px;
  text-align: center;
}

.agreement {
  margin-bottom: $spacing-medium;
  text-align: left;
  animation: fadeInUp 0.6s ease-out 0.8s both;
}

.agree-checkbox {
  color: $text-light;
  font-size: 14px;
  line-height: 1.5;

  :deep(.el-checkbox__input) {
    transform: scale(1.1);
  }

  :deep(.el-checkbox__inner) {
    border-radius: $border-radius-xxs;
    border-width: 2px;
    border-color: $border-light;
    background: rgba(255, 255, 255, 0.8);
    transition: all 0.3s ease;

    &:hover {
      border-color: $primary-color;
    }
  }

  :deep(.el-checkbox__input.is-checked .el-checkbox__inner) {
    @include gradient-primary;
    border-color: $primary-color;
  }

  :deep(.el-checkbox__label) {
    font-size: 14px;
    color: $text-medium;
    line-height: 1.6;
    font-weight: 500;
    margin-left: $spacing-small;
  }

  .link {
    color: $primary-text-color;
    text-decoration: none;
    font-weight: 500;
    transition: color 0.2s;

    &:hover {
      color: $primary-dark;
      text-decoration: underline;
    }
  }
}

// 响应式设计
@include mobile-auth {
  .register-page {
    padding: 15px;
  }

  .register-container {
    max-width: 100%;
    border-radius: $border-radius-medium;
  }

  .form-section {
    padding: $spacing-large;
  }

  .form-header {
    flex-direction: column;
    gap: $spacing-medium;
    text-align: center;
  }

  .form-title {
    font-size: 20px;
  }

  .register-form :deep(.el-input__wrapper) {
    padding: 7px $spacing-small;
  }

  .register-button {
    height: 48px;
    font-size: 16px;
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
