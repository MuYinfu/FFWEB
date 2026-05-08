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
        <el-button
          type="primary"
          :disabled="selectedAppIds.length === 0"
          @click="downloadAppList"
          >信息下载</el-button
        >
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table
          v-loading="loading"
          :data="appList"
          class="app-table"
          style="width: 100%"
          @selection-change="handleSelectionChange"
        >
          <el-table-column type="selection" width="55" />
          <el-table-column label="应用名称" min-width="120">
            <template #default="{ row }">
              <div class="app-info">
                <div class="app-icon">
                  <img :src="row.image_url" :alt="row.app_name" />
                </div>
                <div class="app-name">{{ row.app_name }}</div>
              </div>
            </template>
          </el-table-column>
          <el-table-column prop="app_type" label="应用类型" min-width="100" />
          <el-table-column prop="os" label="OS" min-width="100">
            <template #default="{ row }">
              {{ row.os === 1 ? 'iOS' : 'Android' }}
            </template>
          </el-table-column>
          <el-table-column label="包名" min-width="120">
            <template #default="{ row }">
              {{ row.package_name || '-' }}
            </template>
          </el-table-column>
          <el-table-column prop="id" label="应用ID" min-width="200">
            <template #default="{ row }">
              <el-button link size="small" type="primary" @click="viewApp(row)"
                >查看</el-button
              >
              <!-- 内部用户显示：查看 + 输入应用ID -->
              <template v-if="userStore.isInternal">
                <el-button
                  link
                  size="small"
                  type="primary"
                  @click="inputAppId(row)"
                  >输入应用ID</el-button
                >
              </template>
              <!-- 外部用户显示：查看 + 验证 -->
              <template v-if="userStore.isExternal">
                <el-button
                  link
                  size="small"
                  type="primary"
                  @click="verifyApp(row)"
                  >验证</el-button
                >
              </template>
            </template>
          </el-table-column>
          <el-table-column prop="status" label="应用状态" min-width="120">
            <template #default>
              <el-button link size="small" type="danger">未验证</el-button>
              <el-button link size="small" type="success">已验证</el-button>
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <div class="app-actions">
                <!-- 保留前两个操作按钮 -->
                <template v-if="isKf">
                  <el-button link size="small" type="primary" @click="openEditApp(row)"
                    >编辑</el-button
                  >
                  <el-button link size="small" @click="deleteApp(row)"
                    >删除</el-button
                  >
                  <el-button link size="small" @click="downloadSDK(row)"
                    >SDK下载</el-button
                  >
                </template>
                <template v-else>
                  <el-button
                    v-if="row.os === 1"
                    link
                    size="small"
                    @click="ipaUp(row)"
                    >ipa上传</el-button
                  >
                  <el-button
                    v-else-if="row.os === 2"
                    link
                    size="small"
                    @click="ipaUp(row)"
                    >apk上传</el-button
                  >
                </template>

                <!-- 更多操作下拉菜单 -->
                <el-dropdown trigger="hover" placement="bottom-end">
                  <el-button link size="small" class="more-actions-btn">
                    <el-icon><MoreFilled /></el-icon>
                  </el-button>
                  <template #dropdown>
                    <el-dropdown-menu>
                      <template v-if="isKf">
                        <el-dropdown-item @click="integrationGuide(row)">
                          集成方式
                        </el-dropdown-item>
                        <el-dropdown-item @click="openAdManagement(row)"
                          >广告管理</el-dropdown-item
                        >
                      </template>
                    </el-dropdown-menu>
                  </template>
                </el-dropdown>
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

    <el-dialog
      v-model="editDialogVisible"
      title="编辑应用"
      width="480px"
      destroy-on-close
      @closed="resetEditForm"
    >
      <el-form label-width="88px">
        <el-form-item label="应用名称">
          <el-input v-model="editForm.app_name" maxlength="200" show-word-limit />
        </el-form-item>
        <el-form-item label="包名">
          <el-input v-model="editForm.package_name" maxlength="256" />
        </el-form-item>
        <el-form-item label="状态">
          <el-input-number v-model="editForm.status" :min="1" :max="3" />
        </el-form-item>
      </el-form>
      <template #footer>
        <el-button @click="editDialogVisible = false">取消</el-button>
        <el-button type="primary" :loading="editSaving" @click="submitEditApp"
          >保存</el-button
        >
      </template>
    </el-dialog>

    <!-- 新建应用抽屉 -->
    <CreateAppDrawer
      v-model="createAppDrawerVisible"
      :activeTab="activeTab"
      @success="handleCreateAppSuccess"
    />

    <!-- 查看应用抽屉 -->
    <ViewAppDrawer
      v-model="viewAppDrawerVisible"
      :appData="selectedApp"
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
import { ref, reactive, onMounted, watch } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';
import { MoreFilled } from '@element-plus/icons-vue';
import CreateAppDrawer from './components/CreateAppDrawer.vue';
import ViewAppDrawer from './components/ViewAppDrawer.vue';
import InputAppDrawer from './components/InputAppDrawer.vue';
import VerifyAppDrawer from './components/VerifyAppDrawer.vue';
import AdManagementDrawer from './components/AdManagementDrawer.vue';
import ExternalAdManagementDrawer from './components/ExternalAdManagementDrawer.vue';
import {
  downloadApp,
  listPortalApps,
  deletePortalApp,
  updatePortalApp,
} from '@/api/app';
import { handleDownloadResponse } from '@/utils/download';
import { useUserStore } from '@ai/store/src/modules/user';

