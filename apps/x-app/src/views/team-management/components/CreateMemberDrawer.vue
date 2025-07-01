<template>
  <el-drawer
    v-model="visible"
    size="600px"
    direction="rtl"
    :before-close="handleClose"
    :show-close="false"
    class="create-member-drawer"
  >
    <!-- 自定义头部插槽 -->
    <template #header>
      <div class="custom-drawer-header">
        <span class="drawer-title">新增成员</span>
        <el-button link class="close-button" @click="handleClose">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </template>

    <div class="drawer-content">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="100px"
        class="create-member-form"
      >
        <!-- 邮箱 -->
        <el-form-item label="邮箱" prop="email" required>
          <el-input
            v-model="formData.email"
            placeholder="请输入需要授权人的邮箱"
            maxlength="100"
          />
          <div class="form-tip">请确认邮箱是否正确，请勿重复添加</div>
        </el-form-item>

        <!-- 联系电话 -->
        <el-form-item label="联系电话" prop="phone" required>
          <el-input
            v-model="formData.phone"
            placeholder="请输入需要授权人的联系电话"
            maxlength="20"
          />
        </el-form-item>

        <!-- 角色 -->
        <el-form-item label="角色" prop="role" required>
          <el-radio-group v-model="formData.role">
            <el-radio
              v-for="option in roleOptions"
              :key="option.value"
              :value="option.value"
            >
              {{ option.label }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 授权应用 -->
        <el-form-item
          v-if="formData.role === UserRole.APP_OWNER"
          label="授权应用"
          prop="authorizedApps"
          required
        >
          <el-select
            v-model="formData.authorizedApps"
            placeholder="请选择授权应用"
            multiple
            collapse-tags
            collapse-tags-tooltip
            style="width: 100%"
          >
            <el-option
              v-for="app in availableApps"
              :key="app.value"
              :label="app.label"
              :value="app.value"
            />
          </el-select>
        </el-form-item>

        <!-- 应用类型 -->
        <el-form-item
          v-if="formData.role === UserRole.APP_OWNER"
          label="应用类型"
        >
          <div class="app-type-display">小说阅读</div>
        </el-form-item>

        <!-- OS -->
        <el-form-item v-if="formData.role === UserRole.APP_OWNER" label="OS">
          <div class="os-checkboxes">
            <el-checkbox v-model="formData.ios" disabled>iOS</el-checkbox>
            <el-checkbox v-model="formData.android" disabled
              >Android</el-checkbox
            >
          </div>
        </el-form-item>

        <!-- 包名 -->
        <el-form-item v-if="formData.role === '应用负责人'" label="包名">
          <div class="package-name-display">id1234567890</div>
        </el-form-item>

        <!-- 登录密码 -->
        <el-form-item label="登录密码" prop="password" required>
          <div class="password-container">
            <el-input
              v-model="formData.password"
              :type="showPassword ? 'text' : 'password'"
              placeholder="请输入登录密码"
              maxlength="50"
              readonly
            />
            <el-button
              type="primary"
              link
              @click="generatePassword"
              class="generate-btn"
            >
              重新
            </el-button>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <!-- 底部操作按钮 -->
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button
          type="primary"
          @click="handleSubmit"
          :loading="submitLoading"
        >
          确认
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { type FormInstance, type FormRules } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
import { UserRole } from '@/types/team';
import type { AppOption, MemberFormData, RoleOption } from '@/types/team';

// 组件属性接口
interface Props {
  modelValue: boolean;
}

// 组件事件接口
interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'success', data: MemberFormData): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formRef = ref<FormInstance>();
const submitLoading = ref(false);
const showPassword = ref(false);

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const formData = reactive<MemberFormData>({
  email: '',
  phone: '',
  role: UserRole.ADMIN,
  authorizedApps: [],
  ios: true,
  android: true,
  password: '',
});

// 可用应用列表
const availableApps = ref<AppOption[]>([
  { label: 'APP1', value: 'app1', description: 'iOS应用' },
  { label: 'APP2', value: 'app2', description: 'Android应用' },
  { label: 'APP3', value: 'app3', description: '跨平台应用' },
]);

// 角色选项列表
const roleOptions: RoleOption[] = [
  { label: UserRole.ADMIN, value: UserRole.ADMIN, description: '拥有所有权限' },
  {
    label: UserRole.APP_OWNER,
    value: UserRole.APP_OWNER,
    description: '管理指定应用',
  },
];

// 表单验证规则
const formRules: FormRules = {
  email: [
    { required: true, message: '请输入邮箱', trigger: 'blur' },
    {
      type: 'email',
      message: '请输入正确的邮箱格式',
      trigger: ['blur', 'change'],
    },
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号码',
      trigger: ['blur', 'change'],
    },
  ],
  role: [
    { required: true, message: '请选择角色', trigger: 'change' },
    {
      validator: (_rule, value: UserRole, callback) => {
        if (Object.values(UserRole).includes(value)) {
          callback();
        } else {
          callback(new Error('请选择有效的角色'));
        }
      },
      trigger: 'change',
    },
  ],
  authorizedApps: [
    {
      required: true,
      message: '请选择授权应用',
      trigger: 'change',
      validator: (_rule, value: string[], callback) => {
        if (
          formData.role === UserRole.APP_OWNER &&
          (!value || value.length === 0)
        ) {
          callback(new Error('应用负责人必须选择授权应用'));
        } else {
          callback();
        }
      },
    },
  ],
  password: [
    { required: true, message: '请输入登录密码', trigger: 'blur' },
    {
      min: 6,
      max: 20,
      message: '密码长度应为6-20位',
      trigger: ['blur', 'change'],
    },
  ],
};

