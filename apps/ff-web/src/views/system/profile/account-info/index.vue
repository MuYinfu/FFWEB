<template>
  <div class="account-info-container">
    <div class="page-header">
      <h2 class="page-title">账号信息</h2>
    </div>

    <div class="content-wrapper">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="120px"
        class="account-form"
      >
        <el-form-item label="公司名称" prop="companyName">
          <el-input
            v-model="formData.companyName"
            placeholder="公司名称"
            disabled
          />
        </el-form-item>

        <el-form-item label="账号名称" prop="accountName">
          <el-input
            v-model="formData.accountName"
            placeholder="请填写账号名称"
            maxlength="10"
            :disabled="!isEditing"
          />
        </el-form-item>

        <el-form-item label="登录邮箱" prop="email">
          <el-input
            v-model="formData.email"
            placeholder="登录邮箱"
            disabled
          />
        </el-form-item>

        <el-form-item label="联系电话" prop="phone">
          <el-input
            v-model="formData.phone"
            placeholder="请输入联系电话"
            maxlength="11"
            :disabled="!isEditing"
            @input="onPhoneInput"
          />
        </el-form-item>

        <el-form-item>
          <div class="form-actions">
            <el-button v-if="!isEditing" type="primary" @click="startEdit">
              编辑信息
            </el-button>
            <template v-else>
              <el-button @click="cancelEdit">取消</el-button>
              <el-button type="primary" :loading="saving" @click="saveChanges">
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
import { getPortalProfile, updatePortalProfile } from '@/api/profile';
import { authManager } from '@/utils/auth';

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

const snapshot = reactive<AccountFormData>({
  companyName: '',
  accountName: '',
  email: '',
  phone: '',
});

/** 与注册页一致：11 位、号段 1[3-9] */
const PHONE_PATTERN = /^1[3-9]\d{9}$/;

const formRules: FormRules<AccountFormData> = {
  companyName: [{ required: true, message: '公司名称不能为空', trigger: 'blur' }],
  accountName: [{ required: true, message: '请填写账号名称', trigger: 'blur' }],
  email: [{ required: true, message: '登录邮箱不能为空', trigger: 'blur' }],
  phone: [
    { required: true, message: '请输入联系电话', trigger: 'blur' },
    {
      pattern: PHONE_PATTERN,
      message: '请确认手机号码是否正确',
      trigger: 'blur',
    },
  ],
};

const copyForm = (from: AccountFormData, to: AccountFormData) => {
  to.companyName = from.companyName;
  to.accountName = from.accountName;
  to.email = from.email;
  to.phone = from.phone;
};

const loadAccountInfo = async () => {
  try {
    const data = await getPortalProfile();
    formData.companyName = data.company_name || '';
    formData.accountName = data.account_name || '';
    formData.email = data.email || '';
    formData.phone = data.phone || '';
    copyForm(formData, snapshot);
  } catch {
    ElMessage.error('加载账号信息失败');
  }
};

const onPhoneInput = (value: string) => {
  formData.phone = String(value).replace(/\D/g, '').slice(0, 11);
};

const startEdit = () => {
  isEditing.value = true;
};

const cancelEdit = () => {
  copyForm(snapshot, formData);
  isEditing.value = false;
  formRef.value?.clearValidate();
};

const saveChanges = async () => {
  if (!formRef.value) return;
  try {
    await formRef.value.validate();
  } catch {
    return;
  }
  const name = formData.accountName.trim();
  saving.value = true;
  try {
    await updatePortalProfile({
      account_name: name,
      phone: formData.phone.trim(),
    });
    copyForm(formData, snapshot);
    isEditing.value = false;
    formRef.value?.clearValidate();
    ElMessage.success('保存成功');

    const phoneNum = parseInt(formData.phone.replace(/\D/g, ''), 10);
    authManager.updateUserInfo({
      username: name,
      account_name: name,
      phone_number: Number.isFinite(phoneNum) ? phoneNum : 0,
    });
  } catch {
    /* 错误由 http 拦截器提示 */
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

@include mobile {
  .account-info-container {
    padding: $spacing-large;
  }

  .account-form {
    :deep(.el-form-item__label) {
      width: 100px !important;
    }
  }
}
</style>
