<template>
  <el-drawer
    v-model="visible"
    title="SDK新建"
    :show-close="false"
    size="600px"
    direction="rtl"
    @close="handleClose"
  >
    <template #header>
      <div class="custom-drawer-header">
        <span class="drawer-title">SDK新建</span>
        <el-button class="close-button" link @click="handleClose">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </template>

    <div class="drawer-content">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
      >
        <!-- 国家地区 -->
        <el-form-item label="国家地区" prop="region">
          <el-radio-group v-model="formData.region">
            <el-radio :value="RegionTab.CHINA">中国</el-radio>
            <el-radio :value="RegionTab.OVERSEAS">海外</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- OS -->
        <el-form-item label="OS" prop="os">
          <el-radio-group v-model="formData.os">
            <el-radio :value="OSType.IOS">iOS</el-radio>
            <el-radio :value="OSType.ANDROID">Android</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 新SDK版本号 -->
        <el-form-item label="新SDK版本号" prop="version">
          <div class="version-input-container">
            <el-input
              v-model="formData.version"
              placeholder="请输入版本号"
              maxlength="5"
              show-word-limit
              @blur="validateVersion"
            />
            <el-button
              type="primary"
              class="upload-button"
              :loading="uploading"
              @click="handleFileUpload"
            >
              <el-icon v-if="!uploading"><Upload /></el-icon>
            </el-button>
          </div>
          <div v-if="versionError" class="error-text">{{ versionError }}</div>
          <div v-if="uploading" class="uploading-text">
            正在上传文件...
          </div>
          <div v-if="uploadedFileName && !uploading" class="uploaded-file">
            {{ uploadedFileName }}
          </div>
        </el-form-item>

        <!-- 上线状态 -->
        <el-form-item label="上线状态" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :value="SDKStatus.ONLINE">上线</el-radio>
            <el-radio :value="SDKStatus.OFFLINE">下线</el-radio>
          </el-radio-group>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确认
        </el-button>
      </div>
    </template>

    <!-- 隐藏的文件上传输入 -->
    <input
      ref="fileInputRef"
      type="file"
      style="display: none"
      :accept="fileAccept"
      @change="handleFileChange"
    />
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Close, Upload } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import {
  SDKStatus,
  OSType,
  RegionTab,
  type CreateSDKFormData,
} from '@/types/sdk';
import { uploadSdkFile } from '@/api/sdk';

interface Props {
  modelValue: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'success', data: CreateSDKFormData): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formRef = ref<FormInstance>();
const fileInputRef = ref<HTMLInputElement>();
const submitting = ref(false);
const versionError = ref('');
const uploadedFileName = ref('');
const uploadedFileUrl = ref('');
const uploading = ref(false);

// 表单数据
const formData = reactive<CreateSDKFormData>({
  region: RegionTab.OVERSEAS,
  os: OSType.IOS,
  version: '',
  status: SDKStatus.ONLINE,
});

// 模拟已存在的版本号数据
const existingVersions = {
  [OSType.IOS]: ['0.9', '1.0'],
  [OSType.ANDROID]: ['1.1', '1.2'],
};

// 根据选择的OS计算文件接受类型
const fileAccept = computed(() => {
  return formData.os === OSType.IOS ? '.framework' : '.aar';
});

// 表单验证规则
const formRules: FormRules = {
  region: [{ required: true, message: '请选择国家地区', trigger: 'change' }],
  os: [{ required: true, message: '请选择操作系统', trigger: 'change' }],
  version: [
    { required: true, message: '请输入SDK版本号', trigger: 'blur' },
    { max: 5, message: '版本号最多5个字符', trigger: 'blur' },
  ],
  status: [{ required: true, message: '请选择上线状态', trigger: 'change' }],
};

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 监听OS变化，清空上传的文件
watch(
  () => formData.os,
  () => {
    uploadedFileName.value = '';
    uploadedFileUrl.value = '';
    uploading.value = false;
    if (fileInputRef.value) {
      fileInputRef.value.value = '';
    }
  }
);

// 验证版本号是否重复
const validateVersion = () => {
  versionError.value = '';
  if (formData.version && formData.os) {
    const versions = existingVersions[formData.os] || [];
    if (versions.includes(formData.version)) {
      versionError.value = '该版本号已存在';
    }
  }
};

// 处理文件上传
const handleFileUpload = () => {
  if (!formData.os) {
    ElMessage.warning('请先选择操作系统');
    return;
  }
  fileInputRef.value?.click();
};

