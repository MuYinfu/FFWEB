<template>
  <el-dialog
    v-model="visible"
    title="删除确认"
    width="400px"
    @close="handleClose"
  >
    <div style="padding-top: 10px;">
      <p>您确定要删除应用 **{{ appName }}** 吗？</p>
      <p style="color: #f56c6c; margin-top: 10px;">删除后将无法恢复，请谨慎操作。</p>
    </div>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="danger" @click="handleConfirm">确定删除</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, defineExpose } from 'vue'

const visible = ref(false)
const appName = ref('')
const appIdToDelete = ref<string | number | null>(null) // 使用更具体的类型

const open = (app: { name: string; id: string | number }) => {
  appName.value = app.name || '该应用'
  appIdToDelete.value = app.id
  visible.value = true
}

const handleClose = () => {
  console.log('DeleteConfirmDialog closed')
  // 重置状态
  appName.value = ''
  appIdToDelete.value = null
}

const handleConfirm = () => {
  console.log('Delete confirmed for app ID:', appIdToDelete.value)
  // TODO: 执行删除逻辑，调用后端 API
  // 假设删除成功后...
  // ElMessage.success(`应用 ${appName.value} 删除成功！`);
  visible.value = false
  // TODO: 删除成功后刷新列表或通知父组件
}

defineExpose({ visible, open })
</script> 