<template>
  <el-drawer
    v-model="visible"
    title="SDK编辑"
    :show-close="false"
    size="600px"
    direction="rtl"
    @close="handleClose"
  >
    <template #header>
      <div class="custom-drawer-header">
        <span class="drawer-title">SDK编辑</span>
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
        <!-- 国家地区 (禁用) -->
        <el-form-item label="国家地区">
          <el-radio-group v-model="formData.region" disabled>
            <el-radio :value="RegionTab.CHINA">中国</el-radio>
            <el-radio :value="RegionTab.OVERSEAS">海外</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- OS (禁用) -->
        <el-form-item label="OS">
          <el-radio-group v-model="formData.os" disabled>
            <el-radio :value="OSType.IOS">iOS</el-radio>
            <el-radio :value="OSType.ANDROID">Android</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- SDK版本号 (禁用) -->
        <el-form-item label="SDK版本号">
          <div class="version-input-container">
            <el-input
              v-model="formData.version"
              placeholder="请输入版本号"
              maxlength="5"
              show-word-limit
              disabled
            />
            <el-button type="primary" class="upload-button" disabled>
              <el-icon><Upload /></el-icon>
            </el-button>
          </div>
        </el-form-item>

        <!-- 是否下线 -->
        <el-form-item label="是否下线" prop="status">
          <el-radio-group v-model="formData.status">
            <el-radio :value="SDKStatus.OFFLINE">是</el-radio>
            <el-radio :value="SDKStatus.ONLINE">否</el-radio>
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
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Close, Upload } from '@element-plus/icons-vue';
import type { FormInstance, FormRules } from 'element-plus';
import { SDKStatus, OSType, RegionTab, type SDK } from '@/types/sdk';

interface Props {
  modelValue: boolean;
  sdkData?: SDK;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'success', data: SDK): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formRef = ref<FormInstance>();
const submitting = ref(false);

// 表单数据
const formData = reactive<SDK>({
  id: '',
  region: RegionTab.OVERSEAS,
  os: OSType.IOS,
  version: '',
  status: SDKStatus.ONLINE,
  createTime: '',
  description: '',
  size: '',
});

// 表单验证规则
const formRules: FormRules = {
  status: [{ required: true, message: '请选择是否下线', trigger: 'change' }],
};

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 初始化表单数据
const initFormData = () => {
  if (props.sdkData) {
    Object.assign(formData, {
      ...props.sdkData,
      description: props.sdkData.description || '',
    });
  }
};

// 处理关闭
const handleClose = () => {
  visible.value = false;
};

// 处理提交
const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();

    submitting.value = true;

    // 模拟API调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // 模拟不同的响应情况
    const random = Math.random();
    if (random < 0.1) {
      // 10% 概率更新失败
      ElMessage.error('SDK更新失败，请重试！');
    } else {
      // 90% 概率更新成功
      ElMessage.success('SDK更新成功');
      const updatedData = {
        ...formData,
        updateTime: new Date().toISOString(),
      };
      emit('success', updatedData);
      handleClose();
    }
  } catch (error) {
    console.error('表单验证失败:', error);
  } finally {
    submitting.value = false;
  }
};

// 监听抽屉打开，初始化表单数据
watch(visible, (newVal) => {
  if (newVal) {
    initFormData();
  }
});

// 监听SDK数据变化
watch(
  () => props.sdkData,
  () => {
    if (visible.value) {
      initFormData();
    }
  },
  { deep: true }
);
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

.uploaded-file {
  color: #409eff;
  font-size: 12px;
  margin-top: 4px;
  line-height: 1.2;
}

.drawer-footer {
  padding: 20px 24px 0 24px;
  border-top: 1px solid #e5e7eb;
  display: flex;
  justify-content: flex-end;
  gap: 12px;
  background: #fff;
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
