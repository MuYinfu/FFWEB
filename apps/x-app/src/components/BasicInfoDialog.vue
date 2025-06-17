<template>
  <el-dialog
    v-model="visible"
    title="基础信息"
    width="500px"
    @close="handleClose"
  >
    <div>
      <p>这里显示用户的基础信息。</p>
      <!-- TODO: 添加用户的实际基础信息展示，如姓名、账号、联系方式等 -->
      <el-form label-width="100px" style="margin-top: 20px;">
          <el-form-item label="开发者姓名:">张三</el-form-item>
          <el-form-item label="账号:">zhangsan@example.com</el-form-item>
          <el-form-item label="联系电话:">138XXXXXXXX</el-form-item>
          <!-- 添加更多基础信息项 -->
      </el-form>
    </div>

    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, defineExpose } from 'vue'

const visible = ref(false)

const open = () => {
  console.log('Opening Basic Info dialog')
  // TODO: 如果需要，可以在这里加载用户基础信息数据
  visible.value = true
}

const handleClose = () => {
  console.log('BasicInfoDialog closed')
}

defineExpose({ visible, open })
</script>

<style scoped>
/* 样式可以根据需要调整 */
</style> 