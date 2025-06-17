<template>
  <el-drawer v-model="visible" direction="rtl" size="240px">
    <el-menu>
      <el-menu-item index="1">基础信息</el-menu-item>
      <el-menu-item index="2">团队管理</el-menu-item>
      <el-menu-item index="3">退出登录</el-menu-item>
    </el-menu>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, defineExpose } from 'vue'
const visible = ref<boolean>(false)
defineExpose({ visible })
</script> 