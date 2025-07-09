<template>
  <div class="column-list-container">
    <!-- 筛选区 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-select
          v-model="filterForm.columnId"
          placeholder="栏目：请选择栏目"
          clearable
          class="filter-select"
        >
          <el-option
            v-for="column in columnOptions"
            :key="column.id"
            :label="column.name"
            :value="column.id"
          />
        </el-select>
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <el-button type="primary" @click="handleCreateColumn">
          新建栏目
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table
          :data="tableData"
          v-loading="loading"
          class="column-table"
          style="width: 100%"
        >
          <el-table-column prop="name" label="栏目名称" min-width="150" />
          <el-table-column prop="sort" label="栏目排序" min-width="100" />
          <el-table-column prop="onlineTime" label="上线时间" min-width="180" />
          <el-table-column label="是否在线" min-width="100">
            <template #default="{ row }">
              <span>{{ row.isOnline ? '是' : '否' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="150">
            <template #default="{ row }">
              <div class="column-actions">
                <el-button type="primary" link @click="handleView(row)">
                  查看
                </el-button>
                <el-button type="danger" link @click="handleOffline(row)">
                  下线
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页区域 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next, sizes"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 查看详情抽屉 -->
    <ViewColumnDrawer
      v-model="drawerVisible"
      :column-data="currentColumn"
      :all-columns="tableData"
      @confirm="handleDrawerConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import ViewColumnDrawer from './components/ViewColumnDrawer.vue';

interface Column {
  id: string;
  name: string;
  sort: number;
  onlineTime: string;
  isOnline: boolean;
  createTime: string;
  updateTime: string;
}

const router = useRouter();

// 响应式数据
const loading = ref(false);
const drawerVisible = ref(false);
const currentColumn = ref<Column | null>(null);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 筛选表单
const filterForm = reactive({
  columnId: '',
});

// 栏目选项
const columnOptions = ref<Column[]>([
  {
    id: '1',
    name: '推荐',
    sort: 1,
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    isOnline: true,
    createTime: '2024-01-01 09:00:00',
    updateTime: '2024-01-01 10:00:00',
  },
  {
    id: '2',
    name: '推荐',
    sort: 2,
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    isOnline: true,
    createTime: '2024-01-02 09:00:00',
    updateTime: '2024-01-02 10:00:00',
  },
  {
    id: '3',
    name: '推荐',
    sort: 3,
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    isOnline: true,
    createTime: '2024-01-03 09:00:00',
    updateTime: '2024-01-03 10:00:00',
  },
  {
    id: '4',
    name: '推荐',
    sort: 4,
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    isOnline: true,
    createTime: '2024-01-04 09:00:00',
    updateTime: '2024-01-04 10:00:00',
  },
  {
    id: '5',
    name: '推荐',
    sort: 5,
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    isOnline: true,
    createTime: '2024-01-05 09:00:00',
    updateTime: '2024-01-05 10:00:00',
  },
  {
    id: '6',
    name: '推荐',
    sort: 6,
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    isOnline: true,
    createTime: '2024-01-06 09:00:00',
    updateTime: '2024-01-06 10:00:00',
  },
]);

// 表格数据
const tableData = ref<Column[]>([...columnOptions.value]);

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
    total.value = tableData.value.length;
    loading.value = false;
  }, 500);
};

const handleCreateColumn = () => {
  router.push('/super-app/landing-page/column-config');
};

const handleView = (row: Column) => {
  currentColumn.value = row;
  drawerVisible.value = true;
};

const handleOffline = (row: Column) => {
  ElMessageBox.confirm(
    `确定下线栏目 "${row.name}" 吗？下线后，该栏目下的配置页面也将自动下线，且再次上线栏目后，配置页面也无法自动恢复，需重新配置。`,
    '栏目下线',
    {
      type: 'warning',
      showCancelButton: true,
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    }
  )
    .then(() => {
      // 模拟下线操作
      const index = tableData.value.findIndex((item) => item.id === row.id);
      if (index > -1) {
        tableData.value[index].isOnline = false;
      }
      ElMessage.success(`栏目 ${row.name} 已下线`);
    })
    .catch(() => {
      // 用户取消操作，不需要处理
    });
};

