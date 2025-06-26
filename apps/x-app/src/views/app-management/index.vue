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
          v-model="searchForm.appName"
          placeholder="应用：请输入应用名称/ID"
          class="filter-input"
        />
        <el-select
          v-model="searchForm.appType"
          placeholder="类型：请选择应用类型"
          class="filter-select"
        >
          <el-option label="全部" value="" />
          <el-option label="iOS" value="ios" />
          <el-option label="Android" value="android" />
        </el-select>
        <el-select
          v-model="searchForm.os"
          placeholder="OS：请选择OS"
          class="filter-select"
        >
          <el-option label="全部" value="" />
          <el-option label="iOS" value="ios" />
          <el-option label="Android" value="android" />
        </el-select>
        <el-input
          v-model="searchForm.packageName"
          placeholder="包名：请输入应用包名"
          class="filter-input"
        />
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <el-button type="primary" @click="searchApps">新建应用</el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table :data="appList" class="app-table" style="width: 100%">
          <el-table-column label="应用" min-width="200">
            <template #default="{ row }">
              <div class="app-info">
                <div class="app-icon">
                  <img :src="row.icon" :alt="row.name" />
                </div>
                <div class="app-name">{{ row.name }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="类型" width="100" />
          <el-table-column prop="os" label="OS" width="100" />
          <el-table-column label="包名" min-width="200">
            <template #default="{ row }">
              {{ row.packageName || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="id" label="应用ID" min-width="200" />
          <el-table-column label="操作" width="300">
            <template #default="{ row }">
              <div class="app-actions">
                <el-button type="text" size="small" @click="viewApp(row)"
                  >查看</el-button
                >
                <el-button type="text" size="small" @click="deleteApp(row)"
                  >删除</el-button
                >
                <el-button type="text" size="small" @click="downloadSDK(row)"
                  >SDK下载</el-button
                >
                <el-button
                  type="text"
                  size="small"
                  @click="integrationGuide(row)"
                  >集成方式</el-button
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
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';

const activeTab = ref('china');
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

const searchForm = reactive({
  appName: '',
  appType: '',
  os: '',
  packageName: '',
});

const appList = ref([
  {
    id: 'id520754701',
    name: '小说阅读',
    type: 'iOS',
    os: 'iOS',
    packageName: '',
    icon: '/src/assets/image/app-icon.svg',
  },
  {
    id: 'com.starttoday.android.wear',
    name: '小说阅读',
    type: 'Android',
    os: 'Android',
    packageName: 'com.starttoday.android.wear',
    icon: '/src/assets/image/app-icon.svg',
  },
  {
    id: 'id520754701',
    name: '小说阅读',
    type: 'iOS',
    os: 'iOS',
    packageName: '',
    icon: '/src/assets/image/app-icon.svg',
  },
  {
    id: 'com.starttoday.android.wear',
    name: '小说阅读',
    type: 'Android',
    os: 'Android',
    packageName: 'com.starttoday.android.wear',
    icon: '/src/assets/image/app-icon.svg',
  },
]);

const setActiveTab = (tab: string) => {
  activeTab.value = tab;
};

const searchApps = () => {
  ElMessage.success('搜索功能待实现');
};

const viewApp = (app: any) => {
  ElMessage.info(`查看应用: ${app.name}`);
};

const deleteApp = (app: any) => {
  ElMessage.warning(`删除应用: ${app.name}`);
};

const downloadSDK = (app: any) => {
  ElMessage.info(`下载SDK: ${app.name}`);
};

const integrationGuide = (app: any) => {
  ElMessage.info(`集成方式: ${app.name}`);
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
};

onMounted(() => {
  total.value = appList.value.length;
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

@mixin flex-center {
  display: flex;
  align-items: center;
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
      @include flex-center;
      gap: 12px;
      flex-wrap: wrap;

      .filter-input {
        width: 200px;
      }

      .filter-select {
        width: 150px;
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
      justify-content: flex-end;
    }
  }

  // 内容区样式
  .content-area {
    background: $bg-white;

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
