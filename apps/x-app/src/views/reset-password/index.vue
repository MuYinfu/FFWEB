<template>
  <auth-background>
    <div class="reset-password-page">
      <div class="reset-password-container">
        <!-- 重置密码表单 -->
        <div class="form-section">
          <div class="form-header">
            <h2 class="form-title">找回密码</h2>
            <div class="back-link">
              <a href="javascript:void(0)" class="link" @click="toLogin"
                >返回登录</a
              >
            </div>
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
            <div class="step-info">
              <p class="info-text">邮箱验证码已发送，请至邮箱查收</p>
              <p class="email-display">{{ emailForm.email }}</p>
            </div>

            <el-form
              :model="resetForm"
              ref="resetFormRef"
              class="reset-form"
              :rules="resetRules"
            >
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
                      {{ captchaSent ? `${countdown}s后重新发送` : '重新发送' }}
                    </el-button>
                  </template>
                </el-input>
              </el-form-item>

              <el-form-item prop="password">
                <el-input
                  v-model="resetForm.password"
                  type="password"
                  placeholder="请输入新密码"
                  size="large"
                  show-password
                  maxlength="20"
                />
              </el-form-item>

              <el-form-item prop="confirmPassword">
                <el-input
                  v-model="resetForm.confirmPassword"
                  type="password"
                  placeholder="请再次输入新密码"
                  size="large"
                  show-password
                  maxlength="20"
                />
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

// 邮箱验证规则
const emailRules = {
  email: [
    { required: true, message: '请输入注册邮箱', trigger: 'blur' },
    { type: 'email', message: '请确认邮箱格式是否正确', trigger: 'blur' },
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
    { len: 6, message: '验证码为6位数字', trigger: 'blur' },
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
    await emailFormRef.value.validate();
    sending.value = true;

    // 这里调用发送验证码的API
    // await sendResetCodeApi(emailForm.value.email);

    // 模拟发送
    setTimeout(() => {
      sending.value = false;
      currentStep.value = 2;
      startCountdown();
      ElMessage.success('验证码已发送到您的邮箱');
    }, 1000);
  } catch (error) {
    sending.value = false;
    console.log('表单验证失败:', error);
  }
};

// 重新发送验证码
const resendCaptcha = async () => {
  captchaSending.value = true;

  // 这里调用重新发送验证码的API
  // await sendResetCodeApi(emailForm.value.email);

  // 模拟发送
  setTimeout(() => {
    captchaSending.value = false;
    startCountdown();
    ElMessage.success('验证码已重新发送');
  }, 1000);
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

  try {
    await resetFormRef.value.validate();
    resetting.value = true;

    // 这里调用重置密码的API
    // await resetPasswordApi({
    //   email: emailForm.value.email,
    //   captcha: resetForm.value.captcha,
    //   password: resetForm.value.password,
    // });

    // 模拟重置
    setTimeout(() => {
      resetting.value = false;
      ElMessage.success('密码重置成功！');
      router.push('/login');
    }, 1000);
  } catch (error) {
    resetting.value = false;
    console.log('表单验证失败:', error);
  }
};

// 跳转到登录页面
const toLogin = () => {
  router.push('/login');
};

// 跳转到注册页面
const toRegister = () => {
  router.push('/register');
};
</script>

<style scoped>
.reset-password-page {
  min-height: 100vh;
  display: flex;
  align-items: center;
  justify-content: center;
  padding: 20px;
  position: relative;
  box-sizing: border-box;
}

