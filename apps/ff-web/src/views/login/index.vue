<template>
  <auth-background>
    <div class="login-page">
      <div class="login-container">
        <!-- 登录表单 -->
        <div class="form-section">
          <div class="login-mode-tabs" role="tablist" aria-label="登录方式">
            <h2 
              class="form-title"
              :aria-selected="loginMode === 'email'"
              :class="['login-mode-tab', { active: loginMode === 'email' }]"
              @click="setLoginMode('email')"
            >邮箱登录</h2>
            <h2 
              class="form-title"
              :aria-selected="loginMode === 'account'"
              :class="['login-mode-tab', { active: loginMode === 'account' }]"
              @click="setLoginMode('account')"
            >账密登录</h2>
          </div>

          <el-form
            :model="form"
            ref="formRef"
            class="login-form"
            :rules="rules"
            autocomplete="off"
          >
            <el-form-item v-show="loginMode === 'email'" prop="email">
              <el-input
                v-model="form.email"
                placeholder="请输入注册邮箱"
                size="large"
                maxlength="30"
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
              />
            </el-form-item>

            <el-form-item v-show="loginMode === 'account'" prop="username">
              <el-input
                v-model="form.username"
                placeholder="请输入账号"
                size="large"
                maxlength="30"
                clearable
                autocomplete="off"
                autocapitalize="off"
                spellcheck="false"
              />
            </el-form-item>

            <el-form-item prop="password">
              <el-input
                v-model="form.password"
                type="password"
                placeholder="请输入密码"
                size="large"
                show-password
                maxlength="30"
                clearable
                autocomplete="new-password"
                spellcheck="false"
              />
            </el-form-item>

            <div class="form-options">
              <el-checkbox v-model="form.autoLogin" class="auto-login">
                7天内免登录
              </el-checkbox>
              <a
                class="forgot-link"
                href="javascript:void(0)"
                @click="toResetPassword"
                v-if="loginMode === 'email'"
                >忘记密码？</a
              >
            </div>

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
              @click="onLogin"
              :disabled="!canLogin"
              :loading="auth.isLoading"
              size="large"
              class="login-button"
            >
              {{ auth.isLoading ? '登录中...' : '登录' }}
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
  </auth-background>
</template>

<script setup lang="ts">
import { ref, computed, toRef, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@ai/store/src/modules/user';
import { useAuth } from '@/composables';
import { ElMessage } from 'element-plus';
import { login } from '@/api';

const router = useRouter();
const auth = toRef(useAuth());

type LoginMode = 'account' | 'email';

const loginMode = ref<LoginMode>('email');

const form = ref({
  email: '',
  username: '',
  password: '',
  autoLogin: false,
  agree: false,
});

const setLoginMode = (mode: LoginMode) => {
  if (loginMode.value === mode) return;
  loginMode.value = mode;
  if (mode === 'account' && !form.value.username.trim() && form.value.email.trim()) {
    form.value.username = form.value.email.trim();
  }
  if (mode === 'email' && !form.value.email.trim() && form.value.username.trim()) {
    form.value.email = form.value.username.trim();
  }
  nextTick(() => {
    formRef.value?.clearValidate?.(['email', 'username', 'password']);
  });
};

const formRef = ref();
const userStore = useUserStore();

// 表单验证规则
const rules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请确认邮箱格式是否正确', trigger: 'blur' },
  ],
  username: [
    { required: true, message: '请输入账号', trigger: 'blur' },
    { max: 30, message: '账号长度不能超过30个字符', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
  ],
};

// 计算是否可以登录
const canLogin = computed(() => {
  const idOk =
    loginMode.value === 'email'
      ? !!form.value.email.trim()
      : !!form.value.username.trim();
  return idOk && !!form.value.password && form.value.agree;
});

