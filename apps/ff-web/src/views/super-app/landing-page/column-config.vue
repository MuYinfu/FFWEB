<template>
  <div class="column-config-container">
    <div class="page-header">
      <h2>{{ isEdit ? '编辑栏目' : '新建栏目' }}</h2>
    </div>

    <div class="content">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        style="max-width: 600px"
      >
        <el-form-item label="栏目名称" prop="name">
          <el-input
            v-model="form.name"
            placeholder="请输入栏目名称"
            maxlength="50"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="栏目排序" prop="sort">
          <el-input-number
            v-model="form.sort"
            :min="1"
            :max="999"
            placeholder="请输入排序值"
          />
          <div class="form-tip">数值越小，排序越靠前</div>
        </el-form-item>

        <el-form-item label="上线时间" prop="onlineTime">
          <el-date-picker
            v-model="form.onlineTime"
            type="datetime"
            placeholder="请选择上线时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item label="栏目描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="4"
            placeholder="请输入栏目描述"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';

const router = useRouter();
const route = useRoute();

// 响应式数据
const formRef = ref<FormInstance>();
const submitting = ref(false);
const isEdit = ref(false);

// 表单数据
const form = reactive({
  name: '',
  sort: 1,
  onlineTime: '',
  description: '',
});

// 表单验证规则
const rules: FormRules = {
  name: [
    { required: true, message: '请输入栏目名称', trigger: 'blur' },
    {
      min: 2,
      max: 50,
      message: '栏目名称长度在 2 到 50 个字符',
      trigger: 'blur',
    },
  ],
  sort: [
    { required: true, message: '请输入排序值', trigger: 'blur' },
    {
      type: 'number',
      min: 1,
      max: 999,
      message: '排序值范围为 1-999',
      trigger: 'blur',
    },
  ],
  onlineTime: [
    { required: true, message: '请选择上线时间', trigger: 'change' },
  ],
};

// 方法
const handleSubmit = async () => {
  if (!formRef.value) return;

  try {
    await formRef.value.validate();
    submitting.value = true;

    // 模拟提交
    await new Promise((resolve) => setTimeout(resolve, 1000));

    ElMessage.success(isEdit.value ? '栏目更新成功' : '栏目创建成功');
    router.push('/super-app/landing-page/column-list');
  } catch (error) {
    console.error('表单验证失败:', error);
  } finally {
    submitting.value = false;
  }
};

const handleCancel = () => {
  router.back();
};

// 初始化
onMounted(() => {
  const id = route.query.id;
  if (id) {
    isEdit.value = true;
    // 模拟加载数据
    form.name = '示例栏目';
    form.sort = 1;
    form.onlineTime = '2024-01-01 10:00:00';
    form.description = '这是一个示例栏目描述';
  }
});
</script>

<style scoped>
.column-config-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.content {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.form-tip {
  font-size: 12px;
  color: #909399;
  margin-top: 4px;
}
</style>