.reset-password-page::before {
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

.reset-password-container {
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

.form-section {
  padding: 30px;
}

.form-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 40px;
}

.form-title {
  font-size: 24px;
  font-weight: 600;
  color: #1f2937;
  margin: 0;
  position: relative;
}

.form-title::after {
  content: '';
  position: absolute;
  bottom: -12px;
  left: 0;
  width: 60px;
  height: 3px;
  background: linear-gradient(90deg, #667eea, #764ba2);
  border-radius: 2px;
}

.back-link .link {
  font-size: 14px;
  color: #667eea;
  text-decoration: none;
  font-weight: 500;
  transition: all 0.2s;
  position: relative;
}

.back-link .link::after {
  content: '';
  position: absolute;
  bottom: -2px;
  left: 0;
  width: 0;
  height: 2px;
  background: #667eea;
  transition: width 0.3s ease;
}

.back-link .link:hover {
  color: #5a67d8;
}

.back-link .link:hover::after {
  width: 100%;
}

.step-content {
  animation: fadeInUp 0.6s ease-out;
}

.step-info {
  text-align: center;
  margin-bottom: 30px;
  padding: 20px;
  background: rgba(102, 126, 234, 0.05);
  border-radius: 12px;
  border: 1px solid rgba(102, 126, 234, 0.1);
}

.info-text {
  font-size: 14px;
  color: #4b5563;
  margin: 0 0 8px 0;
}

.email-display {
  font-size: 16px;
  color: #667eea;
  font-weight: 600;
  margin: 0;
}

.reset-form :deep(.el-form-item) {
  margin-bottom: 24px;
}

.reset-form :deep(.el-input__wrapper) {
  border: 1px solid #e2e8f0;
  box-shadow: none;
  padding: 8px 10px;
  background: #ffffff;
  transition: all 0.3s cubic-bezier(0.4, 0, 0.2, 1);
}

.reset-form :deep(.el-input__wrapper:hover) {
  border-color: #667eea;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);
  transform: translateY(-1px);
}

.reset-form :deep(.el-input__wrapper.is-focus) {
  border-color: #667eea;
  box-shadow: 0 0 0 2px rgba(102, 126, 234, 0.2);
  transform: translateY(-1px);
}

.reset-form :deep(.el-form-item.is-error .el-input__wrapper) {
  border-color: #ef4444;
}

.reset-form :deep(.el-form-item.is-error .el-input__wrapper:hover) {
  border-color: #ef4444;
  box-shadow: 0 0 0 4px rgba(239, 68, 68, 0.1);
}

.reset-form :deep(.el-input__inner) {
  font-size: 16px;
  color: #1f2937;
  font-weight: 500;
}

.reset-form :deep(.el-input__inner::placeholder) {
  color: #9ca3af;
  font-weight: 400;
}

.captcha-btn {
  border-radius: 0;
  border: none;
  background: #667eea;
  color: white;
  font-size: 14px;
  padding: 0 16px;
  height: 100%;
  transition: all 0.3s;
}

.captcha-btn:hover:not(:disabled) {
  background: #5a67d8;
}

.captcha-btn:disabled {
  background: #e5e7eb;
  color: #9ca3af;
}

.submit-button {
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

.submit-button::before {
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

.submit-button:hover:not(:disabled) {
  transform: translateY(-2px);
  box-shadow:
    0 12px 24px rgba(102, 126, 234, 0.4),
    0 0 0 1px rgba(255, 255, 255, 0.1);
}

.submit-button:hover:not(:disabled)::before {
  left: 100%;
}

.submit-button:active:not(:disabled) {
  transform: translateY(0);
}

.submit-button:disabled {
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
  .reset-password-page {
    padding: 15px;
  }

  .reset-password-container {
    max-width: 100%;
    border-radius: 16px;
  }

  .form-section {
    padding: 24px;
  }

  .form-title {
    font-size: 20px;
  }

  .reset-form :deep(.el-input__wrapper) {
    padding: 7px 8px;
  }

  .form-header {
    flex-direction: column;
    align-items: flex-start;
    gap: 16px;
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

.reset-password-container {
  animation: fadeInUp 0.6s ease-out;
}

.reset-form :deep(.el-form-item) {
  animation: fadeInUp 0.6s ease-out;
  animation-fill-mode: both;
}

.reset-form :deep(.el-form-item:nth-child(1)) {
  animation-delay: 0.1s;
}
.reset-form :deep(.el-form-item:nth-child(2)) {
  animation-delay: 0.2s;
}
.reset-form :deep(.el-form-item:nth-child(3)) {
  animation-delay: 0.3s;
}
.submit-button {
  animation: fadeInUp 0.6s ease-out 0.4s both;
}
.register-section {
  animation: fadeInUp 0.6s ease-out 0.5s both;
}
</style>
