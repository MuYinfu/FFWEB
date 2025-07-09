<template>
  <div class="column-list-container">
    <div class="page-header">
      <h2>栏目列表</h2>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-section">
      <el-form :model="filterForm" inline>
        <el-form-item>
          <el-select
            v-model="filterForm.columnId"
            placeholder="请选择栏目"
            clearable
            style="width: 200px"
          >
            <template #prefix>
              <span class="filter-label">栏目：</span>
            </template>
            <el-option
              v-for="column in columnOptions"
              :key="column.id"
              :label="column.name"
              :value="column.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item>
          <el-button type="primary" @click="handleSearch">搜索</el-button>
          <el-button @click="handleReset">重置</el-button>
        </el-form-item>
      </el-form>
    </div>

    <!-- 操作区域 -->
    <div class="action-section">
      <el-button type="primary" @click="handleCreateColumn">
        新建栏目
      </el-button>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <el-table :data="tableData" v-loading="loading">
        <el-table-column prop="name" label="栏目名称" />
        <el-table-column prop="sort" label="栏目排序" />
        <el-table-column prop="onlineTime" label="上线时间" />
        <el-table-column label="操作" width="150">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleView(row)">
              查看
            </el-button>
            <el-button type="danger" link @click="handleOffline(row)">
              下线
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 查看详情抽屉 -->
    <el-drawer
      v-model="drawerVisible"
      title="栏目详情"
      direction="rtl"
      size="50%"
    >
      <div v-if="currentColumn">
        <el-descriptions :column="1" border>
          <el-descriptions-item label="栏目名称">
            {{ currentColumn.name }}
          </el-descriptions-item>
          <el-descriptions-item label="栏目排序">
            {{ currentColumn.sort }}
          </el-descriptions-item>
          <el-descriptions-item label="上线时间">
            {{ currentColumn.onlineTime }}
          </el-descriptions-item>
          <el-descriptions-item label="创建时间">
            {{ currentColumn.createTime }}
          </el-descriptions-item>
          <el-descriptions-item label="更新时间">
            {{ currentColumn.updateTime }}
          </el-descriptions-item>
        </el-descriptions>
      </div>
    </el-drawer>

    <!-- 下线确认对话框 -->
    <el-dialog
      v-model="offlineDialogVisible"
      title="栏目下线"
      width="400px"
      align-center
    >
      <p>
        确定下线栏目
        <strong>{{ currentColumn?.name }}</strong>
        吗？下线后，该栏目下的配置页面也将自动下线，且再次上线栏目后，配置页面也无法自动恢复，需重新配置。
      </p>
      <template #footer>
        <el-button @click="offlineDialogVisible = false">取消</el-button>
        <el-button type="primary" @click="confirmOffline">确认</el-button>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

interface Column {
  id: string;
  name: string;
  sort: number;
  onlineTime: string;
  createTime: string;
  updateTime: string;
}

const router = useRouter();

// 响应式数据
const loading = ref(false);
const drawerVisible = ref(false);
const offlineDialogVisible = ref(false);
const currentColumn = ref<Column | null>(null);

// 筛选表单
const filterForm = reactive({
  columnId: '',
});

// 栏目选项
const columnOptions = ref<Column[]>([
  {
    id: '1',
    name: '首页推荐',
    sort: 1,
    onlineTime: '2024-01-01 10:00:00',
    createTime: '2024-01-01 09:00:00',
    updateTime: '2024-01-01 10:00:00',
  },
  {
    id: '2',
    name: '热门活动',
    sort: 2,
    onlineTime: '2024-01-02 10:00:00',
    createTime: '2024-01-02 09:00:00',
    updateTime: '2024-01-02 10:00:00',
  },
  {
    id: '3',
    name: '新品发布',
    sort: 3,
    onlineTime: '2024-01-03 10:00:00',
    createTime: '2024-01-03 09:00:00',
    updateTime: '2024-01-03 10:00:00',
  },
]);

// 表格数据
const tableData = ref<Column[]>([]);

// 方法
const handleSearch = () => {
  loading.value = true;
  // 模拟搜索
  setTimeout(() => {
    if (filterForm.columnId) {
      tableData.value = columnOptions.value.filter(
        (item) => item.id === filterForm.columnId
      );
    } else {
      tableData.value = [...columnOptions.value];
    }
    loading.value = false;
  }, 500);
};

const handleReset = () => {
  filterForm.columnId = '';
  handleSearch();
};

const handleCreateColumn = () => {
  router.push('/super-app/landing-page/column-config');
};

const handleView = (row: Column) => {
  currentColumn.value = row;
  drawerVisible.value = true;
};

const handleOffline = (row: Column) => {
  currentColumn.value = row;
  offlineDialogVisible.value = true;
};

const confirmOffline = () => {
  if (currentColumn.value) {
    // 模拟下线操作
    const index = tableData.value.findIndex(
      (item) => item.id === currentColumn.value!.id
    );
    if (index > -1) {
      tableData.value.splice(index, 1);
    }
    ElMessage.success(`栏目 ${currentColumn.value.name} 已下线`);
    offlineDialogVisible.value = false;
    currentColumn.value = null;
  }
};

// 初始化数据
onMounted(() => {
  handleSearch();
});
</script>

<style scoped>
.column-list-container {
  padding: 20px;
}

.page-header {
  margin-bottom: 20px;
}

.filter-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.filter-label {
  color: #606266;
  font-size: 14px;
}

.action-section {
  margin-bottom: 20px;
}

.table-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

:deep(.el-select .el-input__wrapper) {
  padding-left: 50px;
}

:deep(.el-select .el-input__prefix) {
  left: 11px;
}
</style>
