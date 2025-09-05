<template>
  <div class="app-management">
    <!-- 顶部tab区 -->
    <div class="top-tab-area">
      <div class="tabs">
        <div
          class="tab"
          :class="{ active: activeTab === RegionTab.CHINA }"
          @click="setActiveTab(RegionTab.CHINA)"
        >
          中国
        </div>
        <div
          class="tab"
          :class="{ active: activeTab === RegionTab.OVERSEAS }"
          @click="setActiveTab(RegionTab.OVERSEAS)"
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
          multiple
        >
          <el-option label="iOS" :value="OSType.IOS" />
          <el-option label="Android" :value="OSType.ANDROID" />
        </el-select>
        <el-select
          v-model="searchForm.status"
          placeholder="请选择状态"
          class="filter-select"
          clearable
        >
          <el-option label="上线" :value="SDKStatus.ONLINE" />
          <el-option label="下线" :value="SDKStatus.OFFLINE" />
        </el-select>
        <el-button type="primary" @click="searchSDKs">搜索</el-button>
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <!-- 只有内部用户才能新建SDK -->
        <el-button 
          v-if="userStore.isInternal" 
          type="primary" 
          @click="createNewSDK"
        >
          新建SDK
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table :data="sdkList" style="width: 100%">
          <el-table-column prop="region" label="国家地区" min-width="120">
            <template #default="{ row }">
              <el-tag :type="row.region === '中国' ? 'primary' : 'success'">
                {{ row.region }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="os" label="OS" min-width="120">
            <template #default="{ row }">
              {{ row.os === 1 ? 'iOS' : 'Android' }}
            </template>
          </el-table-column>
          <el-table-column prop="version" label="SDK版本号" min-width="120" />
          <el-table-column prop="status" label="状态" min-width="120">
            <template #default="{ row }">
              <el-tag :type="row.status === 0 ? 'success' : 'danger'">
                {{ row.status === 0 ? '上线' : '下线' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column
            prop="created_time"
            label="创建时间"
            min-width="160"
          />
          <el-table-column prop="sdk_url" label="下载链接" min-width="200">
            <template #default="{ row }">
              <el-button link size="small" @click="downloadSDK(row.sdk_url)">
                下载SDK
              </el-button>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="160">
            <template #default="{ row }">
              <div class="app-actions">
                <el-button link size="small" @click="editSDK(row)"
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
    <CreateSdkDrawer
      v-model="createSDKDrawerVisible"
      @success="handleCreateSDKSuccess"
    />

    <!-- 编辑SDK抽屉 -->
    <EditSdkDrawer
      v-model="editSDKDrawerVisible"
      :sdk-data="currentEditSDK"
      @success="handleEditSDKSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import CreateSdkDrawer from './components/CreateSdkDrawer.vue';
import EditSdkDrawer from './components/EditSdkDrawer.vue';
import {
  SDKStatus,
  OSType,
  RegionTab,
  type SDK,
  type SDKSearchForm,
  type CreateSDKFormData,
} from '@/types/sdk';
import { getSdkList } from '@/api/sdk';
import { useUserStore } from '@ai/store/src/modules/user';

const userStore = useUserStore();
const activeTab = ref<RegionTab>(RegionTab.CHINA);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const createSDKDrawerVisible = ref(false);
const editSDKDrawerVisible = ref(false);
const currentEditSDK = ref<SDK | undefined>();

// 搜索表单
const searchForm = reactive<SDKSearchForm>({
  region: [],
  os: [1, 2],
  version: [],
  status: [],
  page_size: 10,
  page_num: 1,
  no_page: false,
});

// SDK列表数据
const sdkList = ref<SDK[]>([]);

const setActiveTab = (tab: RegionTab) => {
  activeTab.value = tab;
  // 切换tab时重置搜索参数
  searchForm.version = [];
  searchForm.os = [1, 2];
  searchForm.status = [];
  currentPage.value = 1;
  // 重新加载数据
  loadSDKList();
};

const searchSDKs = async () => {
  try {
    searchForm.page_num = 1;
    currentPage.value = 1;
    await loadSDKList();
  } catch (error) {
    console.error('搜索SDK失败:', error);
    ElMessage.error('搜索失败，请重试');
  }
};

const createNewSDK = () => {
  createSDKDrawerVisible.value = true;
};

const editSDK = (sdk: SDK) => {
  currentEditSDK.value = sdk;
  editSDKDrawerVisible.value = true;
};

const downloadSDK = (url: string) => {
  if (url) {
    window.open(url, '_blank');
  } else {
    ElMessage.warning('下载链接不可用');
  }
};

const handleEditSDKSuccess = () => {
  loadSDKList();
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
  loadSDKList();
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
  loadSDKList();
};

// 加载SDK列表
const loadSDKList = async () => {
  try {
    searchForm.page_num = currentPage.value;
    searchForm.page_size = pageSize.value;
    // 根据activeTab设置region字段
    searchForm.region = [activeTab.value];

    const response = await getSdkList(searchForm);
    if (response) {
      sdkList.value = response.sdk_list;
      total.value = response.total_count;
    }
  } catch (error) {
    console.error('加载SDK列表失败:', error);
    ElMessage.error('加载SDK列表失败，请重试');
  }
};

// 处理创建SDK成功
const handleCreateSDKSuccess = (sdkData: CreateSDKFormData) => {
  // 重新加载SDK列表
  loadSDKList();
  ElMessage.success(`SDK "${sdkData.version}" 创建成功`);
};

onMounted(() => {
  loadSDKList();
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
        color: $text-medium;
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
          background: $primary-color;
          color: $bg-white;
          border-color: $primary-color;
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
  background: $border-color-app;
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
  color: $text-dark;
}

.app-actions {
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
