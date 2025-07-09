<template>
  <div class="page-list-container">
    <!-- 筛选区 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-select
          v-model="filterForm.columnId"
          placeholder="栏目：请选择栏目"
          clearable
          class="filter-select"
          @change="handleFilterChange"
        >
          <el-option
            v-for="column in columnOptions"
            :key="column.id"
            :label="column.name"
            :value="column.id"
          />
        </el-select>

        <el-input
          v-model="filterForm.brandName"
          placeholder="品牌：请输入品牌名称"
          clearable
          class="filter-input"
          @input="handleBrandSearch"
        />
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <el-button type="primary" @click="handleConfigPage">
          配置页面
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table
          :data="pageList"
          v-loading="loading"
          class="page-table"
          style="width: 100%"
        >
          <el-table-column prop="columnName" label="推荐栏目" min-width="120" />
          <el-table-column prop="brandName" label="品牌名称" min-width="150" />
          <el-table-column
            prop="brandSort"
            label="品牌排序"
            width="100"
            align="center"
          />
          <el-table-column
            prop="onlineTime"
            label="上线时间"
            min-width="180"
            align="center"
          >
            <template #default="{ row }">
              <div class="time-range">
                <div>{{ formatDateTime(row.startTime) }}</div>
                <div class="time-separator">至</div>
                <div>{{ formatDateTime(row.endTime) }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column
            prop="isOnline"
            label="是否在线"
            min-width="100"
            align="center"
          >
            <template #default="{ row }">
              <span
                :class="['status-badge', row.isOnline ? 'online' : 'offline']"
              >
                {{ row.isOnline ? '是' : '否' }}
              </span>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="200" align="center">
            <template #default="{ row }">
              <div class="page-actions">
                <el-button type="primary" link @click="handleViewDetail(row)">
                  查看详情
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
          v-model:current-page="pagination.currentPage"
          :page-size="pagination.pageSize"
          :total="pagination.total"
          layout="prev, pager, next, sizes"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 查看详情抽屉 -->
    <ViewPageDrawer
      v-model="drawerVisible"
      :page-data="selectedPageData"
      :all-pages="pageList"
      :column-options="columnOptions"
      @confirm="handlePageUpdate"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { useRouter } from 'vue-router';
import ViewPageDrawer from './components/ViewPageDrawer.vue';

const router = useRouter();

// 筛选表单
const filterForm = reactive({
  columnId: '',
  brandName: '',
});

// 栏目选项
const columnOptions = ref([
  { id: '1', name: '推荐' },
  { id: '2', name: '热门' },
  { id: '3', name: '新品' },
]);

// 页面列表数据
const pageList = ref([
  {
    id: '1',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 1,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/',
  },
  {
    id: '2',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 2,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/',
  },
  {
    id: '3',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 3,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/',
  },
  {
    id: '4',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 4,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/',
  },
  {
    id: '5',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 5,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/',
  },
  {
    id: '6',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 6,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: false,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/',
  },
]);

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 6,
});

// 加载状态
const loading = ref(false);

// 格式化日期时间
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return '';
  return dateTime;
};

// 筛选变化处理
const handleFilterChange = () => {
  handleSearch();
};

// 品牌搜索处理（防抖）
let searchTimer: number;
const handleBrandSearch = () => {
  clearTimeout(searchTimer);
  searchTimer = setTimeout(() => {
    handleSearch();
  }, 300);
};

// 配置页面
const handleConfigPage = () => {
  router.push('/super-app/landing-page/page-config');
};

// 查看详情抽屉相关
const drawerVisible = ref(false);
const selectedPageData = ref(null);

// 查看详情
const handleViewDetail = (row: any) => {
  selectedPageData.value = row;
  drawerVisible.value = true;
};

// 处理页面更新
const handlePageUpdate = (updateData: any) => {
  const targetItem = pageList.value.find((item) => item.id === updateData.id);
  if (targetItem) {
    Object.assign(targetItem, updateData);
    ElMessage.success('更新成功');
  }
};

// 下线操作
interface PageListItem {
  id: string;
  brandName: string;
}

const handleOffline = (row: PageListItem) => {
  ElMessageBox.confirm(
    `确定下线品牌 ${row.brandName} 吗？下线后，该品牌将不在页面展示，如需恢复，可重新配置，或再次上线操作完成。`,
    '品牌下线',
    {
      confirmButtonText: '确定',
      cancelButtonText: '取消',
      type: 'warning',
    }
  )
    .then(() => {
      // 找到对应的数据并更新状态
      const targetItem = pageList.value.find((item) => item.id === row.id);
      if (targetItem) {
        targetItem.isOnline = false;
        ElMessage.success('品牌下线成功');
      }
    })
    .catch(() => {
      // 用户取消操作，不需要处理
    });
};

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size;
  handleSearch();
};

// 当前页变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page;
  handleSearch();
};

// 初始化数据加载
const handleSearch = () => {
  loading.value = true;
  // 模拟数据加载
  setTimeout(() => {
    // 实际项目中这里会调用API加载数据
    loading.value = false;
  }, 800);
};

// 组件挂载
onMounted(() => {
  // 初始化数据加载
  handleSearch();
});
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

// 页面特定混合器
@mixin area-padding($padding: 16px 24px) {
  padding: $padding;
}

@mixin border-bottom {
  border-bottom: 1px solid $border-color-app;
}

@mixin card-shadow {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

// 页面整体样式
.page-list-container {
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

      .filter-input {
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
.page-table {
  border-radius: $border-radius-xs;
}

// 操作按钮样式
.page-actions {
  display: flex;
  gap: 8px;
  justify-content: center;
}

// 表格内容样式
.time-range {
  display: flex;
  justify-content: center;
  gap: 3px;
  font-size: 12px;
  line-height: 1.4;

  .time-separator {
    color: $text-secondary;
    text-align: center;
  }
}

.status-badge {
  padding: 2px 8px;
  border-radius: 12px;
  font-size: 12px;
  font-weight: 500;

  &.online {
    background: rgba(103, 194, 58, 0.1);
    color: $color-success;
  }

  &.offline {
    background: rgba(245, 108, 108, 0.1);
    color: $color-danger;
  }
}

// 分页样式
.pagination-section {
  @include area-padding;
  display: flex;
  justify-content: center;
  border-top: 1px solid $border-color-app;
  background: $bg-white;
}

// 响应式设计
@include tablet {
  .page-list-container {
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

      .filter-input {
        flex: 1;
        min-width: 240px;
      }
    }

    .operation-controls {
      justify-content: center;
    }
  }
}

@include mobile {
  .page-list-container {
    .filter-area,
    .operation-area {
      @include area-padding(12px 16px);
    }

    .filter-controls {
      flex-direction: column;
      gap: 8px;
      align-items: stretch;

      .filter-select,
      .filter-input {
        width: 100%;
      }
    }

    .operation-controls {
      justify-content: center;
    }

    // 移动端表格优化
    .page-table {
      font-size: 12px;
    }

    .page-actions {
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
  .page-list-container {
    .filter-area,
    .operation-area {
      @include area-padding(8px 12px);
    }

    .page-table {
      font-size: 11px;
    }

    .page-actions {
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
