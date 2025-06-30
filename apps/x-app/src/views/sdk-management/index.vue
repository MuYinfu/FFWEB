<template>
  <div class="app-management">
    <!-- 顶部tab区 -->
    <div class="top-tab-area">
      <div class="tabs">
        <div
          class="tab"
          :class="{ active: activeTab === 'china' }"
          @click="setActiveTab('china')"
        >
          中国
        </div>
        <div
          class="tab"
          :class="{ active: activeTab === 'overseas' }"
          @click="setActiveTab('overseas')"
        >
          海外
        </div>
      </div>
    </div>

    <!-- 筛选区 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-input
          v-model="searchForm.version"
          placeholder="请输入版本号"
          class="filter-input"
          clearable
        />
        <el-select
          v-model="searchForm.os"
          placeholder="请选择操作系统"
          class="filter-select"
          clearable
        >
          <el-option label="iOS" value="iOS" />
          <el-option label="Android" value="Android" />
        </el-select>
        <el-select
          v-model="searchForm.status"
          placeholder="请选择状态"
          class="filter-select"
          clearable
        >
          <el-option label="上线" value="online" />
          <el-option label="下线" value="offline" />
        </el-select>
        <el-button type="primary" @click="searchSDKs">搜索</el-button>
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <el-button type="primary" @click="createNewSDK">新建SDK</el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table :data="sdkList" style="width: 100%">
          <el-table-column prop="region" label="国家地区" min-width="120" />
          <el-table-column prop="os" label="OS" min-width="120" />
          <el-table-column prop="version" label="SDK版本号" min-width="120" />
          <el-table-column prop="status" label="状态" min-width="120">
            <template #default="{ row }">
              <el-tag :type="row.status === 'online' ? 'success' : 'danger'">
                {{ row.status === 'online' ? '上线' : '下线' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="120">
            <template #default="{ row }">
              <div class="app-actions">
                <el-button link size="small" @click="manageSDK(row)"
                  >管理</el-button
                >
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

    <!-- 新建SDK抽屉 -->
    <CreateSDKDrawer
      v-model="createSDKDrawerVisible"
      @success="handleCreateSDKSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import CreateSDKDrawer from './components/CreateSDKDrawer.vue';

const activeTab = ref('china');
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const createSDKDrawerVisible = ref(false);

const searchForm = reactive({
  version: '',
  os: '',
  status: '',
});

const sdkList = ref([
  {
    id: 1,
    region: '海外',
    os: 'iOS',
    version: '0.9',
    status: 'online',
  },
  {
    id: 2,
    region: '海外',
    os: 'iOS',
    version: '1.0',
    status: 'offline',
  },
  {
    id: 3,
    region: '海外',
    os: 'Android',
    version: '1.1',
    status: 'offline',
  },
  {
    id: 4,
    region: '海外',
    os: 'Android',
    version: '1.2',
    status: 'online',
  },
]);

const setActiveTab = (tab: string) => {
  activeTab.value = tab;
};

const searchSDKs = () => {
  ElMessage.success('搜索功能待实现');
};

const createNewSDK = () => {
  createSDKDrawerVisible.value = true;
};

const manageSDK = (sdk: { version: string; os: string }) => {
  ElMessage.info(`管理SDK: ${sdk.os} ${sdk.version}`);
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
};

// 加载SDK列表
const loadSDKList = () => {
  // 这里可以调用API加载SDK列表
  total.value = sdkList.value.length;
};

// 处理创建SDK成功
const handleCreateSDKSuccess = (sdkData: any) => {
  // 这里可以刷新SDK列表或添加新SDK到列表中
  ElMessage.success(`SDK "${sdkData.version}" 创建成功`);
  // 可以调用API刷新列表
  loadSDKList();
};

onMounted(() => {
  loadSDKList();
});
</script>

<style scoped lang="scss">
// 页面特定变量
$app-primary-color: #1890ff;
$app-text-color: #666;
$app-text-dark: #333;
$app-border-color: #f0f0f0;
$app-bg-lighter: #f9f9f9;

// 混入定义
@mixin area-padding($size: 16px 24px) {
  padding: $size;
}

@mixin border-bottom {
  border-bottom: 1px solid $app-border-color;
}

@mixin button-reset {
  border: none;
  background: none;
  cursor: pointer;
}

// 页面特定混合器
@mixin flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

@mixin card-shadow {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

// 页面整体样式
.app-management {
  background: $bg-white;
  border-radius: $border-radius-xs;
  overflow: hidden;
  height: 100%;

  // 顶部tab区样式
  .top-tab-area {
    @include area-padding;
    @include border-bottom;

    .tabs {
      display: flex;
      gap: 0;

      .tab {
        padding: 8px 16px;
        cursor: pointer;
        border: 1px solid #d9d9d9;
        color: $app-text-color;
        font-size: 14px;
        transition: all 0.3s ease;

        &:first-child {
          border-radius: $border-radius-tiny 0 0 $border-radius-tiny;
        }

        &:last-child {
          border-radius: 0 $border-radius-tiny $border-radius-tiny 0;
          border-left: none;
        }

        &.active {
          background: $app-primary-color;
          color: $bg-white;
          border-color: $app-primary-color;
        }
      }
    }
  }

  // 筛选区样式
  .filter-area {
    @include area-padding;
    @include border-bottom;

    .filter-controls {
      @include display-flex;
      gap: 12px;
      flex-wrap: wrap;

      .filter-input {
        width: 200px;
      }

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
.app-table {
  border-radius: $border-radius-xs;
}

.app-info {
  @include flex-center;
  gap: 12px;
}

.app-icon {
  width: 48px;
  height: 48px;
  border-radius: $border-radius-xs;
  overflow: hidden;
  background: $app-border-color;
  @include flex-center;
  justify-content: center;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }
}

.app-name {
  font-weight: 500;
  color: $app-text-dark;
}

.app-actions {
  display: flex;
  .el-button {
    color: $app-primary-color;
    transition: color 0.3s ease;
  }
}

.pagination-section {
  @include area-padding;
  display: flex;
  justify-content: center;
  border-top: 1px solid $app-border-color;
  background: $bg-white;
}

// 响应式设计
@include tablet {
  .app-management {
    .top-tab-area,
    .filter-area,
    .operation-area {
      @include area-padding(12px 20px);
    }

    .filter-controls {
      flex-wrap: wrap;
      gap: 8px;

      .filter-input,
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
  .app-management {
    .top-tab-area,
    .filter-area,
    .operation-area {
      @include area-padding(12px 16px);
    }

    .filter-controls {
      flex-direction: column;
      gap: 8px;
      align-items: stretch;

      .filter-input,
      .filter-select {
        width: 100%;
      }
    }

    .operation-controls {
      justify-content: center;
    }

    // 移动端表格优化
    .app-table {
      font-size: 12px;
    }

    .app-actions {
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
  .app-management {
    .top-tab-area,
    .filter-area,
    .operation-area {
      @include area-padding(8px 12px);
    }

    .app-table {
      font-size: 11px;
    }

    .app-actions {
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
