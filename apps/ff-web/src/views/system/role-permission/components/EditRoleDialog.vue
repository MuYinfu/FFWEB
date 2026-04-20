<template>
  <el-dialog
    v-model="visible"
    title="修改角色"
    width="520px"
    :close-on-click-modal="false"
  >
    <el-form ref="formRef" :model="formData" :rules="rules" label-width="90px">
      <el-form-item label="角色名称" prop="role_name" required>
        <el-input
          v-model="formData.role_name"
          maxlength="64"
          placeholder="请输入角色名称"
        />
      </el-form-item>
    </el-form>
    <template #footer>
      <el-button @click="visible = false">取消</el-button>
      <el-button type="primary" :loading="loading" @click="onSubmit">确认</el-button>
    </template>
  </el-dialog>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';

interface Props {
  modelValue: boolean;
  roleName: string;
  loading?: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'submit', roleName: string): void;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
});
const emit = defineEmits<Emits>();

const formRef = ref<FormInstance>();
const formData = reactive({
  role_name: '',
});

const rules: FormRules = {
  role_name: [{ required: true, message: '请输入角色名称', trigger: 'blur' }],
};

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

watch(
  () => props.modelValue,
  (show) => {
    if (show) {
      formData.role_name = props.roleName;
    }
  }
);

const onSubmit = async () => {
  if (!formRef.value) return;
  await formRef.value.validate();
  emit('submit', formData.role_name.trim());
};
</script>
