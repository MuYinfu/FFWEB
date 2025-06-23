<template>
  <div class="register-container">
    <h2>
      注册账号 <span class="right-link">已有账户？<a href="#">登录</a></span>
    </h2>
    <el-form :model="form" ref="formRef" class="register-form">
      <el-form-item>
        <el-input v-model="form.company" placeholder="请输入公司全称" />
      </el-form-item>
      <el-form-item>
        <el-input v-model="form.email" placeholder="请输入注册邮箱" />
      </el-form-item>
      <el-form-item>
        <el-input v-model="form.phone" placeholder="请输入手机号">
          <template #prepend>+86</template>
        </el-input>
      </el-form-item>
      <el-form-item>
        <el-input
          v-model="form.password"
          :type="showPwd ? 'text' : 'password'"
          placeholder="请输入密码"
        >
          <template #suffix>
            <el-icon @click="showPwd = !showPwd" style="cursor: pointer">
              <View v-if="!showPwd" />
              <Hide v-else />
            </el-icon>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item>
        <el-input
          v-model="form.confirmPassword"
          :type="showPwd ? 'text' : 'password'"
          placeholder="请再次输入密码"
        />
      </el-form-item>
      <el-form-item>
        <el-input v-model="form.captcha" placeholder="请输入邮箱验证码">
          <template #append>
            <el-button :disabled="captchaSent" @click="sendCaptcha">
              {{ captchaSent ? `${countdown}s后重发` : '发送验证码至邮箱' }}
            </el-button>
          </template>
        </el-input>
      </el-form-item>
      <el-form-item>
        <el-button type="primary" style="width: 100%" @click="onRegister"
          >确认</el-button
        >
      </el-form-item>
      <el-form-item>
        <el-checkbox v-model="form.agree">
          我已阅读并同意XX服务条款及隐私政策
        </el-checkbox>
      </el-form-item>
    </el-form>
    <!-- 注册公司已存在弹窗 -->
    <el-dialog
      v-model="companyExists"
      title="公司已注册"
      width="400px"
      :show-close="false"
    >
      <div>
        “{{ form.company }}”已注册本平台，请联系管理员{{ adminEmail }}进行授权。
      </div>
      <template #footer>
        <el-button type="primary" @click="companyExists = false"
          >确定</el-button
        >
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { ElMessage } from 'element-plus';

const form = ref({
  company: '',
  email: '',
  phone: '',
  password: '',
  confirmPassword: '',
  captcha: '',
  agree: false,
});

const showPwd = ref(false);
const captchaSent = ref(false);
const countdown = ref(60);
let timer: any = null;

const companyExists = ref(false);
const adminEmail = ref('111@163.com');

const sendCaptcha = () => {
  if (!form.value.email) {
    ElMessage.warning('请先输入注册邮箱');
    return;
  }
  captchaSent.value = true;
  countdown.value = 60;
  timer = setInterval(() => {
    countdown.value--;
    if (countdown.value <= 0) {
      captchaSent.value = false;
      clearInterval(timer);
    }
  }, 1000);
  ElMessage.success('验证码已发送至邮箱');
};

const onRegister = () => {
  if (
    !form.value.company ||
    !form.value.email ||
    !form.value.phone ||
    !form.value.password ||
    !form.value.confirmPassword ||
    !form.value.captcha
  ) {
    ElMessage.error('请填写完整信息');
    return;
  }
  if (form.value.password !== form.value.confirmPassword) {
    ElMessage.error('两次输入的密码不一致');
    return;
  }
  if (!form.value.agree) {
    ElMessage.error('请同意服务条款及隐私政策');
    return;
  }
  // 假设公司已存在，弹窗提示
  if (form.value.company === '追觅科技') {
    companyExists.value = true;
    return;
  }
  // 这里可以发起注册请求
  ElMessage.success('注册成功');
};
</script>

<style lang="scss" scoped>
$main-width: 500px;
$main-padding: 32px 24px;
$main-radius: 8px;
$main-shadow: 0 2px 8px #0001;
$primary-color: #409eff;

.register-container {
  max-width: $main-width;
  margin: 40px auto;
  padding: $main-padding;
  background: #fff;
  border-radius: $main-radius;
  box-shadow: $main-shadow;

  .register-form {
    margin-top: 16px;
  }

  .right-link {
    float: right;
    font-size: 14px;
    font-weight: normal;
    a {
      color: $primary-color;
      text-decoration: none;
      &:hover {
        text-decoration: underline;
      }
    }
  }
}
</style>
