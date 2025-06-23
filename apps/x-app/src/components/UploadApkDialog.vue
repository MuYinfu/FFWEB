<template>
  <el-dialog
    v-model="visible"
    title="Apk 上传"
    width="600px"
    @close="handleClose"
  >
    <div>
      <el-upload
        class="upload-demo"
        drag
        action="YOUR_UPLOAD_URL"
        :limit="1"
        accept=".apk"
        :on-exceed="handleExceed"
        :auto-upload="false"
        :on-success="handleUploadSuccess"
        :on-error="handleUploadError"
        :on-remove="handleRemove"
        :file-list="fileList"
        ref="uploadRef"
      >
        <el-icon class="el-icon--upload"><upload-filled /></el-icon>
        <div class="el-upload__text">将文件拖到此处，或 <em>点击上传</em></div>
        <template #tip>
          <div class="el-upload__tip">
            支持 **.apk** 格式文件，大小不超过 **100MB**。
          </div>
        </template>
      </el-upload>
    </div>

    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" @click="submitUpload">上传</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, defineExpose } from 'vue';
import { UploadFilled } from '@element-plus/icons-vue';
import { ElMessage, ElUpload } from 'element-plus';

const visible = ref(false);
const fileList = ref<any[]>([]);
const uploadRef = ref<InstanceType<typeof ElUpload> | null>(null);

const open = (app: any) => {
  console.log('Opening Apk Upload dialog for', app);
  // TODO: 根据app显示不同的上传信息或限制
  visible.value = true;
};

const handleClose = () => {
  console.log('UploadApkDialog closed');
  // 关闭弹窗时清空文件列表并清除上传状态
  fileList.value = [];
  if (uploadRef.value) {
    uploadRef.value.clearFiles(); // 清除已上传或待上传文件
  }
};

// 手动触发上传
const submitUpload = () => {
  if (uploadRef.value) {
    uploadRef.value.submit(); // 调用上传组件的submit方法
  }
};

const handleUploadSuccess = (response: any, file: any) => {
  console.log('Upload success', response, file);
  ElMessage.success(`${file.name} 上传成功！`);
  // TODO: 处理上传成功后的逻辑，例如显示上传状态或关闭弹窗
  visible.value = false; // 示例：上传成功后关闭弹窗
};

const handleUploadError = (error: Error, file: any) => {
  console.error('Upload error', error, file);
  ElMessage.error(`${file.name} 上传失败！`);
  // TODO: 处理上传失败后的逻辑
};

const handleRemove = (file: any) => {
  console.log('File removed', file);
  // TODO: 处理文件移除逻辑，例如取消上传或从已上传列表中移除
};

const handleExceed = (files: any[], uploadFiles: any[]) => {
  ElMessage.warning(
    `当前限制选择 1 个文件，本次选择了 ${files.length} 个文件，共选择了 ${files.length + uploadFiles.length} 个文件`
  );
  // TODO: 处理超出文件数量限制的情况
};

// const handleConfirm = () => {
//   console.log('Apk upload confirmed', fileList.value)
//   // 这个按钮在手动上传模式下可以用于其他确认操作，
//   // 如果上传逻辑在submitUpload中，这里可能不需要特别处理
//   // visible.value = false
// }

defineExpose({ visible, open });
</script>

<style scoped>
.upload-demo .el-upload-dragger {
  width: 100%;
}
</style>