// 处理文件选择
const handleFileChange = async (event: Event) => {
  const target = event.target as HTMLInputElement;
  const file = target.files?.[0];

  if (file) {
    const fileName = file.name;
    const fileExtension = fileName.substring(fileName.lastIndexOf('.'));
    const expectedExtension =
      formData.os === OSType.IOS ? '.framework' : '.aar';

    if (fileExtension !== expectedExtension) {
      ElMessage.error(`${formData.os}平台请上传${expectedExtension}格式的文件`);
      target.value = '';
      return;
    }

    // 开始上传文件
    uploading.value = true;
    try {
      const response = await uploadSdkFile(file);
      uploadedFileName.value = fileName;
      uploadedFileUrl.value = response.url;
      ElMessage.success('文件上传成功');
    } catch (error) {
      console.error('文件上传失败:', error);
      ElMessage.error('文件上传失败，请重试');
      target.value = '';
    } finally {
      uploading.value = false;
    }
  }
};

// 处理关闭
const handleClose = () => {
  resetForm();
  visible.value = false;
};

// 重置表单
const resetForm = () => {
  formData.region = RegionTab.OVERSEAS;
  formData.os = OSType.IOS;
  formData.version = '';
  formData.status = SDKStatus.ONLINE;
  versionError.value = '';
  uploadedFileName.value = '';
  uploadedFileUrl.value = '';
  uploading.value = false;
  if (fileInputRef.value) {
    fileInputRef.value.value = '';
  }
  formRef.value?.clearValidate();
};

// 处理提交
const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    // 检查版本号是否重复
    if (versionError.value) {
      return;
    }

    // 检查是否上传了文件
    if (!uploadedFileName.value) {
      ElMessage.warning('请上传SDK文件');
      return;
    }

    submitting.value = true;

    try {
      // 这里可以调用创建SDK的API
      // const response = await createSdk({
      //   ...formData,
      //   fileName: uploadedFileName.value,
      //   fileUrl: uploadedFileUrl.value,
      // });
      
      // 模拟API调用延迟
      await new Promise((resolve) => setTimeout(resolve, 1000));
      
      ElMessage.success('SDK创建成功');
      emit('success', {
        ...formData,
        fileName: uploadedFileName.value,
        fileUrl: uploadedFileUrl.value,
      });
      handleClose();
    } catch (error) {
      console.error('SDK创建失败:', error);
      ElMessage.error('SDK创建失败，请重试');
    }
  } catch (error) {
    console.error('表单验证失败:', error);
  } finally {
    submitting.value = false;
  }
};

// 监听抽屉打开，重置表单
watch(visible, (newVal) => {
  if (newVal) {
    resetForm();
  }
});
</script>

<style scoped lang="scss">
.custom-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 0;
  background: #fff;

  .drawer-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
  }

  .close-button {
    padding: 8px;

    &:hover {
      background-color: #f5f7fa;
      border-radius: 4px;
    }
  }
}

.drawer-content {
  padding: 20px;
  height: calc(100vh - 140px);
  overflow-y: auto;
}

.version-input-container {
  display: flex;
  gap: 8px;
  align-items: flex-start;

  .el-input {
    flex: 1;
  }

  .upload-button {
    flex-shrink: 0;
    height: 32px;
    width: 40px;
    padding: 0;
    display: flex;
    align-items: center;
    justify-content: center;
  }
}

.error-text {
  color: #f56c6c;
  font-size: 12px;
  margin-top: 4px;
  line-height: 1.2;
}

.uploaded-file {
  color: #409eff;
  font-size: 12px;
  margin-top: 4px;
  line-height: 1.2;
}

.uploading-text {
  color: #e6a23c;
  font-size: 12px;
  margin-top: 4px;
  line-height: 1.2;
}

.drawer-footer {
  padding: 20px 24px 0 24px;
  border-top: 1px solid $border-color;
  @include display-flex;
  justify-content: flex-end;
  gap: 12px;
  background: $bg-white;
}

:deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 0;
}

:deep(.el-drawer__body) {
  padding: 0;
  display: flex;
  flex-direction: column;
}

:deep(.el-form-item__label) {
  font-weight: 500;
  color: #606266;
}

:deep(.el-radio-group) {
  display: flex;
  gap: 20px;
}

:deep(.el-radio) {
  margin-right: 0;
}
</style>
