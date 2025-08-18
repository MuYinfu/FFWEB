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
          <el-option label="iOS" :value="AppType.IOS" />
          <el-option label="Android" :value="AppType.ANDROID" />
        </el-select>
        <el-select
          v-model="searchForm.os"
          placeholder="OS：请选择OS"
          class="filter-select"
        >
          <el-option label="全部" value="" />
          <el-option label="iOS" :value="OSType.IOS" />
          <el-option label="Android" :value="OSType.ANDROID" />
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
        <el-button type="primary" @click="openCreateAppDrawer"
          >新建应用</el-button
        >
        <el-button type="primary" @click="openCreateAppDrawer"
          >信息下载</el-button
        >
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table :data="appList" class="app-table" style="width: 100%">
          <el-table-column label="应用名称" min-width="120">
            <template #default="{ row }">
              <div class="app-info">
                <div class="app-icon">
                  <img :src="row.icon" :alt="row.name" />
                </div>
                <div class="app-name">{{ row.name }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="应用类型" min-width="100" />
          <el-table-column prop="os" label="OS" min-width="100" />
          <el-table-column label="包名" min-width="120">
            <template #default="{ row }">
              {{ row.packageName || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="id" label="应用ID" min-width="120">
            <template #default="{ row }">
              <el-button link size="small" @click="viewApp(row)" type="primary"
                >查看</el-button
              >
              <template v-if="isKf">
                <el-button
                  link
                  size="small"
                  type="primary"
                  @click="inputAppId(row)"
                  >输入应用ID</el-button
                >
              </template>

              <el-button
                link
                size="small"
                type="primary"
                @click="verifyApp(row)"
                >验证</el-button
              >
            </template>
          </el-table-column>
          <el-table-column prop="status" label="应用状态" min-width="120">
            <template #default>
              <el-button link size="small" type="danger">未验证</el-button>
              <el-button link size="small" type="success">已验证</el-button>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="300">
            <template #default="{ row }">
              <div class="app-actions">
                <template v-if="isKf">
                  <el-button link size="small" @click="deleteApp(row)"
                    >删除</el-button
                  >
                  <el-button link size="small" @click="downloadSDK(row)"
                    >SDK下载</el-button
                  >
                  <el-button link size="small" @click="integrationGuide(row)"
                    >集成方式</el-button
                  >
                </template>
                <el-button
                  v-if="row.type === AppType.IOS"
                  link
                  size="small"
                  @click="ipaUp(row)"
                  >ipa上传</el-button
                >
                <el-button
                  v-if="row.type === AppType.ANDROID"
                  link
                  size="small"
                  @click="ipaUp(row)"
                  >apk上传</el-button
                >

                <el-button link size="small" @click="openAdManagement(row)">广告管理</el-button>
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

    <!-- 新建应用抽屉 -->
    <CreateAppDrawer
      v-model="createAppDrawerVisible"
      :activeTab="activeTab"
      @success="handleCreateAppSuccess"
    />

    <!-- 查看应用抽屉 -->
    <ViewAppDrawer
      v-model="viewAppDrawerVisible"
      :appId="selectedAppId"
      :region="activeTab"
      @update:visible="viewAppDrawerVisible = $event"
    />

    <!-- 输入应用ID抽屉 -->
    <InputAppDrawer
      v-model="inputAppDrawerVisible"
      :appId="selectedAppId"
      :region="activeTab"
      @confirm="handleInputAppIdConfirm"
    />

    <!-- 验证应用抽屉 -->
    <VerifyAppDrawer
      v-model="verifyAppDrawerVisible"
      :appData="selectedApp"
      @confirm="handleVerifyAppConfirm"
    />

    <!-- 内部广告管理抽屉 -->
    <AdManagementDrawer
      v-model="adManagementDrawerVisible"
      :appId="selectedAppId"
      @confirm="handleAdManagementConfirm"
    />
    
    <!-- 外部广告管理抽屉 -->
    <ExternalAdManagementDrawer
      v-model="externalAdManagementDrawerVisible"
      :appId="selectedAppId"
      @confirm="handleExternalAdManagementConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import CreateAppDrawer from './components/CreateAppDrawer.vue';
import ViewAppDrawer from './components/ViewAppDrawer.vue';
import InputAppDrawer from './components/InputAppDrawer.vue';
import VerifyAppDrawer from './components/VerifyAppDrawer.vue';
import AdManagementDrawer from './components/AdManagementDrawer.vue';
import ExternalAdManagementDrawer from './components/ExternalAdManagementDrawer.vue';
// import { useUserStore } from '@ai/store/src/modules/user';

// 导入图片
import icon1 from './image/1.png';
import icon2 from './image/2.png';
import icon3 from './image/3.png';
import icon4 from './image/4.png';
import { AppType, OSType, RegionTab } from '@/types/app';
import type {
  App,
  AppSearchForm,
  CreateAppFormData,
  AppIdFormData,
  VerifyAppFormData,
} from '@/types/app';

// const userStore = useUserStore();
const isKf = true;
// 用户权限类型：internal(内部) | external(外部)
const userType = ref<'internal' | 'external'>('external'); // 默认外部用户，可根据实际权限设置
const activeTab = ref<RegionTab>(RegionTab.CHINA);
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);
const createAppDrawerVisible = ref(false);
const viewAppDrawerVisible = ref(false);
const inputAppDrawerVisible = ref(false);
const verifyAppDrawerVisible = ref(false);
const adManagementDrawerVisible = ref(false);
const externalAdManagementDrawerVisible = ref(false);
const selectedAppId = ref<string>('');
const selectedApp = ref<App | undefined>();

const searchForm = reactive<AppSearchForm>({
  appName: '',
  appType: '',
  os: '',
  packageName: '',
});

// 初始化空数组，避免在setup阶段就有复杂的响应式数据
const appList = ref<App[]>([]);

// 模拟数据，在组件挂载后设置
const mockAppData: App[] = [
  {
    id: '1',
    name: '我的世界杯',
    type: AppType.IOS,
    os: OSType.IOS,
    packageName: 'id8769876791',
    // 导入 image下的图片
    icon: icon1,
  },
  {
    id: '2',
    name: '羊羊大作战',
    type: AppType.ANDROID,
    os: OSType.ANDROID,
    packageName: 'com.wegame.android.miemie',
    icon: icon2,
  },
  {
    id: '3',
    name: '小怪物来袭',
    type: AppType.IOS,
    os: OSType.IOS,
    packageName: 'id8678435432',
    icon: icon3,
  },
  {
    id: '4',
    name: '就问你怕不怕',
    type: AppType.ANDROID,
    os: OSType.ANDROID,
    packageName: 'com.wegame.android.virus',
    icon: icon4,
  },
];

const setActiveTab = (tab: RegionTab) => {
  activeTab.value = tab;
};

const viewApp = (app: App) => {
  selectedAppId.value = app.id;
  viewAppDrawerVisible.value = true;
};

const inputAppId = (app: App) => {
  selectedAppId.value = app.id;
  inputAppDrawerVisible.value = true;
};

const verifyApp = (app: App) => {
  selectedAppId.value = app.id;
  selectedApp.value = app;
  verifyAppDrawerVisible.value = true;
};

const deleteApp = (app: App) => {
  // ElMessage.warning(`删除应用: ${app.name}`);

  ElMessageBox.confirm(
    `确定删除应用: ${app.name} 吗？删除后，平台将不再记录该应用相关。历史数据将会保留，如需查看历史数据，请联系平台管理员。”`,
    '应用删除',
    {
      type: 'warning',
      showCancelButton: true,
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    }
  ).then(() => {
    ElMessage.success(`删除应用: ${app.name}`);
  });
};

const downloadSDK = (app: App) => {
  ElMessage.info(`下载SDK: ${app.name}`);
};

const integrationGuide = (app: App) => {
  ElMessage.info(`集成方式: ${app.name}`);
};

const ipaUp = (app: App) => {
  ElMessage.info(`Ipa上传: ${app.name}`);
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
};

// 打开新建应用抽屉
const openCreateAppDrawer = () => {
  createAppDrawerVisible.value = true;
};

// 处理创建应用成功
const handleCreateAppSuccess = (appData: CreateAppFormData) => {
  // 添加新应用到列表
  const newApp: App = {
    id: Date.now().toString(),
    name: appData.appName,
    type: appData.appType,
    os: appData.os,
    packageName: appData.packageName,
    icon: appData.icon || '/src/assets/image/app-icon.svg',
    createTime: new Date().toISOString(),
  };
  appList.value.unshift(newApp);
  total.value = appList.value.length;
  ElMessage.success(`应用 "${appData.appName}" 创建成功`);
};

// 处理输入应用ID确认
const handleInputAppIdConfirm = (formData: AppIdFormData) => {
  // 这里可以调用API保存应用ID信息
  console.log('保存应用ID信息:', formData);
  ElMessage.success('应用ID信息保存成功');
  // 可以调用API保存数据
  // saveAppIdInfo(selectedAppId.value, formData);
};

// 处理验证应用确认
const handleVerifyAppConfirm = (formData: VerifyAppFormData) => {
  // 这里可以调用API保存验证信息
  console.log('保存验证信息:', formData);
  ElMessage.success('应用验证信息保存成功');
  // 可以调用API保存数据
  // saveVerifyInfo(selectedAppId.value, formData);
};

// 打开广告管理抽屉
const openAdManagement = (app: App) => {
  selectedAppId.value = app.id;
  selectedApp.value = app;
  
  // 根据用户权限类型打开对应的抽屉
  if (userType.value === 'internal') {
    adManagementDrawerVisible.value = true;
  } else {
    externalAdManagementDrawerVisible.value = true;
  }
};

// 处理广告管理确认
const handleAdManagementConfirm = (adConfigData: any) => {
  // 这里可以调用API保存广告配置信息
  console.log('保存广告配置信息:', adConfigData);
  ElMessage.success('广告配置保存成功');
  // 可以调用API保存数据
  // saveAdConfig(selectedAppId.value, adConfigData);
};

// 处理外部广告管理确认
const handleExternalAdManagementConfirm = (data: any) => {
  // 这里可以调用API保存外部广告配置信息
  console.log('保存外部广告配置信息:', data);
  ElMessage.success('广告位创建成功');
  // 可以调用API保存数据
  // saveExternalAdConfig(selectedAppId.value, data);
};

onMounted(() => {
  // 在组件挂载后设置数据，避免setup阶段的响应式问题
  appList.value = mockAppData;
  total.value = appList.value.length;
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
