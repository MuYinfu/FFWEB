<template>
  <div class="app-list-row">
    <el-link type="primary" @click="emit('copy', props.row)">复制</el-link>
    <el-link type="primary" @click="emit('edit', props.row)">编辑</el-link>
    <el-link type="danger" @click="emit('delete', props.row)">删除</el-link>
    <el-link type="info" @click="emit('download-sdk', props.row)">SDK下载</el-link>
    <el-link type="info" @click="emit('integrate', props.row)">集成方式</el-link>
    <el-link type="success" @click="emit('upload-apk', props.row)">Apk上传</el-link>
  </div>
</template>

<script setup lang="ts">
import { defineProps, defineEmits } from 'vue'

interface AppItem {
  name: string;
  type: string;
  os: string;
  id: string;
}

const props = defineProps<{ row: AppItem }>()

const emit = defineEmits<{
  (e: 'copy', row: AppItem): void
  (e: 'edit', row: AppItem): void
  (e: 'delete', row: AppItem): void
  (e: 'download-sdk', row: AppItem): void
  (e: 'integrate', row: AppItem): void
  (e: 'upload-apk', row: AppItem): void
}>()
</script>
// 之前的本地处理函数已移除，现在通过事件通知父组件
<style scoped lang="scss">
.app-list-row .el-link {
  margin-right: 8px;
}


</style>