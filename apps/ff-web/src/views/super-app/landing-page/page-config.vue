<template>
  <div class="page-config-container">
    <div class="page-header">
      <h2>{{ isEdit ? '编辑页面' : '新建页面' }}</h2>
    </div>

    <div class="content">
      <el-form
        ref="formRef"
        :model="form"
        :rules="rules"
        label-width="120px"
        style="max-width: 800px"
      >
        <el-form-item label="页面标题" prop="title">
          <el-input
            v-model="form.title"
            placeholder="请输入页面标题"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="所属栏目" prop="columnId">
          <el-select
            v-model="form.columnId"
            placeholder="请选择栏目"
            style="width: 300px"
          >
            <el-option
              v-for="column in columnOptions"
              :key="column.id"
              :label="column.name"
              :value="column.id"
            />
          </el-select>
        </el-form-item>

        <el-form-item label="页面描述" prop="description">
          <el-input
            v-model="form.description"
            type="textarea"
            :rows="3"
            placeholder="请输入页面描述"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="页面内容" prop="content">
          <el-input
            v-model="form.content"
            type="textarea"
            :rows="10"
            placeholder="请输入页面内容（支持HTML）"
          />
          <div class="form-tip">支持HTML标签，用于页面内容展示</div>
        </el-form-item>

        <el-form-item label="SEO关键词" prop="keywords">
          <el-input
            v-model="form.keywords"
            placeholder="请输入SEO关键词，多个关键词用逗号分隔"
            maxlength="200"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="页面状态" prop="status">
          <el-radio-group v-model="form.status">
            <el-radio label="draft">草稿</el-radio>
            <el-radio label="online">立即上线</el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item
          v-if="form.status === 'online'"
          label="上线时间"
          prop="onlineTime"
        >
          <el-date-picker
            v-model="form.onlineTime"
            type="datetime"
            placeholder="请选择上线时间"
            format="YYYY-MM-DD HH:mm:ss"
            value-format="YYYY-MM-DD HH:mm:ss"
          />
        </el-form-item>

        <el-form-item>
          <el-button type="primary" @click="handleSubmit" :loading="submitting">
            {{ isEdit ? '更新' : '创建' }}
          </el-button>
          <el-button @click="handlePreview" :disabled="!form.content">
            预览
          </el-button>
          <el-button @click="handleCancel">取消</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 预览对话框 -->
    <el-dialog v-model="previewVisible" title="页面预览" width="80%" top="5vh">
      <div class="preview-content">
        <h3>{{ form.title }}</h3>
        <div class="preview-description">{{ form.description }}</div>
        <div class="preview-body" v-html="form.content"></div>
      </div>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter, useRoute } from 'vue-router';
import { ElMessage, type FormInstance, type FormRules } from 'element-plus';

interface Column {
  id: string;
  name: string;
}

const router = useRouter();
const route = useRoute();

// 响应式数据
const formRef = ref<FormInstance>();
const submitting = ref(false);
const isEdit = ref(false);
const previewVisible = ref(false);

// 表单数据
const form = reactive({
  title: '',
  columnId: '',
  description: '',
  content: '',
  keywords: '',
  status: 'draft',
  onlineTime: '',
});

// 栏目选项
const columnOptions = ref<Column[]>([
  { id: '1', name: '首页推荐' },
  { id: '2', name: '热门活动' },
  { id: '3', name: '新品发布' },
]);

// 表单验证规则
const rules: FormRules = {
  title: [
    { required: true, message: '请输入页面标题', trigger: 'blur' },
    {
      min: 2,
      max: 100,
      message: '页面标题长度在 2 到 100 个字符',
      trigger: 'blur',
    },
  ],
  columnId: [{ required: true, message: '请选择所属栏目', trigger: 'change' }],
  content: [{ required: true, message: '请输入页面内容', trigger: 'blur' }],
  onlineTime: [
    {
      validator: (_rule, value, callback) => {
        if (form.status === 'online' && !value) {
          callback(new Error('上线状态下必须选择上线时间'));
        } else {
          callback();
        }
      },
      trigger: 'change',
    },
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

    ElMessage.success(isEdit.value ? '页面更新成功' : '页面创建成功');
    router.push('/super-app/landing-page/page-list');
  } catch (error) {
    console.error('表单验证失败:', error);
  } finally {
    submitting.value = false;
  }
};

const handlePreview = () => {
  if (!form.content) {
    ElMessage.warning('请先输入页面内容');
    return;
  }
  previewVisible.value = true;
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
    form.title = '示例页面标题';
    form.columnId = '1';
    form.description = '这是一个示例页面描述';
    form.content = '<h2>欢迎来到示例页面</h2><p>这里是页面的主要内容...</p>';
    form.keywords = '示例,页面,关键词';
    form.status = 'online';
    form.onlineTime = '2024-01-01 10:00:00';
  }
});
</script>

<style scoped>
.page-config-container {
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

.preview-content {
  padding: 20px;
}

.preview-content h3 {
  margin: 0 0 10px 0;
  color: #303133;
}

.preview-description {
  color: #606266;
  margin-bottom: 20px;
  font-size: 14px;
}

.preview-body {
  border-top: 1px solid #ebeef5;
  padding-top: 20px;
}

:deep(.preview-body h1),
:deep(.preview-body h2),
:deep(.preview-body h3),
:deep(.preview-body h4),
:deep(.preview-body h5),
:deep(.preview-body h6) {
  margin: 10px 0;
}

:deep(.preview-body p) {
  margin: 10px 0;
  line-height: 1.6;
}
</style>
