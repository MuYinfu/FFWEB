<template>
  <div class="header-bar">
    <el-icon><Bell /></el-icon>
    <el-dropdown @command="handleCommand">
      <span class="el-dropdown-link">
        开发者姓名 <el-icon><ArrowDown /></el-icon>
      </span>
      <template #dropdown>
        <el-dropdown-menu>
          <el-dropdown-item command="profile">基础信息</el-dropdown-item>
          <el-dropdown-item command="team">团队管理</el-dropdown-item>
          <el-dropdown-item command="logout" divided>退出登录</el-dropdown-item>
        </el-dropdown-menu>
      </template>
    </el-dropdown>
  </div>
</template>

<script setup lang="ts">
import { Bell, ArrowDown } from '@element-plus/icons-vue'
import { ElMessage } from 'element-plus'
import { defineEmits } from 'vue'

const emit = defineEmits<{ (e: 'command', command: string): void }>()

const handleCommand = (command: string) => {
  console.log('HeaderBar command:', command)
  emit('command', command)

  if (command === 'logout') {
    console.log('Clicked: 退出登录')
    ElMessage(`点击了: 退出登录`)
    // TODO: 执行退出登录操作
  } else {
      // 对于其他命令，由父组件处理，这里可以给一个简单的提示
      // ElMessage(`点击了: ${command}`)
  }
}
</script>

<style scoped>
.header-bar {
  display: flex;
  justify-content: flex-end;
  align-items: center;
  padding: 16px;
  background: #fff;
  border-bottom: 1px solid #eee;
}
.el-dropdown-link {
  cursor: pointer;
  margin-left: 16px;
  display: flex; /* 使箭头和文字对齐 */
  align-items: center;
}
.el-dropdown-link .el-icon {
    margin-left: 4px;
}
</style> 