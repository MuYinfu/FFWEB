<template>
    <el-tabs v-model="activeTab" class="app-tabs">
      <el-tab-pane label="中国" name="china" />
      <el-tab-pane label="海外" name="overseas" />
    </el-tabs>
  </template>
  
  <script setup lang="ts">
  import { ref } from 'vue'
  const activeTab = ref('china')
  </script>
  
  <style scoped>
  .app-tabs {
    margin-bottom: 16px;
  }
  </style>
  