<template>
  <el-table :data="tableData" style="width: 100%">
    <el-table-column prop="name" label="应用名称" width="180" />
    <el-table-column prop="type" label="应用类型" width="120" />
    <el-table-column prop="os" label="OS" width="100" />
    <el-table-column prop="id" label="应用ID" width="320" />
    <el-table-column label="操作">
      <template #default="scope">
        <ListRow
          :row="scope.row"
          @copy="emit('copy', $event)"
          @edit="emit('edit', $event)"
          @delete="emit('delete', $event)"
          @download-sdk="emit('download-sdk', $event)"
          @integrate="emit('integrate', $event)"
          @upload-apk="emit('upload-apk', $event)"
        />
      </template>
    </el-table-column>
  </el-table>
</template>

<script setup lang="ts">
import {  defineProps, defineEmits } from 'vue'
import ListRow from './ListRow.vue'

interface AppItem {
  name: string;
  type: string;
  os: string;
  id: string;
}

const props = defineProps<{ tableData: AppItem[] }>()

const emit = defineEmits<{
  (e: 'copy', row: AppItem): void;
  (e: 'edit', row: AppItem): void;
  (e: 'delete', row: AppItem): void;
  (e: 'download-sdk', row: AppItem): void;
  (e: 'integrate', row: AppItem): void;
  (e: 'upload-apk', row: AppItem): void;
}>()

// 将tableData作为props接收，以便父组件传递真实数据
// const tableData = ref<AppItem[]>([
//   {
//     name: 'App Name1',
//     type: '小说阅读

</script> 