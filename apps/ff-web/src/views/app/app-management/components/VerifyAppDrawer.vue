<template>
  <el-drawer
    v-model="visible"
    title="应用ID验证"
    :show-close="false"
    size="600px"
    direction="rtl"
    @close="handleClose"
  >
    <template #header>
      <div class="custom-drawer-header">
        <span class="drawer-title">应用ID验证</span>
        <el-button class="close-button" link @click="handleClose">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </template>

    <div class="drawer-content">
      <!-- 应用信息 -->
      <div class="platform-section">
        <h3 class="platform-title">应用信息</h3>
        <div class="app-info">
          <div class="app-info-item">
            <div class="app-icon">
              <img :src="appInfo.icon" :alt="appInfo.name" />
            </div>
            <div class="app-details">
              <div class="app-name">{{ appInfo.name }}</div>
              <div class="app-meta">
                <span class="app-type">{{ appInfo.type }}</span>
                <span class="app-os">{{ appInfo.os }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- Adjust 平台验证 -->
      <div class="platform-section">
        <h3 class="platform-title">Adjust</h3>

        <!-- 应用ID/包名 -->
        <div class="id-item">
          <label class="id-label">应用ID/包名</label>
          <div class="id-value-container">
            <el-tooltip
              :content="adjustData.appIdOrPackage"
              placement="bottom-start"
              :disabled="adjustData.appIdOrPackage.length <= 20"
            >
              <span class="id-value ellipsis-text">{{
                adjustData.appIdOrPackage
              }}</span>
            </el-tooltip>
          </div>
        </div>

        <!-- 应用识别码 -->
        <div class="id-item">
          <label class="id-label">应用识别码</label>
          <div class="id-value-container">
            <span class="id-value">{{ adjustData.appIdentifier || '-' }}</span>
          </div>
        </div>

        <!-- App Store Connect 提示 -->
        <div class="app-store-connect-section">
          <div class="section-header">
            <span class="section-title">App Store Connect</span>
            <el-tooltip
              :content="appStoreConnectTooltip"
              placement="bottom-start"
              :show-after="300"
              :hide-after="100"
              popper-class="app-store-tooltip"
            >
              <el-icon class="help-icon"><QuestionFilled /></el-icon>
            </el-tooltip>
          </div>
        </div>

        <!-- Private Key -->
        <div class="id-item">
          <label class="id-label">
            Private Key
            <span class="required-mark">*</span>
          </label>
          <div class="id-value-container">
            <el-input
              v-model="formData.privateKey"
              ref="privateKeyInput"
              type="textarea"
              :rows="4"
              placeholder="请输入Private Key"
              :maxlength="500"
              show-word-limit
              :class="{ 'is-error': errors.privateKey }"
              @focus="handleInputFocus"
            />
          </div>
        </div>
        <div v-if="errors.privateKey" class="error-message">
          {{ errors.privateKey }}
        </div>

        <!-- Key ID -->
        <div class="id-item">
          <label class="id-label">
            Key ID
            <span class="required-mark">*</span>
          </label>
          <div class="id-value-container">
            <el-input
              v-model="formData.keyId"
              ref="keyIdInput"
              placeholder="请输入Key ID"
              :maxlength="20"
              show-word-limit
              :class="{ 'is-error': errors.keyId }"
              @focus="handleInputFocus"
            />
          </div>
        </div>
        <div v-if="errors.keyId" class="error-message">
          {{ errors.keyId }}
        </div>

        <!-- Issuer ID -->
        <div class="id-item">
          <label class="id-label">
            Issuer ID
            <span class="required-mark">*</span>
          </label>
          <div class="id-value-container">
            <el-input
              v-model="formData.issuerId"
              ref="issuerIdInput"
              placeholder="请输入Issuer ID"
              :maxlength="50"
              show-word-limit
              :class="{ 'is-error': errors.issuerId }"
              @focus="handleInputFocus"
            />
          </div>
        </div>
        <div v-if="errors.issuerId" class="error-message">
          {{ errors.issuerId }}
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm" :loading="loading">
          确认
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { reactive, computed, ref, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import { Close, QuestionFilled } from '@element-plus/icons-vue';
import type { AppDetail, VerifyAppFormData } from '@/types/app';

interface Props {
  modelValue: boolean;
  appData?: AppDetail;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'confirm', data: VerifyAppFormData): void;
}

interface ValidationErrors {
  privateKey?: string;
  keyId?: string;
  issuerId?: string;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 加载状态
const loading = ref(false);

// 应用信息
const appInfo = computed(() => {
  if (props.appData) {
    return {
      icon: new URL('@/assets/app-icon.svg', import.meta.url).href,
      name: props.appData.app_name,
      type: props.appData.app_type,
      os: props.appData.os === 1 ? 'iOS' : 'Android',
    };
  }
  return {
    icon: new URL('@/assets/app-icon.svg', import.meta.url).href,
    name: 'App Name1',
    type: '小说阅读',
    os: 'iOS',
  };
});

// Adjust 相关数据（只读）
const adjustData = computed(() => {
  if (props.appData) {
    // 根据操作系统类型解析应用ID或包名
    const appIdOrPackage = props.appData.package_name;

    return {
      appIdOrPackage,
      appIdentifier: '', // 这里应该从后端获取运营填写的值
    };
  }
  return {
    appIdOrPackage: '',
    appIdentifier: '',
  };
});

// 表单数据
const formData = reactive<VerifyAppFormData>({
  appId: props.appData?.id.toString() || '',
  appToken: '',
  privateKey: '',
  keyId: '',
  issuerId: '',
});

// 验证错误
const errors = reactive<ValidationErrors>({});

// App Store Connect 提示内容
const appStoreConnectTooltip = `1.登录您的App Store Connect账户，选择用户与权限(Users and Access)，然后选择集成(Integrations) 标签页。
2.选择App Store Connect API，按照说明生成API key。
3.为密钥输入名称并选择角色。该密钥应当具有Apple管理员(Admin)或应用经理(App Manager)权限。然后选择生成(Generate)。
4.现在您可以看到Key ID和Private Key了。注意：API密钥会被安全存储且只用于iOS验证目的。`;

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 输入框 ref
const privateKeyInput = ref();
const keyIdInput = ref();
const issuerIdInput = ref();

// 处理输入框聚焦
const handleInputFocus = (event: FocusEvent) => {
  // 确保输入框能正确获得焦点
  nextTick(() => {
    const target = event.target as HTMLInputElement | HTMLTextAreaElement;
    if (target && target.focus) {
      target.focus();
    }
  });
};

// 表单验证
const validateForm = (): boolean => {
  // 清空之前的错误
  Object.keys(errors).forEach((key) => {
    delete errors[key as keyof ValidationErrors];
  });

  let isValid = true;

  // 验证 Private Key
  if (!formData.privateKey.trim()) {
    errors.privateKey = 'Private Key 为必填项';
    isValid = false;
  } else if (formData.privateKey.length > 500) {
    errors.privateKey = 'Private Key 不能超过500个字符';
    isValid = false;
  }

  // 验证 Key ID
  if (!formData.keyId.trim()) {
    errors.keyId = 'Key ID 为必填项';
    isValid = false;
  } else if (formData.keyId.length > 20) {
    errors.keyId = 'Key ID 不能超过20个字符';
    isValid = false;
  }

  // 验证 Issuer ID
  if (!formData.issuerId.trim()) {
    errors.issuerId = 'Issuer ID 为必填项';
    isValid = false;
  } else if (formData.issuerId.length > 50) {
    errors.issuerId = 'Issuer ID 不能超过50个字符';
    isValid = false;
  }

  return isValid;
};

// 处理关闭
const handleClose = () => {
  // 重置表单
  formData.privateKey = '';
  formData.keyId = '';
  formData.issuerId = '';

  // 清空错误
  Object.keys(errors).forEach((key) => {
    delete errors[key as keyof ValidationErrors];
  });

  visible.value = false;
};

// 处理确认
const handleConfirm = async () => {
  if (!validateForm()) {
    ElMessage.error('请检查表单填写是否正确');
    return;
  }

  loading.value = true;

  try {
    // 模拟API调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    emit('confirm', formData);
    ElMessage.success('应用验证信息已提交');
    handleClose();
  } catch (error) {
    ElMessage.error('提交失败，请重试');
  } finally {
    loading.value = false;
  }
};
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.custom-drawer-header {
  @include display-flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: $spacing-large;
  border-bottom: 1px solid $border-color;
  margin-bottom: 0;
  background: $bg-white;

  .drawer-title {
    font-size: 18px;
    font-weight: 600;
    color: $text-dark;
  }

  .close-button {
    padding: $spacing-small;

    &:hover {
      background-color: $bg-hover;
      border-radius: $border-radius-tiny;
    }
  }
}

.drawer-content {
  padding: $spacing-large;
  overflow-y: auto;
}

.platform-section {
  margin-bottom: $spacing-xxxl;

  &:last-child {
    margin-bottom: 0;
  }
}

.platform-title {
  font-size: 16px;
  font-weight: 600;
  color: $text-dark;
  margin: 0 0 $spacing-large 0;
  padding-bottom: $spacing-small;
  border-bottom: 1px solid $border-color;
}

// 应用信息样式
.app-info {
  .app-info-item {
    @include display-flex;
    align-items: center;
    gap: $spacing-large;
  }

  .app-icon {
    width: 60px;
    height: 60px;
    border-radius: $border-radius-small;
    overflow: hidden;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .app-details {
    flex: 1;
  }

  .app-name {
    font-size: 16px;
    font-weight: 600;
    color: $text-dark;
    margin-bottom: $spacing-small;
  }

  .app-meta {
    @include display-flex;
    gap: $spacing-large;
    font-size: 14px;
    color: $text-medium;

    .app-type,
    .app-os {
      padding: 2px $spacing-small;
      background: $bg-light;
      border-radius: $border-radius-tiny;
    }
  }
}

// App Store Connect 部分
.app-store-connect-section {
  margin-bottom: $spacing-large;

  .section-header {
    @include display-flex;
    align-items: center;
    gap: $spacing-small;
    margin-bottom: $spacing-medium;
  }

  .section-title {
    font-size: 14px;
    font-weight: 500;
    color: $text-dark;
  }

  .help-icon {
    font-size: 16px;
    color: $text-medium;
    cursor: pointer;

    &:hover {
      color: $primary-color;
    }
  }
}

.id-item {
  @include display-flex;
  align-items: flex-start;
  margin-bottom: $spacing-large;

  &:last-child {
    margin-bottom: 0;
  }
}

.id-label {
  width: 200px;
  font-size: 14px;
  color: $text-medium;
  flex-shrink: 0;
  padding-top: $spacing-small;

  .required-mark {
    color: $color-danger;
    margin-left: 2px;
  }
}

.id-value-container {
  @include display-flex;
  align-items: center;
  gap: $spacing-medium;
  flex: 1;
  min-width: 0;

  .id-value {
    flex: 1;
    min-width: 0;
  }

  .el-tooltip__trigger {
    flex: 1;
    min-width: 0;
  }
}

.id-value {
  font-size: 14px;
  color: $text-dark;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;

  &.ellipsis-text {
    @include text-ellipsis;
    max-width: 100%;
    display: inline-block;
  }
}

.error-message {
  font-size: 12px;
  color: $color-danger;
  margin-top: $spacing-tiny;
  margin-left: 200px;
}

// 底部按钮
.drawer-footer {
  @include display-flex;
  justify-content: flex-end;
  gap: $spacing-medium;
  padding: $spacing-large $spacing-xl 0 $spacing-xl;
  border-top: 1px solid $border-color;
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

:deep(.el-drawer__footer) {
  margin-top: auto;
  padding: 0;
}

:deep(.el-tooltip__trigger) {
  cursor: pointer;
}

:deep(.el-input) {
  flex: 1;
}

:deep(.el-textarea) {
  flex: 1;
}

:deep(.is-error .el-input__wrapper) {
  border-color: $color-danger;
  box-shadow: 0 0 0 1px $color-danger inset;
}

:deep(.is-error .el-textarea__inner) {
  border-color: $color-danger;
  box-shadow: 0 0 0 1px $color-danger inset;
}
</style>

<style lang="scss">
// 全局样式，用于 tooltip
.app-store-tooltip {
  max-width: 400px;
  white-space: pre-line;
  line-height: 1.5;
}
</style>
