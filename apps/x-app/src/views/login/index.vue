<template>
  <auth-background>
    <div class="login-page">
      <div class="login-container">
        <!-- 登录表单 -->
        <div class="form-section">
          <h2 class="form-title">邮箱登录</h2>

          <el-form
            :model="form"
            ref="formRef"
            class="login-form"
            :rules="rules"
          >
            <el-form-item prop="email">
              <el-input
                v-model="form.email"
                placeholder="请输入注册邮箱"
                size="large"
                maxlength="30"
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
                >忘记密码？</a
              >
            </div>

            <div class="agreement">
              <el-checkbox v-model="form.agree" class="agree-checkbox">
                我已阅读并同意
                <a href="javascript:void(0)" class="link" @click="toPrivacy"
                  >趣领智言服务条款</a
                >
                及
                <a href="javascript:void(0)" class="link" @click="toPrivacy"
                  >隐私政策</a
                >
              </el-checkbox>
            </div>

            <el-button
              type="primary"
              @click="onLogin"
              :disabled="!canLogin"
              size="large"
              class="login-button"
            >
              登录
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
import { ref, computed } from 'vue';
import { useRouter } from 'vue-router';
import { useUserStore } from '@ai/store/src/modules/user';
import { ElMessage } from 'element-plus';

const router = useRouter();

const form = ref({
  email: '',
  password: '',
  autoLogin: false,
  agree: false,
});

const formRef = ref();
const userStore = useUserStore();

// 表单验证规则
const rules = {
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请确认邮箱格式是否正确', trigger: 'blur' },
  ],
  password: [
    { required: true, message: '请输入密码', trigger: 'blur' },
    { min: 6, message: '密码长度不能少于6位', trigger: 'blur' },
  ],
};

// 计算是否可以登录
const canLogin = computed(() => {
  return form.value.email && form.value.password && form.value.agree;
});

// 登录处理
const onLogin = async () => {
  if (!formRef.value) return;

  try {
    // 使用 el-form 的验证方法
    await formRef.value.validate();

    if (!canLogin.value) {
      ElMessage.warning('请完善表单信息');
      return;
    }

    // 这里可以调用实际的登录API
    // const response = await loginApi(form.value);

    // 模拟登录
    userStore.setToken('mock-token');
    ElMessage.success('登录成功！');

    // 跳转到首页或之前的页面
    // router.push('/');
  } catch (error) {
    console.log('表单验证失败:', error);
  }
};

const toRegister = () => {
  // 跳转到注册页面
  router.push('/register');
};

const toResetPassword = () => {
  // 跳转到重置密码页面
  router.push('/reset-password');
};

const toPrivacy = () => {
  window.open('https://www.flowfusion.cn/website/privacy.html', '_blank');
};
</script>

<style scoped>
.login-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  box-sizing: border-box;
}

.login-page::before {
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

.login-container {
  width: 100%;
  max-width: 560px;
  background: rgba(255, 255, 255, 0.95);
  backdrop-filter: blur(20px);
  border-radius: 20px;
  box-shadow:
    0 25px 50px rgba(0, 0, 0, 0.15),
    0 0 0 1px rgba(255, 255, 255, 0.2);
  overflow: hidden;
  position: relative;
  z-index: 1;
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
  padding: 30px;
}

.form-title {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0 0 40px;
  text-align: center;
  position: relative;
}

.form-title::after {
  content: '';
  position: absolute;
  bottom: -12px;
  left: 50%;
  transform: translateX(-50%);
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 2px;
}

.login-form :deep(.el-form-item) {
  margin-bottom: 24px;
}

.login-form :deep(.el-input__wrapper) {
  border: 1px solid #e2e8f0;
  box-shadow: none;
  padding: 8px 10px;
  background: #ffffff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.login-form :deep(.el-input__wrapper:hover) {
  border-color: #667eea;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transform: translateY(-1px);
}

.login-form :deep(.el-input__wrapper.is-focus) {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
  transform: translateY(-1px);
}

.login-form :deep(.el-form-item.is-error .el-input__wrapper) {
  border-color: #ef4444;
}

.login-form :deep(.el-form-item.is-error .el-input__wrapper:hover) {
  border-color: #ef4444;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
}

.login-form :deep(.el-input__inner) {
  font-size: 16px;
  color: #1f2937;
  font-weight: 500;
}

.login-form :deep(.el-input__inner::placeholder) {
  color: #9ca3af;
  font-weight: 400;
}

.form-options {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 16px;
}

.auto-login :deep(.el-checkbox__input) {
  transform: scale(1.1);
}

.auto-login :deep(.el-checkbox__inner) {
  border-radius: 6px;
  border-width: 2px;
}

.auto-login :deep(.el-checkbox__inner:hover) {
  border-color: #667eea;
}

.auto-login :deep(.el-checkbox__label) {
  font-size: 14px;
  color: #4b5563;
  font-weight: 500;
  margin-left: 8px;
}

.forgot-link {
  font-size: 14px;
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s;
  position: relative;
}

.forgot-link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: #667eea;
  transition: width 0.3s ease;
}

