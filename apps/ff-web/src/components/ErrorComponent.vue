<template>
  <div class="error-component">
    <div class="error-content">
      <div class="error-icon">
        <el-icon :size="48" color="#f56c6c">
          <Warning />
        </el-icon>
      </div>
      <h3 class="error-title">页面加载失败</h3>
      <p class="error-message">{{ message }}</p>
      <div class="error-actions">
        <el-button type="primary" @click="retry">
          重新加载
        </el-button>
        <el-button @click="goHome">
          返回首页
        </el-button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { Warning } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';

interface Props {
  message?: string;
}

withDefaults(defineProps<Props>(), {
  message: '组件加载失败，请检查网络连接后重试'
});

const router = useRouter();

const retry = () => {
  window.location.reload();
};

const goHome = () => {
  router.push('/app-management');
};
</script>

<style scoped lang="scss">
.error-component {
  display: flex;
  align-items: center;
  justify-content: center;
  min-height: 400px;
  padding: 20px;
}

.error-content {
  text-align: center;
  max-width: 400px;
}

.error-icon {
  margin-bottom: 16px;
}

.error-title {
  color: $text-dark;
  font-size: 20px;
  font-weight: 600;
  margin: 0 0 8px 0;
}

.error-message {
  color: $text-medium;
  font-size: 14px;
  line-height: 1.5;
  margin: 0 0 24px 0;
}

.error-actions {
  display: flex;
  gap: 12px;
  justify-content: center;
}
</style>