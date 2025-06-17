<template>
  <el-dialog
    v-model="visible"
    title="集成方式"
    width="700px"
    @close="handleClose"
  >
    <div>
      <p>请根据您的应用平台参考相应的集成方式：</p>

      <div v-if="currentApp?.os === 'iOS'">
        <h4>iOS 集成步骤</h4>
        <p>请按照以下步骤将 SDK 集成到您的 iOS 项目中：</p>
        <ol>
          <li>将 SDK 文件添加到项目中。</li>
          <li>配置依赖项和框架。</li>
          <li>在 `AppDelegate` 中初始化 SDK：</li>
        </ol>
        <pre><code>// Swift 示例
import YourSDK

func application(_ application: UIApplication, didFinishLaunchingWithOptions launchOptions: [UIApplication.LaunchOptionsKey: Any]?) -> Bool {
    YourSDK.initialize(appId: "{{ currentApp.id }}", options: launchOptions)
    return true
}</code></pre>
        <!-- TODO: 添加更多步骤和代码示例 -->
        <p style="margin-top: 15px;">详细集成文档请参考：<el-link type="primary" href="#">iOS 集成文档链接</el-link></p>
      </div>

      <div v-else-if="currentApp?.os === 'Android'">
        <h4>Android 集成步骤</h4>
        <p>请按照以下步骤将 SDK 集成到您的 Android 项目中：</p>
         <ol>
          <li>将 AAR 文件添加到您的 `libs` 目录，并在 `build.gradle (app)` 中添加依赖：</li>
        </ol>
        <pre><code>// build.gradle (app)
dependencies {
    // ... 其他依赖
    implementation files('libs/your-sdk.aar')
}</code></pre>
         <ol start="2">
             <li>在您的 `Application` 类中初始化 SDK：</li>
         </ol>
         <pre><code>// Kotlin 示例
import com.yourcompany.YourSDK
import android.app.Application

class MyApplication : Application() {
    override fun onCreate() {
        super.onCreate()
        YourSDK.init(this, "{{ currentApp.id }}")
    }
}</code></pre>
         <!-- TODO: 添加更多步骤和代码示例 -->
         <p style="margin-top: 15px;">详细集成文档请参考：<el-link type="primary" href="#">Android 集成文档链接</el-link></p>
      </div>

      <div v-else>
          <p>请在应用列表中选择具体的应用，以获取对应平台的集成方式指引。</p>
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
// 存储当前应用信息，关注os和id以便在代码示例中使用
const currentApp = ref<{ os?: string; id?: string } | null>(null)

const open = (app: { os?: string; id?: string }) => {
  console.log('Opening Integrate Method dialog for', app)
  currentApp.value = app
  visible.value = true
}

const handleClose = () => {
  console.log('IntegrateMethodDialog closed')
  currentApp.value = null // 关闭时清空数据
}

defineExpose({ visible, open })
</script>

<style scoped>
/* 样式可以根据需要调整 */
pre {
    background-color: #f5f5f5;
    padding: 10px;
    overflow-x: auto;
    border-radius: 4px;
}
code {
    font-family: Consolas, Monaco, 'Andale Mono', 'Ubuntu Mono', 'Courier New', monospace;
}
</style> 