// 生成随机密码
const generatePassword = () => {
  const chars =
    'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789';
  let password = '';
  for (let i = 0; i < 8; i++) {
    password += chars.charAt(Math.floor(Math.random() * chars.length));
  }
  formData.password = password;
};

// 监听角色变化，清空授权应用
// 监听角色变化，管理员角色时清空授权应用
watch(
  () => formData.role,
  (newRole: UserRole) => {
    if (newRole === UserRole.ADMIN) {
      formData.authorizedApps = [];
    }
  }
);

// 监听抽屉打开，生成默认密码
watch(
  () => visible.value,
  (newVisible) => {
    if (newVisible && !formData.password) {
      generatePassword();
    }
  }
);

// 关闭抽屉
const handleClose = () => {
  visible.value = false;
  resetForm();
};

// 重置表单
const resetForm = () => {
  formRef.value?.resetFields();
  Object.assign(formData, {
    email: '',
    phone: '',
    role: UserRole.ADMIN,
    authorizedApps: [],
    ios: true,
    android: true,
    password: '',
  } as MemberFormData);
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    submitLoading.value = true;

    // 模拟API调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    // 发送成功事件
    emit('success', {
      email: formData.email,
      phone: formData.phone,
      role: formData.role,
      authorizedApps: formData.authorizedApps,
      password: formData.password,
      ios: formData.ios,
      android: formData.android,
    });

    handleClose();
  } catch (error) {
    console.error('表单验证失败:', error);
  } finally {
    submitLoading.value = false;
  }
};
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

// 抽屉样式变量
$drawer-border-color: #f0f0f0;

.create-member-drawer {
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
    padding: 16px 24px;
    border-top: 1px solid $drawer-border-color;
    margin-top: auto;
  }
}

.custom-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 0;
  background: #fff;

  .drawer-title {
    font-size: 16px;
    font-weight: 500;
    color: $text-dark;
  }

  .close-button {
    color: $text-secondary;
    font-size: 16px;

    &:hover {
      color: $text-dark;
    }
  }
}

.drawer-content {
  flex: 1;
  padding: 24px;
  overflow-y: auto;
}

.create-member-form {
  .el-form-item {
    margin-bottom: 24px;
  }

  .form-tip {
    font-size: 12px;
    color: $text-secondary;
    margin-top: 4px;
    line-height: 1.4;
  }

  .form-description {
    color: $text-secondary;
  }

  .form-label {
    color: $text-dark;
  }

  .app-type-display {
    color: $text-dark;
    font-size: 14px;
  }

  .os-checkboxes {
    display: flex;
    gap: 16px;

    .el-checkbox {
      :deep(.el-checkbox__input.is-disabled .el-checkbox__inner) {
        background-color: $primary-color;
        border-color: $primary-color;
      }

      :deep(.el-checkbox__input.is-disabled + .el-checkbox__label) {
        color: $text-dark;
      }
    }
  }

  .package-name-display {
    color: $text-dark;
    font-size: 14px;
  }

  .password-container {
    display: flex;
    gap: 8px;
    align-items: center;

    .el-input {
      flex: 1;
    }

    .generate-btn {
      flex-shrink: 0;
    }
  }
}

.drawer-footer {
  padding: 20px 24px 0 24px;
  border-top: 1px solid $border-color;
  @include display-flex;
  justify-content: flex-end;
  gap: 12px;
  background: $bg-white;
}

// 响应式设计
@include tablet {
  .drawer-content {
    padding: 20px;
  }

  :deep(.el-drawer__footer) {
    padding: 12px 20px;
  }
}

@include mobile {
  .create-member-drawer {
    :deep(.el-drawer) {
      width: 100% !important;
    }
  }

  .drawer-content {
    padding: 16px;
  }

  :deep(.el-drawer__footer) {
    padding: 12px 16px;
  }

  .create-member-form {
    .el-form-item {
      margin-bottom: 20px;
    }

    .os-checkboxes {
      gap: 12px;
    }

    .password-container {
      flex-direction: column;
      align-items: stretch;
      gap: 8px;
    }
  }

  .drawer-footer {
    padding: 12px 16px;

    .el-button {
      flex: 1;
    }
  }
}

@include small-mobile {
  .drawer-content {
    padding: 12px;
  }

  :deep(.el-drawer__footer) {
    padding: 8px 12px;
  }

  .create-member-form {
    .el-form-item {
      margin-bottom: 16px;
    }
  }
}
</style>
