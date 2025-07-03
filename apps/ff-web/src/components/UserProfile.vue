<template>
  <div class="user-profile">
    <!-- 用户信息显示 -->
    <div v-if="isAuthenticated" class="user-info">
      <el-dropdown trigger="click" @command="handleCommand">
        <div class="user-avatar-section">
          <el-avatar 
            :size="32" 
            :src="userAvatar || undefined"
            class="user-avatar"
          >
            <el-icon><User /></el-icon>
          </el-avatar>
          <div class="user-details">
            <div class="user-name">{{ userName || userEmail }}</div>
            <div class="user-status">在线</div>
          </div>
          <el-icon class="dropdown-icon"><ArrowDown /></el-icon>
        </div>
        
        <template #dropdown>
          <el-dropdown-menu>
            <el-dropdown-item command="profile">
              <el-icon><User /></el-icon>
              个人中心
            </el-dropdown-item>
            <el-dropdown-item command="settings">
              <el-icon><Setting /></el-icon>
              设置
            </el-dropdown-item>
            <el-dropdown-item divided command="logout">
              <el-icon><SwitchButton /></el-icon>
              退出登录
            </el-dropdown-item>
          </el-dropdown-menu>
        </template>
      </el-dropdown>
      
      <!-- Token过期警告 -->
      <el-alert
        v-if="isTokenExpiringSoon"
        title="登录即将过期"
        description="您的登录状态即将过期，请及时刷新"
        type="warning"
        :closable="false"
        class="token-warning"
        show-icon
      />
    </div>
    
    <!-- 未登录状态 -->
    <div v-else class="login-prompt">
      <el-button type="primary" @click="goToLogin">
        登录
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
// import { computed } from 'vue'; // 暂时注释掉未使用的导入
import { useRouter } from 'vue-router';
import { useAuth } from '@/composables';
import { ElMessage, ElMessageBox } from 'element-plus';
import { 
  User, 
  Setting, 
  SwitchButton, 
  ArrowDown 
} from '@element-plus/icons-vue';

const router = useRouter();
const {
  isAuthenticated,
  userName,
  userEmail,
  userAvatar,
  isTokenExpiringSoon,
  logout
} = useAuth();

// 处理下拉菜单命令
const handleCommand = async (command: string) => {
  switch (command) {
    case 'profile':
      await router.push('/system/profile/account');
      break;
      
    case 'settings':
      await router.push('/system/profile');
      break;
      
    case 'logout':
      await handleLogout();
      break;
  }
};

// 处理登出
const handleLogout = async () => {
  try {
    await ElMessageBox.confirm(
      '确定要退出登录吗？',
      '退出确认',
      {
        confirmButtonText: '确定',
        cancelButtonText: '取消',
        type: 'warning',
      }
    );
    
    const success = await logout();
    if (success) {
      ElMessage.success('已退出登录');
    }
  } catch (error) {
    // 用户取消登出
    console.log('用户取消登出');
  }
};

// 跳转到登录页
const goToLogin = () => {
  router.push('/login');
};
</script>

<style scoped lang="scss">
.user-profile {
  display: flex;
  align-items: center;
  gap: 12px;
}

.user-info {
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.user-avatar-section {
  display: flex;
  align-items: center;
  gap: 8px;
  padding: 8px 12px;
  border-radius: 8px;
  cursor: pointer;
  transition: all 0.2s ease;
  
  &:hover {
    background-color: var(--el-fill-color-light);
  }
}

.user-avatar {
  flex-shrink: 0;
}

.user-details {
  display: flex;
  flex-direction: column;
  min-width: 0;
}

.user-name {
  font-size: 14px;
  font-weight: 500;
  color: var(--el-text-color-primary);
  white-space: nowrap;
  overflow: hidden;
  text-overflow: ellipsis;
  max-width: 120px;
}

.user-status {
  font-size: 12px;
  color: var(--el-color-success);
  line-height: 1;
}

.dropdown-icon {
  font-size: 12px;
  color: var(--el-text-color-secondary);
  transition: transform 0.2s ease;
}

.user-avatar-section:hover .dropdown-icon {
  transform: rotate(180deg);
}

.token-warning {
  margin-top: 8px;
  font-size: 12px;
}

.login-prompt {
  display: flex;
  align-items: center;
}

// 下拉菜单样式
:deep(.el-dropdown-menu__item) {
  display: flex;
  align-items: center;
  gap: 8px;
  
  .el-icon {
    font-size: 14px;
  }
}

// 响应式设计
@media (max-width: 768px) {
  .user-details {
    display: none;
  }
  
  .user-name {
    max-width: 80px;
  }
}
</style>