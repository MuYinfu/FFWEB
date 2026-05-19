<template>
  <el-drawer
    v-model="visible"
    :title="drawerTitle"
    :size="600"
    @close="emit('close')"
  >
    <el-scrollbar height="calc(100vh - 120px)">
      <el-form
        v-if="isCreateMode || detail"
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        class="portal-drawer-form"
      >
        <el-form-item
          label="广告位"
          :prop="isCreateMode ? 'ad_slot_type' : undefined"
          required
        >
          <el-select
            v-model="form.ad_slot_type"
            placeholder="请选择广告位"
            style="width: 100%"
            :disabled="!isCreateMode"
          >
            <el-option
              v-for="t in AD_SLOT_TYPES"
              :key="t.value"
              :label="t.name"
              :value="t.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item
          label="OS"
          :prop="isCreateMode ? 'os' : undefined"
          required
        >
          <el-select
            v-model="form.os"
            placeholder="请选择OS"
            style="width: 100%"
            :disabled="!isCreateMode"
          >
            <el-option label="android" value="android" />
            <el-option label="iOS" value="iOS" />
          </el-select>
        </el-form-item>
        <el-form-item
          label="属性"
          :prop="isCreateMode ? 'slot_attr' : undefined"
          required
        >
          <el-radio-group v-model="form.slot_attr" :disabled="!isCreateMode">
            <el-radio :label="1">正式</el-radio>
            <el-radio :label="2">测试(测试预算)</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item
          v-if="showStatusField"
          label="广告请求"
          prop="status"
          required
        >
          <el-radio-group v-model="form.status">
            <el-radio :label="1">开启</el-radio>
            <el-radio :label="0">关闭</el-radio>
          </el-radio-group>
        </el-form-item>
        <el-form-item label="广告位名称" prop="ad_slot_name">
          <el-input
            v-model="form.ad_slot_name"
            placeholder="请输入广告位名称"
            maxlength="50"
            show-word-limit
            clearable
          />
        </el-form-item>
      </el-form>
    </el-scrollbar>
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="close">取消</el-button>
        <el-button type="primary" :loading="submitting" @click="submit">
          确定
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, ref, watch } from 'vue';
import type { FormInstance, FormRules } from 'element-plus';
import { ElMessage } from 'element-plus';
import { AD_SLOT_TYPES } from '@/constants/adSlotTypes';
import {
  sspPortalAdslotCreate,
  sspPortalAdslotGet,
  sspPortalAdslotUpdate,
  type SspPortalAdslotRow,
} from '@/api/ssp-portal';

const props = withDefaults(
  defineProps<{
    modelValue: boolean;
    mode?: 'create' | 'manage';
    adslotId?: number | null;
  }>(),
  {
    mode: 'create',
    adslotId: null,
  }
);

const emit = defineEmits<{
  'update:modelValue': [boolean];
  close: [];
  success: [];
}>();

const visible = ref(false);
const detail = ref<SspPortalAdslotRow | null>(null);
const formRef = ref<FormInstance>();
const submitting = ref(false);

const isCreateMode = computed(() => props.mode === 'create');

const drawerTitle = computed(() =>
  isCreateMode.value ? '广告位新建' : '配置管理'
);

const showStatusField = computed(() => form.slot_attr === 2);

const form = reactive({
  ad_slot_type: '',
  os: '',
  slot_attr: 1,
  status: 0,
  ad_slot_name: '',
});

const rules = computed<FormRules>(() => {
  const base: FormRules = {
    ad_slot_name: [
      { required: true, message: '请输入广告位名称', trigger: 'blur' },
      { max: 50, message: '最多50个字符', trigger: 'blur' },
    ],
  };
  if (isCreateMode.value) {
    base.ad_slot_type = [
      { required: true, message: '请选择广告位', trigger: 'change' },
    ];
    base.os = [{ required: true, message: '请选择OS', trigger: 'change' }];
    base.slot_attr = [
      { required: true, message: '请选择属性', trigger: 'change' },
    ];
  }
  return base;
});

const resetCreateForm = () => {
  form.ad_slot_type = '';
  form.os = '';
  form.slot_attr = 1;
  form.status = 0;
  form.ad_slot_name = '';
};

watch(
  () => props.modelValue,
  async (v) => {
    visible.value = v;
    if (!v) {
      detail.value = null;
      return;
    }
    if (isCreateMode.value) {
      resetCreateForm();
      return;
    }
    const id = props.adslotId;
    if (!id) {
      visible.value = false;
      return;
    }
    try {
      const d = await sspPortalAdslotGet(id);
      detail.value = d;
      form.ad_slot_type = d.ad_slot_type;
      form.os = d.os;
      form.slot_attr = d.slot_attr;
      form.ad_slot_name = d.ad_slot_name;
      form.status = d.status;
    } catch (e: unknown) {
      const err = e as { message?: string };
      ElMessage.error(err?.message || '加载失败');
      visible.value = false;
    }
  },
  { immediate: true }
);

watch(visible, (v) => emit('update:modelValue', v));

watch(
  () => form.slot_attr,
  (v) => {
    if (isCreateMode.value && v === 1) {
      form.status = 0;
    }
  }
);

const close = () => {
  visible.value = false;
  emit('close');
};

const submit = async () => {
  try {
    await formRef.value?.validate();
  } catch {
    return;
  }
  try {
    submitting.value = true;
    if (isCreateMode.value) {
      await sspPortalAdslotCreate({
        ad_slot_type: form.ad_slot_type,
        os: form.os,
        ad_slot_name: form.ad_slot_name.trim(),
        slot_attr: form.slot_attr,
        status: form.slot_attr === 2 ? form.status : 0,
      });
      ElMessage.success('创建成功');
    } else {
      if (!detail.value) return;
      await sspPortalAdslotUpdate({
        id: detail.value.id,
        ad_slot_name: form.ad_slot_name.trim(),
        status: form.slot_attr === 2 ? form.status : undefined,
      });
      ElMessage.success('保存成功');
    }
    visible.value = false;
    emit('success');
  } catch (e: unknown) {
    const err = e as { message?: string };
    console.log(err);
  } finally {
    submitting.value = false;
  }
};
</script>

<style scoped lang="scss">
@use '../../ssp-media-drawer' as *;
</style>
