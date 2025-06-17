<template>
  <el-menu default-active="/app-list" class="sidebar-menu" router>
    <el-menu-item index="/app-list">应用管理</el-menu-item>
    <el-menu-item index="/growth-data">增长数据</el-menu-item>
    <el-menu-item index="/commercial-data">商业化数据</el-menu-item>
  </el-menu>
</template>

<script setup lang="ts">
// 侧边栏菜单组件，vue3+ts+element-plus
</script>

<style scoped>
.sidebar-menu {
  width: 180px;
  min-height: 100vh;
}
</style> 