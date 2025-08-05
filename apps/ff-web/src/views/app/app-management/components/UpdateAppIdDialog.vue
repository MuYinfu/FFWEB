<template>
  <el-dialog
    v-model="visible"
    width="500px"
    :close-on-click-modal="false"
    :close-on-press-escape="false"
    :show-close="false"
    @close="handleClose"
  >
    <template #header>
      <div class="custom-dialog-header">
        <span class="dialog-title">应用ID更新</span>
        <el-button
          link
          class="close-button"
          @click="handleClose"
        >
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </template>

    <div class="dialog-content">
      <!-- 上架状态 -->
      <div class="form-item">
        <label class="form-label required">上架状态</label>
        <el-radio-group v-model="formData.status" class="status-radio-group">
          <el-radio value="app-store">App Store已上架</el-radio>
        </el-radio-group>
      </div>

      <!-- 应用ID -->
      <div class="form-item">
        <label class="form-label required">应用ID</label>
        <el-input
          v-model="formData.appId"
          placeholder="请输入应用ID"
          :class="{ 'error': errors.appId }"
          @input="clearError('appId')"
        />
        <div v-if="errors.appId" class="error-message">{{ errors.appId }}</div>
        <div v-if="showAddFailureMessage" class="failure-message">
          添加失败：您的账户中已经添加了这个 app。
        </div>
      </div>
    </div>

    <template #footer>
      <div class="dialog-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button 
          type="primary" 
          @click="handleConfirm"
          :loading="loading"
        >
          确定
        </el-button>
      </div>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { reactive, ref, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';

interface UpdateAppIdFormData {
  status: string;
  appId: string;
}

interface ValidationErrors {
  appId?: string;
}

interface Props {
  modelValue: boolean;
  platformName?: string;
  fieldLabel?: string;
  currentValue?: string;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'confirm', data: UpdateAppIdFormData): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 控制弹窗显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 表单数据
const formData = reactive<UpdateAppIdFormData>({
  status: 'app-store',
  appId: '',
});

// 验证错误
const errors = reactive<ValidationErrors>({});

// 加载状态
const loading = ref(false);

// 显示添加失败消息
const showAddFailureMessage = ref(false);

// 监听弹窗打开，初始化表单数据
watch(
  () => props.modelValue,
  (isVisible) => {
    if (isVisible) {
      // 重置表单
      formData.status = 'app-store';
      formData.appId = props.currentValue || '';
      
      // 清空错误和消息
      Object.keys(errors).forEach((key) => {
        delete errors[key as keyof ValidationErrors];
      });
      showAddFailureMessage.value = false;
    }
  }
);

// 清除错误
const clearError = (field: keyof ValidationErrors) => {
  if (errors[field]) {
    delete errors[field];
  }
  showAddFailureMessage.value = false;
};

// 表单验证
const validateForm = (): boolean => {
  // 清空之前的错误
  Object.keys(errors).forEach((key) => {
    delete errors[key as keyof ValidationErrors];
  });

  let isValid = true;

  // 验证应用ID
  if (!formData.appId.trim()) {
    errors.appId = '应用ID为必填项';
    isValid = false;
  } else if (!/^\d+$/.test(formData.appId.trim())) {
    errors.appId = '应用ID必须为数字';
    isValid = false;
  }

  return isValid;
};

// 处理确认
const handleConfirm = async () => {
  if (!validateForm()) {
    return;
  }

  loading.value = true;
  showAddFailureMessage.value = false;

  try {
    // 模拟API调用
    await new Promise((resolve, reject) => {
      setTimeout(() => {
        // 模拟已存在的应用ID错误
        if (formData.appId === '123456789') {
          showAddFailureMessage.value = true;
          reject(new Error('应用ID已存在'));
        } else {
          resolve(true);
        }
      }, 1000);
    });

    emit('confirm', { ...formData });
    ElMessage.success('应用ID更新成功');
    handleClose();
  } catch (error) {
    // 错误已通过 showAddFailureMessage 显示，不需要额外处理
  } finally {
    loading.value = false;
  }
};

// 处理关闭
const handleClose = () => {
  visible.value = false;
};
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.custom-dialog-header {
  @include display-flex;
  align-items: center;
  justify-content: space-between;
  width: 100%;

  .dialog-title {
    font-size: 18px;
    font-weight: 600;
    color: $text-dark;
  }

  .close-button {
    padding: $spacing-small;
    color: $text-medium;

    &:hover {
      background-color: $bg-hover;
      border-radius: $border-radius-tiny;
      color: $text-dark;
    }
  }
}

.dialog-content {
  padding: $spacing-large 0;
}

.form-item {
  margin-bottom: $spacing-xl;

  &:last-child {
    margin-bottom: 0;
  }
}

.form-label {
  display: block;
  font-size: 14px;
  color: $text-dark;
  margin-bottom: $spacing-small;
  font-weight: 500;

  &.required::after {
    content: ' *';
    color: $color-danger;
  }
}

.status-radio-group {
  width: 100%;

  :deep(.el-radio) {
    margin-right: 0;
    width: 100%;

    .el-radio__label {
      font-size: 14px;
      color: $text-dark;
    }
  }
}

.el-input {
  &.error {
    :deep(.el-input__wrapper) {
      border-color: $color-danger;
      box-shadow: 0 0 0 1px $color-danger inset;
    }
  }
}

.error-message {
  font-size: 12px;
  color: $color-danger;
  margin-top: $spacing-tiny;
  line-height: 1.4;
}

.failure-message {
  font-size: 12px;
  color: $color-danger;
  margin-top: $spacing-tiny;
  line-height: 1.4;
  background-color: #fef0f0;
  padding: $spacing-small;
  border-radius: $border-radius-tiny;
  border: 1px solid #fde2e2;
}

.dialog-footer {
  @include display-flex;
  justify-content: flex-end;
  gap: $spacing-medium;
  padding-top: $spacing-large;
  border-top: 1px solid $border-color;
}

// 覆盖 Element Plus 默认样式
:deep(.el-dialog) {
  border-radius: $border-radius-medium;
  
  .el-dialog__header {
    padding: $spacing-large $spacing-large 0;
    margin-right: 0;
  }

  .el-dialog__body {
    padding: 0 $spacing-large;
  }

  .el-dialog__footer {
    padding: 0 $spacing-large $spacing-large;
  }
}

:deep(.el-radio) {
  height: auto;
  line-height: 1.5;
  
  .el-radio__input {
    line-height: 1;
  }
  
  .el-radio__label {
    line-height: 1.5;
  }
}
</style>