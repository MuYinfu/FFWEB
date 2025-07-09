<template>
  <div class="page-list-container">
    <div class="page-header">
      <h2>页面列表</h2>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-section">
      <el-form :model="filterForm" inline>
        <el-form-item label="栏目">
          <el-select
            v-model="filterForm.columnId"
            placeholder="请选择栏目"
            clearable
            style="width: 200px"
          >
            <el-option
              v-for="column in columnOptions"
              :key="column.id"
              :label="column.name"
              :value="column.id"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="页面状态">
          <el-select
            v-model="filterForm.status"
            placeholder="请选择状态"
            clearable
            style="width: 150px"
          >
            <el-option label="已上线" value="online" />
            <el-option label="已下线" value="offline" />
            <el-option label="草稿" value="draft" />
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
      <el-button type="primary" @click="handleCreatePage"> 新建页面 </el-button>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <el-table :data="tableData" v-loading="loading">
        <el-table-column prop="title" label="页面标题" />
        <el-table-column prop="columnName" label="所属栏目" />
        <el-table-column prop="status" label="状态">
          <template #default="{ row }">
            <el-tag :type="getStatusType(row.status)">{{
              getStatusText(row.status)
            }}</el-tag>
          </template>
        </el-table-column>
        <el-table-column prop="createTime" label="创建时间" />
        <el-table-column prop="updateTime" label="更新时间" />
        <el-table-column label="操作" width="200">
          <template #default="{ row }">
            <el-button type="primary" link @click="handleEdit(row)">
              编辑
            </el-button>
            <el-button type="info" link @click="handleView(row)">
              预览
            </el-button>
            <el-button
              v-if="row.status === 'online'"
              type="warning"
              link
              @click="handleOffline(row)"
            >
              下线
            </el-button>
            <el-button v-else type="success" link @click="handleOnline(row)">
              上线
            </el-button>
            <el-button type="danger" link @click="handleDelete(row)">
              删除
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页 -->
    <div class="pagination-section">
      <el-pagination
        v-model:current-page="pagination.current"
        v-model:page-size="pagination.size"
        :page-sizes="[10, 20, 50, 100]"
        :total="pagination.total"
        layout="total, sizes, prev, pager, next, jumper"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';

interface Page {
  id: string;
  title: string;
  columnId: string;
  columnName: string;
  status: 'online' | 'offline' | 'draft';
  createTime: string;
  updateTime: string;
}

interface Column {
  id: string;
  name: string;
}

const router = useRouter();

// 响应式数据
const loading = ref(false);

// 筛选表单
const filterForm = reactive({
  columnId: '',
  status: '',
});

// 栏目选项
const columnOptions = ref<Column[]>([
  { id: '1', name: '首页推荐' },
  { id: '2', name: '热门活动' },
  { id: '3', name: '新品发布' },
]);

// 表格数据
const tableData = ref<Page[]>([
  {
    id: '1',
    title: '春季新品发布会',
    columnId: '3',
    columnName: '新品发布',
    status: 'online',
    createTime: '2024-01-01 10:00:00',
    updateTime: '2024-01-01 15:00:00',
  },
  {
    id: '2',
    title: '年终大促活动',
    columnId: '2',
    columnName: '热门活动',
    status: 'offline',
    createTime: '2024-01-02 10:00:00',
    updateTime: '2024-01-02 15:00:00',
  },
]);

// 分页数据
const pagination = reactive({
  current: 1,
  size: 10,
  total: 2,
});

// 方法
const getStatusType = (status: string) => {
  const typeMap = {
    online: 'success',
    offline: 'warning',
    draft: 'info',
  };
  return typeMap[status as keyof typeof typeMap] || 'info';
};

const getStatusText = (status: string) => {
  const textMap = {
    online: '已上线',
    offline: '已下线',
    draft: '草稿',
  };
  return textMap[status as keyof typeof textMap] || '未知';
};

const handleSearch = () => {
  loading.value = true;
  // 模拟搜索
  setTimeout(() => {
    loading.value = false;
  }, 500);
};

const handleReset = () => {
  filterForm.columnId = '';
  filterForm.status = '';
  handleSearch();
};

const handleCreatePage = () => {
  router.push('/super-app/landing-page/page-config');
};

const handleEdit = (row: Page) => {
  router.push(`/super-app/landing-page/page-config?id=${row.id}`);
};

const handleView = (row: Page) => {
  ElMessage.info(`预览页面: ${row.title}`);
};

const handleOnline = async (row: Page) => {
  try {
    await ElMessageBox.confirm(`确定上线页面 ${row.title} 吗？`, '确认上线', {
      type: 'warning',
    });
    row.status = 'online';
    ElMessage.success('页面已上线');
  } catch {
    // 用户取消
  }
};

const handleOffline = async (row: Page) => {
  try {
    await ElMessageBox.confirm(`确定下线页面 ${row.title} 吗？`, '确认下线', {
      type: 'warning',
    });
    row.status = 'offline';
    ElMessage.success('页面已下线');
  } catch {
    // 用户取消
  }
};

const handleDelete = async (row: Page) => {
  try {
    await ElMessageBox.confirm(
      `确定删除页面 ${row.title} 吗？此操作不可恢复。`,
      '确认删除',
      {
        type: 'error',
      }
    );
    const index = tableData.value.findIndex((item) => item.id === row.id);
    if (index > -1) {
      tableData.value.splice(index, 1);
      pagination.total--;
    }
    ElMessage.success('页面已删除');
  } catch {
    // 用户取消
  }
};

const handleSizeChange = (size: number) => {
  pagination.size = size;
  handleSearch();
};

const handleCurrentChange = (current: number) => {
  pagination.current = current;
  handleSearch();
};

// 初始化数据
onMounted(() => {
  handleSearch();
});
</script>

<style scoped>
.page-list-container {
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

.action-section {
  margin-bottom: 20px;
}

.table-section {
  background: #fff;
  padding: 20px;
  border-radius: 8px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
  margin-bottom: 20px;
}

.pagination-section {
  display: flex;
  justify-content: center;
}
</style>
