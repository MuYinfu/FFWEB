<template>
  <el-dialog
    v-model="visible"
    title="团队管理"
    width="600px"
    @close="handleClose"
  >
    <div>
      <p>这里是团队管理界面。</p>
      <!-- TODO: 添加团队成员列表、邀请成员、修改权限等功能 -->
      <el-table :data="teamMembers" style="width: 100%; margin-top: 20px;">
          <el-table-column prop="name" label="成员姓名"></el-table-column>
          <el-table-column prop="role" label="角色"></el-table-column>
          <el-table-column label="操作">
              <!-- TODO: 添加操作按钮，如移除成员、修改角色 -->
              <template #default>
                  <el-button type="text" size="small">移除</el-button>
              </template>
          </el-table-column>
      </el-table>
      <!-- TODO: 添加邀请成员按钮或表单 -->
    </div>

    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, defineExpose } from 'vue'

const visible = ref(false)

// 示例团队成员数据
const teamMembers = ref([
    { name: '成员 A', role: '管理员' },
    { name: '成员 B', role: '开发者' },
    { name: '成员 C', role: '观察者' },
])

const open = () => {
  console.log('Opening Team Management dialog')
  // TODO: 如果需要，可以在这里加载团队成员数据
  visible.value = true
}

const handleClose = () => {
  console.log('TeamManagementDialog closed')
}

defineExpose({ visible, open })
</script>

<style scoped>
/* 样式可以根据需要调整 */
</style> 