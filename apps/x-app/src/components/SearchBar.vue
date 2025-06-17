<template>
  <el-input
    v-model="searchValue"
    placeholder="请输入应用名称/应用ID"
    clearable
    class="app-search-bar"
  >
    <template #prefix>
      <el-icon><Search /></el-icon>
    </template>
  </el-input>
</template>

<script setup lang="ts">
import { ref } from 'vue'
import { Search } from '@element-plus/icons-vue'

const searchValue = ref<string>('')
</script>

<style scoped>
.app-search-bar {
  width: 400px;
  margin-bottom: 16px;
}
</style> 