.forgot-link:hover {
  color: #5a67d8;
}

.forgot-link:hover::after {
  width: 100%;
}

.agreement {
  margin-bottom: 16px;
  text-align: left;
}

.agree-checkbox :deep(.el-checkbox__input) {
  transform: scale(1.1);
}

.agree-checkbox :deep(.el-checkbox__inner) {
  border-radius: 6px;
  border-width: 2px;
}

.agree-checkbox :deep(.el-checkbox__inner:hover) {
  border-color: #667eea;
}

.agree-checkbox :deep(.el-checkbox__label) {
  font-size: 14px;
  color: #4b5563;
  line-height: 1.6;
  font-weight: 500;
  margin-left: 8px;
}

.agreement .link {
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  transition: color 0.2s;
}

.agreement .link:hover {
  color: #5a67d8;
  text-decoration: underline;
}

.login-button {
  width: 100%;
  height: 52px;
  border-radius: 12px;
  font-size: 16px;
  font-weight: 600;
  background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
  border: none;
  color: white;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
  position: relative;
  overflow: hidden;
  margin-top: 8px;
}

.login-button::before {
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

.login-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow:
    0 12px 24px rgba(102, 126, 234, 0.4),
    0 0 0 1px rgba(255, 255, 255, 0.1);
}

.login-button:hover:not(:disabled)::before {
  left: 100%;
}

.login-button:active:not(:disabled) {
  transform: translateY(0);
}

.login-button:disabled {
  background: #e5e7eb;
  color: #9ca3af;
  cursor: not-allowed;
  transform: none;
  box-shadow: none;
}

.register-section {
  text-align: center;
  font-size: 15px;
  color: #6b7280;
  padding-top: 24px;
}

.register-link {
  color: #667eea;
  text-decoration: none;
  font-weight: 600;
  margin-left: 6px;
  transition: all 0.2s;
  position: relative;
}

.register-link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: #667eea;
  transition: width 0.3s ease;
}

.register-link:hover {
  color: #5a67d8;
}

.register-link:hover::after {
  width: 100%;
}

/* 响应式设计 */
@media (max-width: 480px) {
  .login-page {
    padding: 15px;
  }

  .login-container {
    max-width: 100%;
    border-radius: 16px;
  }

  .form-section {
    padding: 24px;
  }

  .form-title {
    font-size: 20px;
  }

  .login-form :deep(.el-input__wrapper) {
    padding: 7px 8px;
  }
}

/* 动画效果 */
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

.login-container {
  animation: fadeInUp 0.6s ease-out;
}

.login-form :deep(.el-form-item) {
  animation: fadeInUp 0.6s ease-out;
  animation-fill-mode: both;
}

.login-form :deep(.el-form-item:nth-child(1)) {
  animation-delay: 0.1s;
}
.login-form :deep(.el-form-item:nth-child(2)) {
  animation-delay: 0.2s;
}
.form-options {
  animation: fadeInUp 0.6s ease-out 0.3s both;
}
.agreement {
  animation: fadeInUp 0.6s ease-out 0.4s both;
}
.login-button {
  animation: fadeInUp 0.6s ease-out 0.5s both;
}
.register-section {
  animation: fadeInUp 0.6s ease-out 0.6s both;
}
</style>
