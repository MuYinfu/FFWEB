<template>
  <div class="account-info-container">
    <div class="page-header">
      <h2 class="page-title">账号信息</h2>
      <!--      <p class="page-description">管理您的基本账号信息</p>-->
    </div>

    <div class="content-wrapper">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="rules"
        label-width="120px"
        class="account-form"
      >
        <el-form-item label="公司名称" prop="companyName">
          <el-input
            v-model="formData.companyName"
            placeholder="请输入公司名称"
            :disabled="!isEditing"
          />
        </el-form-item>

        <el-form-item label="账号名称" prop="accountName">
          <el-input
            v-model="formData.accountName"
            placeholder="请输入账号名称"
            :disabled="!isEditing"
          />
        </el-form-item>

        <el-form-item label="登录邮箱" prop="email">
          <el-input
            v-model="formData.email"
            placeholder="请输入邮箱地址"
            :disabled="!isEditing"
          />
        </el-form-item>

        <el-form-item label="联系电话" prop="phone">
          <el-input
            v-model="formData.phone"
            placeholder="请输入联系电话"
            :disabled="!isEditing"
          />
        </el-form-item>

        <el-form-item>
          <div class="form-actions">
            <el-button v-if="!isEditing" type="primary" @click="startEdit">
              编辑信息
            </el-button>
            <template v-else>
              <el-button @click="cancelEdit">取消</el-button>
              <el-button type="primary" @click="saveChanges" :loading="saving">
                保存
              </el-button>
            </template>
          </div>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';

interface AccountFormData {
  companyName: string;
  accountName: string;
  email: string;
  phone: string;
}

const formRef = ref<FormInstance>();
const isEditing = ref(false);
const saving = ref(false);

const formData = reactive<AccountFormData>({
  companyName: '',
  accountName: '',
  email: '',
  phone: '',
});

const originalData = reactive<AccountFormData>({
  companyName: '',
  accountName: '',
  email: '',
  phone: '',
});

const rules: FormRules<AccountFormData> = {
  companyName: [
    { required: true, message: '请输入公司名称', trigger: 'blur' },
    {
      min: 2,
      max: 50,
      message: '公司名称长度在 2 到 50 个字符',
      trigger: 'blur',
    },
  ],
  accountName: [
    { required: true, message: '请输入账号名称', trigger: 'blur' },
    {
      min: 2,
      max: 30,
      message: '账号名称长度在 2 到 30 个字符',
      trigger: 'blur',
    },
  ],
  email: [
    { required: true, message: '请输入邮箱地址', trigger: 'blur' },
    { type: 'email', message: '请输入正确的邮箱地址', trigger: 'blur' },
  ],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    {
      pattern: /^1[3-9]\d{9}$/,
      message: '请输入正确的手机号码',
      trigger: 'blur',
    },
  ],
};

const loadAccountInfo = async () => {
  try {
    // 模拟API调用
    const mockData = {
      companyName: '追觅科技',
      accountName: '开发者名',
      email: '111@qq.com',
      phone: '13912341234',
    };

    Object.assign(formData, mockData);
    Object.assign(originalData, mockData);
  } catch (error) {
    ElMessage.error('加载账号信息失败');
  }
};

const startEdit = () => {
  isEditing.value = true;
};

const cancelEdit = () => {
  Object.assign(formData, originalData);
  isEditing.value = false;
  formRef.value?.clearValidate();
};

const saveChanges = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    saving.value = true;

    // 模拟API调用
    await new Promise((resolve) => setTimeout(resolve, 1000));

    Object.assign(originalData, formData);
    isEditing.value = false;
    ElMessage.success('保存成功');
  } catch (error) {
    ElMessage.error('保存失败');
  } finally {
    saving.value = false;
  }
};

onMounted(() => {
  loadAccountInfo();
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.account-info-container {
  padding: $spacing-xl;
  max-width: 800px;
  background: $bg-white;
  border-radius: $border-radius-xs;
  box-shadow: $shadow-light;
}

.page-header {
  margin-bottom: $spacing-xxxl;

  .page-title {
    font-size: 24px;
    font-weight: 600;
    color: $text-dark;
    margin: 0 0 $spacing-small 0;
  }

  .page-description {
    color: $text-medium;
    margin: 0;
    font-size: 14px;
  }
}

.content-wrapper {
  margin-bottom: $spacing-xl;
}

.account-form {
  .el-form-item {
    margin-bottom: $spacing-xl;

    :deep(.el-form-item__label) {
      font-weight: 500;
      color: $text-dark;
    }

    :deep(.el-input__wrapper) {
      border-radius: $border-radius-tiny;

      &.is-disabled {
        background-color: $bg-light;
      }
    }
  }
}

.form-actions {
  @include display-flex;
  gap: $spacing-medium;

  .el-button {
    min-width: 80px;
  }
}

// 响应式设计
@include mobile {
  .account-info-container {
    padding: $spacing-large;
  }

  .content-wrapper {
    padding: $spacing-large;
  }

  .account-form {
    :deep(.el-form-item__label) {
      width: 100px !important;
    }
  }
}
</style>
