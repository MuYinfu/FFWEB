<template>
  <el-pagination
    background
    layout="prev, pager, next, sizes"
    :total="totalItems"
    v-model:page-size="pageSize"
    v-model:current-page="currentPage"
    :page-sizes="[10, 20, 50]"
    class="pagination-bar"
    @size-change="handleSizeChange"
    @current-change="handleCurrentChange"
  />
</template>

<script setup lang="ts">
import { ref } from 'vue'

const totalItems = ref(0) // 请根据实际数据更新总条数
const pageSize = ref(10)
const currentPage = ref(1)

const handleSizeChange = (val: number) => {
  console.log(`${val} items per page`)
  // 处理每页显示条数变化逻辑
}

const handleCurrentChange = (val: number) => {
  console.log(`current page: ${val}`)
  // 处理当前页码变化逻辑
}

// 可以选择暴露一些属性或方法给父组件调用
// defineExpose({ totalItems, pageSize, currentPage, handleSizeChange, handleCurrentChange })
</script>

<style scoped>
.pagination-bar {
  margin: 24px 0;
  display: flex;
  justify-content: flex-end;
}
</style> 