const handleDrawerConfirm = (updateData: Partial<Column>) => {
  const index = tableData.value.findIndex((item) => item.id === updateData.id);
  if (index > -1) {
    tableData.value[index] = {
      ...tableData.value[index],
      ...updateData,
      updateTime: new Date().toLocaleString(),
    };
    // 同步更新栏目选项
    const optionIndex = columnOptions.value.findIndex(
      (item) => item.id === updateData.id
    );
    if (optionIndex > -1) {
      columnOptions.value[optionIndex] = {
        ...columnOptions.value[optionIndex],
        ...updateData,
        updateTime: new Date().toLocaleString(),
      };
    }
  }
  ElMessage.success('修改成功');
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  handleSearch();
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
  handleSearch();
};

// 监听筛选条件变化
watch(
  () => filterForm.columnId,
  () => {
    handleSearch();
  }
);

// 初始化数据
onMounted(() => {
  handleSearch();
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

// 混入定义
@mixin area-padding($size: 16px 24px) {
  padding: $size;
}

@mixin border-bottom {
  border-bottom: 1px solid $border-color-app;
}

@mixin button-reset {
  border: none;
  background: none;
  cursor: pointer;
}

// 页面特定混合器
@mixin card-shadow {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

// 页面整体样式
.column-list-container {
  background: $bg-white;
  border-radius: $border-radius-xs;
  overflow: hidden;
  height: 100%;

  // 筛选区样式
  .filter-area {
    @include area-padding;
    @include border-bottom;

    .filter-controls {
      @include display-flex;
      gap: 12px;
      flex-wrap: wrap;

      .filter-select {
        width: 200px;
      }
    }
  }

  // 操作区样式
  .operation-area {
    @include area-padding;
    @include border-bottom;
    background: $bg-white;

    .operation-controls {
      @include flex-center;
      gap: 12px;
    }
  }

  // 内容区样式
  .content-area {
    background: $bg-white;
    padding: 24px;

    .table-section {
      min-height: 400px;
      padding: 0;
    }
  }
}

// 表格相关样式
.column-table {
  border-radius: $border-radius-xs;
}

.column-actions {
  display: flex;
  .el-button {
    color: $primary-color;
    transition: color 0.3s ease;
  }
}

.pagination-section {
  @include area-padding;
  display: flex;
  justify-content: center;
  border-top: 1px solid $border-color-app;
  background: $bg-white;
}

// 响应式设计
@include tablet {
  .column-list-container {
    .filter-area,
    .operation-area {
      @include area-padding(12px 20px);
    }

    .filter-controls {
      flex-wrap: wrap;
      gap: 8px;

      .filter-select {
        flex: 1;
        min-width: 200px;
      }
    }

    .operation-controls {
      justify-content: center;
    }
  }
}

@include mobile {
  .column-list-container {
    .filter-area,
    .operation-area {
      @include area-padding(12px 16px);
    }

    .filter-controls {
      flex-direction: column;
      gap: 8px;
      align-items: stretch;

      .filter-select {
        width: 100%;
      }
    }

    .operation-controls {
      justify-content: center;
    }

    // 移动端表格优化
    .column-table {
      font-size: 12px;
    }

    .column-actions {
      flex-wrap: wrap;
      gap: 4px;

      .el-button {
        font-size: 11px;
        padding: 2px 6px;
      }
    }

    .pagination-section {
      @include area-padding(12px 16px);
    }
  }
}

@include small-mobile {
  .column-list-container {
    .filter-area,
    .operation-area {
      @include area-padding(8px 12px);
    }

    .column-table {
      font-size: 11px;
    }

    .column-actions {
      .el-button {
        font-size: 10px;
        padding: 1px 4px;
      }
    }

    .pagination-section {
      @include area-padding(8px 12px);
    }
  }
}
</style>