import { AppType, OSType, RegionTab } from '@/types/app';
import type {
  AppSearchForm,
  CreateAppFormData,
  AppIdFormData,
  VerifyAppFormData,
  AppDetail,
  PortalAppRecord,
} from '@/types/app';

const userStore = useUserStore();
const isKf = true;
const loading = ref(false);
const editDialogVisible = ref(false);
const editSaving = ref(false);
const editForm = reactive({
  id: 0,
  app_name: '',
  package_name: '',
  status: 1,
});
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
const selectedApp = ref<AppDetail | undefined>();

const searchForm = reactive<AppSearchForm>({
  appName: '',
  appType: '',
  os: '',
  packageName: '',
});

// 应用列表数据
const appList = ref<AppDetail[]>([]);
// 选中的应用ID列表
const selectedAppIds = ref<number[]>([]);

function portalRecordToAppDetail(row: PortalAppRecord): AppDetail {
  return {
    id: row.app_id,
    app_name: row.app_name,
    package_name: row.package_name || '',
    region: row.region,
    os: row.os,
    app_type: row.app_type,
    adjust: { app_id: '', identity_code: '' },
    facebook: { app_id: '', token: '', install_ref_key: '' },
    max: {
      sdk_key: '',
      incentive_unit_id: '',
      interstitial_unit_id: '',
      banner_unit_id: '',
      native_unit_id: '',
      admob_unit_id: '',
    },
    game_analytics: { game_key: '', secret_key: '' },
    app_store_connect: { private_key: '', key_id: '', issuer_id: '' },
    talking_data: { app_id: '' },
    taku: {
      app_id: '',
      app_key: '',
      native_unit_id: '',
      incentive_unit_id: '',
      interstitial_unit_id: '',
      open_screen_unit_id: '',
      banner_unit_id: '',
    },
    adns: {},
    online_status: row.status,
    image_url: row.icon || '',
    package_url: '',
    currency_symbol: '',
    is_delete: 0,
    channnel_name: '',
    owner: [],
    created_time: row.create_time,
    updated_time: row.update_time,
  };
}

const fetchAppList = async () => {
  loading.value = true;
  try {
    const region =
      activeTab.value === RegionTab.CHINA ? '中国' : '海外';
    const params: Parameters<typeof listPortalApps>[0] = {
      page: currentPage.value,
      page_size: pageSize.value,
      region,
    };
    const name = searchForm.appName.trim();
    if (name) params.app_name = name;
    if (searchForm.appType) params.app_type = String(searchForm.appType);
    if (searchForm.os === OSType.IOS) params.os = 1;
    else if (searchForm.os === OSType.ANDROID) params.os = 2;
    const pkg = searchForm.packageName.trim();
    if (pkg) params.package_name = pkg;

    const data = await listPortalApps(params);
    appList.value = data.list.map(portalRecordToAppDetail);
    total.value = data.total;
  } catch (error) {
    console.error('获取应用列表失败:', error);
    ElMessage.error('获取应用列表失败');
  } finally {
    loading.value = false;
  }
};

const setActiveTab = (tab: RegionTab) => {
  activeTab.value = tab;
  currentPage.value = 1;
  void fetchAppList();
};

const viewApp = (app: AppDetail) => {
  selectedApp.value = app;
  viewAppDrawerVisible.value = true;
};

const inputAppId = (app: AppDetail) => {
  selectedAppId.value = app.id.toString();
  inputAppDrawerVisible.value = true;
};

const verifyApp = (app: AppDetail) => {
  selectedAppId.value = app.id.toString();
  selectedApp.value = app;
  verifyAppDrawerVisible.value = true;
};

const openEditApp = (app: AppDetail) => {
  editForm.id = app.id;
  editForm.app_name = app.app_name;
  editForm.package_name = app.package_name || '';
  editForm.status = app.online_status ?? 1;
  editDialogVisible.value = true;
};

const resetEditForm = () => {
  editForm.id = 0;
  editForm.app_name = '';
  editForm.package_name = '';
  editForm.status = 1;
};

