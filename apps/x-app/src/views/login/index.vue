<template>
  <div class="login-container">
    <h2>邮箱登录</h2>
    <el-form :model="form" ref="formRef" class="login-form">
      <el-form-item>
        <el-input v-model="form.email" placeholder="请输入注册邮箱" />
      </el-form-item>
      <el-form-item>
        <el-input
          v-model="form.password"
          type="password"
          placeholder="请输入密码"
        />
      </el-form-item>
      <el-form-item>
        <el-checkbox v-model="form.autoLogin">7天内免登录</el-checkbox>
        <a class="forgot" href="#">忘记密码？</a>
      </el-form-item>
      <el-form-item>
        <el-checkbox v-model="form.agree">
          我已阅读并同意XX服务条款及隐私政策
        </el-checkbox>
      </el-form-item>
      <el-form-item>
        <el-button
          type="primary"
          @click="onLogin"
          :disabled="!form.agree"
          style="width: 100%"
          >登录</el-button
        >
      </el-form-item>
      <div class="register-link">还没有账号？<a href="#">立即注册</a></div>
    </el-form>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue';
import { useUserStore } from '@ai/store/src/modules/user';

const form = ref({
  email: '',
  password: '',
  autoLogin: false,
  agree: false,
});

const formRef = ref();
const userStore = useUserStore();

const onLogin = () => {
  // 这里可以调用 userStore.setToken 或发起登录请求
  if (form.value.email && form.value.password && form.value.agree) {
    // 假设登录成功
    userStore.setToken('mock-token');
    // 跳转或提示
    alert('登录成功！');
  } else {
    alert('请填写完整信息并同意协议');
  }
};
</script>

<style scoped>
.login-container {
  max-width: 400px;
  margin: 40px auto;
  padding: 32px 24px;
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 2px 8px #0001;
}
.login-form {
  margin-top: 16px;
}
.forgot {
  float: right;
  font-size: 13px;
  color: #409eff;
  text-decoration: none;
}
.register-link {
  text-align: center;
  margin-top: 12px;
  font-size: 14px;
}
</style>
