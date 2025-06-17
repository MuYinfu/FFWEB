<template>
  <div class="settings-page">
    <div class="page-header">
      <h2>设置</h2>
    </div>
    
    <div class="settings-container">
      <!-- 个人信息设置 -->
      <div class="settings-section">
        <h3>个人信息</h3>
        <div class="settings-form">
          <div class="form-item">
            <label>用户名</label>
            <input type="text" v-model="userInfo.username" placeholder="请输入用户名">
          </div>
          <div class="form-item">
            <label>邮箱</label>
            <input type="email" v-model="userInfo.email" placeholder="请输入邮箱">
          </div>
          <div class="form-item">
            <label>手机号</label>
            <input type="tel" v-model="userInfo.phone" placeholder="请输入手机号">
          </div>
          <div class="form-item">
            <button class="primary-button" @click="saveUserInfo">保存修改</button>
          </div>
        </div>
      </div>

      <!-- 通知设置 -->
      <div class="settings-section">
        <h3>通知设置</h3>
        <div class="settings-form">
          <div class="form-item checkbox">
            <label>
              <input type="checkbox" v-model="notificationSettings.emailNotification">
              接收邮件通知
            </label>
          </div>
          <div class="form-item checkbox">
            <label>
              <input type="checkbox" v-model="notificationSettings.smsNotification">
              接收短信通知
            </label>
          </div>
          <div class="form-item">
            <button class="primary-button" @click="saveNotificationSettings">保存设置</button>
          </div>
        </div>
      </div>

      <!-- 安全设置 -->
      <div class="settings-section">
        <h3>安全设置</h3>
        <div class="settings-form">
          <div class="form-item">
            <button class="secondary-button" @click="changePassword">修改密码</button>
          </div>
          <div class="form-item">
            <button class="danger-button" @click="logout">退出登录</button>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { useRouter } from 'vue-router'

const router = useRouter()

const userInfo = ref({
  username: '',
  email: '',
  phone: ''
})

const notificationSettings = ref({
  emailNotification: true,
  smsNotification: false
})

const saveUserInfo = () => {
  // TODO: 实现保存用户信息的逻辑
  console.log('保存用户信息:', userInfo.value)
}

const saveNotificationSettings = () => {
  // TODO: 实现保存通知设置的逻辑
  console.log('保存通知设置:', notificationSettings.value)
}

const changePassword = () => {
  // TODO: 实现修改密码的逻辑
  console.log('修改密码')
}

const logout = () => {
  // TODO: 实现退出登录的逻辑
  router.push('/login')
}
</script>

<style scoped>
.settings-page {
  padding: 20px;
}

.page-header {
  margin-bottom: 30px;
}

.settings-container {
  max-width: 800px;
  margin: 0 auto;
}

.settings-section {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  margin-bottom: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.settings-section h3 {
  margin-bottom: 20px;
  color: #333;
}

.settings-form {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.form-item {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.form-item.checkbox {
  flex-direction: row;
  align-items: center;
  gap: 10px;
}

.form-item label {
  font-weight: 500;
  color: #666;
}

.form-item input[type="text"],
.form-item input[type="email"],
.form-item input[type="tel"] {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  font-size: 14px;
}

.primary-button,
.secondary-button,
.danger-button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.primary-button {
  background: #1890ff;
  color: white;
}

.secondary-button {
  background: #f0f0f0;
  color: #333;
}

.danger-button {
  background: #ff4d4f;
  color: white;
}

.primary-button:hover {
  background: #40a9ff;
}

.secondary-button:hover {
  background: #d9d9d9;
}

.danger-button:hover {
  background: #ff7875;
}
</style> 