const submitEditApp = () => {
  if (!editForm.id || !editForm.app_name.trim()) {
    ElMessage.warning('请填写应用名称');
    return;
  }
  editSaving.value = true;
  updatePortalApp(editForm.id, {
    app_name: editForm.app_name.trim(),
    package_name: editForm.package_name.trim(),
    status: editForm.status,
  })
    .then(() => {
      ElMessage.success('已保存');
      editDialogVisible.value = false;
      void fetchAppList();
    })
    .catch(() => {
      ElMessage.error('保存失败');
    })
    .finally(() => {
      editSaving.value = false;
    });
};

const deleteApp = (app: AppDetail) => {
  ElMessageBox.confirm(
    `确定删除应用: ${app.app_name} 吗？删除后，平台将不再记录该应用相关。历史数据将会保留，如需查看历史数据，请联系平台管理员。"`,
    '应用删除',
    {
      type: 'warning',
      showCancelButton: true,
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    }
  ).then(() => {
    deletePortalApp(app.id)
      .then(() => {
        ElMessage.success(`已删除应用: ${app.app_name}`);
        void fetchAppList();
      })
      .catch(() => {
        ElMessage.error('删除失败');
      });
  });
};

const downloadSDK = (app: AppDetail) => {
  ElMessage.info(`下载SDK: ${app.app_name}`);
};

const integrationGuide = (app: AppDetail) => {
  ElMessage.info(`集成方式: ${app.app_name}`);
};

const ipaUp = (app: AppDetail) => {
  ElMessage.info(`Ipa上传: ${app.app_name}`);
};

const handleSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
  void fetchAppList();
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
  void fetchAppList();
};

// 打开新建应用抽屉
const openCreateAppDrawer = () => {
  createAppDrawerVisible.value = true;
};

// 处理表格选择变化
const handleSelectionChange = (selection: AppDetail[]) => {
  selectedAppIds.value = selection.map((app) => app.id);
};

// 下载应用列表
const downloadAppList = () => {
  if (selectedAppIds.value.length === 0) {
    ElMessage.warning('请先选择要下载的应用');
    return;
  }

  downloadApp({
    app_incr_ids: selectedAppIds.value,
  })
    .then((res) => {
      // 使用通用下载方法处理文件流
      handleDownloadResponse(res, 'app_download', 'zip');
      ElMessage.success(`成功下载 ${selectedAppIds.value.length} 个应用的信息`);
    })
    .catch((error) => {
      console.error('下载失败:', error);
      ElMessage.error('下载失败，请重试');
    });
};

// 处理创建应用成功
const handleCreateAppSuccess = (appData: CreateAppFormData) => {
  void fetchAppList();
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
const openAdManagement = (app: AppDetail) => {
  selectedAppId.value = app.id.toString();
  selectedApp.value = app;

  // 根据用户权限类型打开对应的抽屉
  if (userStore.isInternal) {
    adManagementDrawerVisible.value = true;
  } else {
    externalAdManagementDrawerVisible.value = true;
  }
};

// 处理广告管理确认
const handleAdManagementConfirm = (adConfigData: {
  feed: { id: string; name: string; request: string }[];
  interstitial: { id: string; name: string; request: string }[];
  splash: { id: string; name: string; request: string }[];
  banner: { id: string; name: string; request: string }[];
  reward: { id: string; name: string; request: string }[];
}) => {
  // 这里可以调用API保存广告配置信息
  console.log('保存广告配置信息:', adConfigData);
  ElMessage.success('广告配置保存成功');
  // 可以调用API保存数据
  // saveAdConfig(selectedAppId.value, adConfigData);
};

// 处理外部广告管理确认
const handleExternalAdManagementConfirm = (data: Record<string, unknown>) => {
  // 这里可以调用API保存外部广告配置信息
  console.log('保存外部广告配置信息:', data);
  ElMessage.success('广告位创建成功');
  // 可以调用API保存数据
  // saveExternalAdConfig(selectedAppId.value, data);
};

let searchDebounce: ReturnType<typeof setTimeout> | null = null;
watch(
  () => ({ ...searchForm }),
  () => {
    if (searchDebounce) clearTimeout(searchDebounce);
    searchDebounce = setTimeout(() => {
      currentPage.value = 1;
      void fetchAppList();
    }, 400);
  },
  { deep: true }
);

onMounted(() => {
  void fetchAppList();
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
  align-items: center;
  gap: 8px;

  .el-button {
    color: $primary-color;
    transition: color 0.3s ease;
  }

  .more-actions-btn {
    padding: 4px 8px;
    border: none !important;
    outline: none !important;
    box-shadow: none !important;
    background: transparent !important;

    .el-icon {
      font-size: 16px;
      color: $text-medium;
    }

    &:hover {
      border: none !important;
      outline: none !important;
      box-shadow: none !important;
      background: transparent !important;
      
      .el-icon {
        color: $primary-color;
      }
    }

    &:focus {
      border: none !important;
      outline: none !important;
      box-shadow: none !important;
      background: transparent !important;
    }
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

      .more-actions-btn {
        padding: 4px;

        .el-icon {
          font-size: 14px;
        }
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
