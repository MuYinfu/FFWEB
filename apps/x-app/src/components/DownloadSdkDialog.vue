<template>
  <el-dialog
    v-model="visible"
    title="SDK 下载"
    width="600px"
    @close="handleClose"
  >
    <div>
      <p>感谢使用！请根据您的应用平台选择相应的 SDK 进行下载：</p>

      <div v-if="currentApp?.os === 'iOS'">
        <h4>iOS SDK 下载</h4>
        <p>点击下方链接下载 iOS 平台的 SDK 文件：</p>
        <el-link type="primary" href="#">iOS SDK v1.0.0 下载 (.zip)</el-link>
        <h5 style="margin-top: 15px;">集成步骤概要：</h5>
        <ol>
          <li>将下载的 SDK 文件添加到您的 Xcode 项目中。</li>
          <li>配置必要的项目设置和权限。</li>
          <li>在您的 AppDelegate 或适当的位置初始化 SDK。</li>
        </ol>
        <p style="margin-top: 10px;">详细集成文档请参考：<el-link type="primary" href="#">iOS 集成文档</el-link></p>
      </div>

      <div v-else-if="currentApp?.os === 'Android'">
        <h4>Android SDK 下载</h4>
        <p>点击下方链接下载 Android 平台的 SDK 文件：</p>
        <el-link type="primary" href="#">Android SDK v1.0.0 下载 (.aar)</el-link>
         <h5 style="margin-top: 15px;">集成步骤概要：</h5>
        <ol>
          <li>将下载的 SDK 文件添加到您的 Android Studio 项目中。</li>
          <li>在您的 build.gradle 文件中添加依赖。</li>
          <li>在您的 Application 类或适当的位置初始化 SDK。</li>
        </ol>
         <p style="margin-top: 10px;">详细集成文档请参考：<el-link type="primary" href="#">Android 集成文档</el-link></p>
      </div>

      <div v-else>
          <p>请在应用列表中选择具体的应用，以获取对应平台的 SDK 下载链接和指引。</p>
      </div>

    </div>

    <template #footer>
      <el-button @click="visible = false">关闭</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, defineExpose } from 'vue'

const visible = ref(false)
const currentApp = ref<{ os: string } | null>(null) // 存储当前应用信息，只关注os

const open = (app: { os: string }) => {
  console.log('Opening SDK Download dialog for', app)
  currentApp.value = app
  visible.value = true
}

const handleClose = () => {
  console.log('DownloadSdkDialog closed')
  currentApp.value = null // 关闭时清空数据
}

defineExpose({ visible, open })
</script>

<style scoped>
/* 样式可以根据需要调整 */
</style> 