// 登录处理
const onLogin = async () => {
  if (!formRef.value) return;

  const fields =
    loginMode.value === 'email' ? (['email', 'password'] as const) : (['username', 'password'] as const);

  try {
    await formRef.value.validateField([...fields]);
  } catch {
    return;
  }

  if (!canLogin.value) {
    ElMessage.warning('请完善表单信息');
    return;
  }

  const payloadData = loginMode.value === 'email' ? {
    email: form.value.email,
  } : {
    username: form.value.username,
  }

  await login({
    ...payloadData,
    password: form.value.password,
    password_free: form.value.autoLogin ? 1 : 0,
    agree: form.value.agree ? 1 : 0
  }).then(async (res) => {
    const loginResponse = {
      token: res?.token || res?.user_info?.cookie || '',
      refresh_token: res?.refresh_token || '',
      current_media_id: res?.current_media_id,
      media_scope: res?.media_scope || [],
      user_info: {
        id: res?.user_info?.id || '',
        username: res?.user_info?.username || res?.user_info?.email?.split('@')[0] || '',
        account_name: res?.user_info?.account_name || '',
        role_id: Number(res?.user_info?.role_id) || 0,
        email: res?.user_info?.email || '',
        phone_number: res?.user_info?.phone_number || 0,
        role: res?.user_info?.role || 'external',
        permissions: res?.user_info?.permissions || [],
        cookie: res?.user_info?.cookie || '',
        current_media_id: res?.current_media_id,
        media_scope: res?.media_scope || [],
      },
    };
    const success = await auth.value.login(loginResponse, form.value.autoLogin);
    if (success) {
      userStore.setToken(loginResponse.token);
      const userRole = loginResponse.user_info?.role;
      if (userRole === 'internal' || userRole === 'external') {
        userStore.setRole(userRole);
      } else {
        userStore.setRole('external');
      }
      ElMessage.success('登录成功！');
      const redirect = router.currentRoute.value.query.redirect as string;
      router.push(redirect || '/');
    } else {
      ElMessage.error('登录失败，请重试');
    }
  });
};

const toRegister = () => {
  // 跳转到注册页面
  router.push('/register');
};

const toResetPassword = () => {
  // 跳转到重置密码页面
  router.push('/reset-password');
};

const toPrivacy = (tag: string = 'userAgreement') => {
  window.open(
    `https://www.adloop.cn/website/privacy.html?tag=${tag}`,
    '_blank'
  );
};

</script>

<style scoped lang="scss">
.login-page {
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

.login-container {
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

.login-mode-tabs {
  display: flex;
  text-align: center;
  margin: 0 120px;
}

.login-mode-tab {
  flex: 1;
  // border: none;
  // background: transparent;
  // padding: 10px 16px;
  // color: $text-medium;
  // border-radius: $border-radius-small;
  cursor: pointer;
  transition:
    background 0.2s ease,
    color 0.2s ease;

  &:hover {
    color: $text-dark;
  }

  &.active {
    background: $bg-white;
    color: $primary-color;
    // box-shadow: 0 1px 3px rgba(0, 0, 0, 0.08);
  }
}

.login-form {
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

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: $spacing-medium;
  animation: fadeInUp 0.6s ease-out 0.3s both;
}

.auto-login {
  :deep(.el-checkbox__input) {
    transform: scale(1.1);
  }

  :deep(.el-checkbox__inner) {
    border-radius: $border-radius-small;
    border-width: 2px;

    &:hover {
      border-color: $primary-color;
    }
  }

  :deep(.el-checkbox__label) {
    font-size: 14px;
    color: $text-medium;
    font-weight: 500;
    margin-left: $spacing-small;
  }
}

.forgot-link {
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

.agreement {
  margin-bottom: $spacing-medium;
  text-align: left;
  animation: fadeInUp 0.6s ease-out 0.4s both;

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

.agree-checkbox {
  :deep(.el-checkbox__input) {
    transform: scale(1.1);
  }

  :deep(.el-checkbox__inner) {
    border-radius: $border-radius-small;
    border-width: 2px;

    &:hover {
      border-color: $primary-color;
    }
  }

  :deep(.el-checkbox__label) {
    font-size: 14px;
    color: $text-medium;
    line-height: 1.6;
    font-weight: 500;
    margin-left: $spacing-small;
  }
}

.form-title {
  font-weight: 600;
    color: $text-dark;
    margin: 0 0 $spacing-xxl;
    text-align: center;
    position: relative;

    &.active::after {
      content: '';
      position: absolute;
      bottom: -12px;
      left: 50%;
      transform: translateX(-50%);
      width: 60px;
      height: 3px;
      background-color: $primary-color;
      border-radius: 2px;
    }
}

.login-button {
  width: 100%;
  height: 52px;
  border-radius: $border-radius-medium;
  font-size: 16px;
  font-weight: 600;
  @include gradient-primary;
  border: none;
  color: white;
  @include transition-smooth;
  position: relative;
  overflow: hidden;
  margin-top: $spacing-small;
  animation: fadeInUp 0.6s ease-out 0.5s both;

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
  animation: fadeInUp 0.6s ease-out 0.6s both;
}

.register-link {
  color: $primary-text-color;
  text-decoration: none;
  font-weight: 600;
  margin-left: 6px;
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
  .login-page {
    padding: $spacing-medium;
    min-height: 100vh;
  }

  .login-container {
    max-width: 100%;
    border-radius: 16px;
  }

  .form-section {
    padding: $spacing-large;
  }

  .form-title {
    font-size: 20px;
  }

  .login-form :deep(.el-input__wrapper) {
    padding: 7px $spacing-small;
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
