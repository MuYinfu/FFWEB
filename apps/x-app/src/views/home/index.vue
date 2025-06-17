<template>
  <div class="app-list-page">
    <SidebarMenu class="sidebar" />
    <div class="main-content">
      <HeaderBar @command="handleHeaderCommand" />
      <Tabs v-model="activeTab" /> <!-- 绑定 activeTab -->
      <div class="search-bar-container">
        <SearchBar v-model="searchQuery" @search="fetchApps" /> <!-- 绑定 searchQuery 和 search 事件 -->
        <el-button type="primary" @click="handleCreateApp">创建应用</el-button>
      </div>
      <ListTable :tableData="paginatedTableData"
        @copy="handleCopy"
        @edit="handleEdit"
        @delete="handleDelete"
        @download-sdk="handleDownloadSdk"
        @integrate="handleIntegrate"
        @upload-apk="handleUploadApk"
      />
      <PaginationBar
        :total="totalItems"
        v-model:page-size="pageSize"
        v-model:current-page="currentPage"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 弹窗组件 -->
    <EditAppDialog ref="editAppDialogRef" />
    <DeleteConfirmDialog ref="deleteConfirmDialogRef" />
    <DownloadSdkDialog ref="downloadSdkDialogRef" />
    <IntegrateMethodDialog ref="integrateMethodDialogRef" />
    <UploadApkDialog ref="uploadApkDialogRef" />

    <!-- HeaderBar对应的对话框 -->
    <BasicInfoDialog ref="basicInfoDialogRef" />
    <TeamManagementDialog ref="teamManagementDialogRef" />
  </div>
</template>

<script setup lang="ts">
import { ref, onMounted, watch } from 'vue';
import SidebarMenu from '@/components/SidebarMenu.vue';
import HeaderBar from '@/components/HeaderBar.vue';
import Tabs from '@/components/Tabs.vue';
import SearchBar from '@/components/SearchBar.vue';
import ListTable from '@/components/ListTable.vue';
import PaginationBar from '@/components/PaginationBar.vue';

// 导入弹窗组件
import EditAppDialog from '@/components/EditAppDialog.vue';
import DeleteConfirmDialog from '@/components/DeleteConfirmDialog.vue';
import DownloadSdkDialog from '@/components/DownloadSdkDialog.vue';
import IntegrateMethodDialog from '@/components/IntegrateMethodDialog.vue';
import UploadApkDialog from '@/components/UploadApkDialog.vue';

// 导入HeaderBar对应的对话框
import BasicInfoDialog from '@/components/BasicInfoDialog.vue';
import TeamManagementDialog from '@/components/TeamManagementDialog.vue';

// 弹窗组件实例引用
const editAppDialogRef = ref<InstanceType<typeof EditAppDialog> | null>(null);
const deleteConfirmDialogRef = ref<InstanceType<typeof DeleteConfirmDialog> | null>(null);
const downloadSdkDialogRef = ref<InstanceType<typeof DownloadSdkDialog> | null>(null);
const integrateMethodDialogRef = ref<InstanceType<typeof IntegrateMethodDialog> | null>(null);
const uploadApkDialogRef = ref<InstanceType<typeof UploadApkDialog> | null>(null);

// HeaderBar对话框实例引用
const basicInfoDialogRef = ref<InstanceType<typeof BasicInfoDialog> | null>(null);
const teamManagementDialogRef = ref<InstanceType<typeof TeamManagementDialog> | null>(null);

// 表格数据 (示例数据，后续需要从API获取)
interface AppItem {
  name: string;
  type: string;
  os: string;
  id: string;
}

const allTableData = ref<AppItem[]>([ // 存放所有数据
  { name: 'App Name 1', type: '小说阅读', os: 'iOS', id: '3E2F222320A546A0B94EB54507999FB0' },
  { name: 'App Name 2', type: '工具类', os: 'Android', id: 'B2C3D4E5F61234567890A1B2C3D4E5F6' },
  { name: 'App Name 3', type: '游戏', os: 'Android', id: 'C1C1C1C1C1C1C1C1C1C1C1C1C1C1C1C1' },
  { name: '另一个小说App', type: '小说阅读', os: 'iOS', id: 'D2D2D2D2D2D2D2D2D2D2D2D2D2D2D2D2' },
  { name: '测试应用', type: '工具类', os: 'iOS', id: 'E3E3E3E3E3E3E3E3E3E3E3E3E3E3E3E3' },
  // 添加更多示例数据
]);

// 搜索和分页状态
const activeTab = ref('china'); // 当前激活的页签
const searchQuery = ref(''); // 搜索关键字
const currentPage = ref(1); // 当前页码
const pageSize = ref(10); // 每页条数
const totalItems = ref(0); // 总数据量

// 模拟从后端获取数据（包含搜索和分页逻辑）
const fetchApps = () => {
  console.log(`Fetching data for tab: ${activeTab.value}, query: ${searchQuery.value}, page: ${currentPage.value}, size: ${pageSize.value}`);

  // 模拟数据过滤（根据搜索关键字）
  const filteredData = allTableData.value.filter(item =>
    item.name.includes(searchQuery.value) || item.id.includes(searchQuery.value)
  );

  totalItems.value = filteredData.length;

  // 模拟数据分页
  const startIndex = (currentPage.value - 1) * pageSize.value;
  const endIndex = startIndex + pageSize.value;
  paginatedTableData.value = filteredData.slice(startIndex, endIndex);

  // TODO: 实际项目中，这里应该调用后端 API，并更新 allTableData, totalItems 和 paginatedTableData
};

// 计算当前页显示的数据
const paginatedTableData = ref<AppItem[]>([]);

// 在组件挂载时加载数据
onMounted(() => {
  fetchApps();
});

// 监听分页变化重新获取数据
const handleSizeChange = (val: number) => {
  pageSize.value = val;
  currentPage.value = 1; // 每页条数改变时重置到第一页
  fetchApps();
};

const handleCurrentChange = (val: number) => {
  currentPage.value = val;
  fetchApps();
};

// 监听页签变化重新获取数据
watch(activeTab, () => {
    searchQuery.value = ''; // 页签切换时清空搜索关键字
    currentPage.value = 1; // 页签切换时重置到第一页
    pageSize.value = 10; // 页签切换时重置每页条数
    fetchApps();
});

// 监听HeaderBar的command事件
const handleHeaderCommand = (command: string) => {
    console.log('HeaderBar command received:', command);
    switch (command) {
        case 'profile':
            basicInfoDialogRef.value?.open();
            break;
        case 'team':
            teamManagementDialogRef.value?.open();
            break;
        case 'logout':
            // 退出登录逻辑由HeaderBar或更顶层组件处理
            break;
        default:
            break;
    }
};

// 事件处理函数 (已在之前添加基础实现，这里确保它们调用了弹窗的 open 方法)
const handleCopy = (row: AppItem) => {
  console.log('Copy clicked', row);
  if (row.id) {
    navigator.clipboard.writeText(row.id)
      .then(() => {
        console.log('App ID copied!');
        // TODO: 显示复制成功提示 (可以使用 ElMessage)
      })
      .catch(err => {
        console.error('Failed to copy App ID: ', err);
        // TODO: 显示复制失败提示 (可以使用 ElMessage)
      });
  }
};

const handleEdit = (row: AppItem) => {
  console.log('Edit clicked', row);
  editAppDialogRef.value?.open(row);
};

const handleDelete = (row: AppItem) => {
  console.log('Delete clicked', row);
  deleteConfirmDialogRef.value?.open(row);
};

const handleDownloadSdk = (row: AppItem) => {
  console.log('Download SDK clicked', row);
  downloadSdkDialogRef.value?.open(row);
};

const handleIntegrate = (row: AppItem) => {
  console.log('Integrate Method clicked', row);
  integrateMethodDialogRef.value?.open(row);
};

const handleUploadApk = (row: AppItem) => {
  console.log('Upload Apk clicked', row);
  uploadApkDialogRef.value?.open(row);
};

// 处理创建应用按钮点击事件
const handleCreateApp = () => {
  console.log('Create App button clicked');
  editAppDialogRef.value?.open(); // 调用open方法但不传数据，表示创建新应用
};

</script>

<style scoped>
.app-list-page {
  display: flex;
  min-height: 100vh;
}

.sidebar {
  width: 180px; /* 桌面端侧边栏宽度 */
  flex-shrink: 0;
}

.main-content {
  flex: 1;
  padding: 24px;
  background: #f5f6fa;
  overflow-x: hidden; /* 防止表格过宽时出现横向滚动条影响布局 */
}

.search-bar-container {
  display: flex;
  align-items: center;
  margin-bottom: 16px;
}

.search-bar-container .el-input {
  margin-right: 16px; /* 搜索框和按钮之间的间距 */
}

/* 响应式布局：当屏幕宽度小于等于 768px 时 */
@media (max-width: 768px) {
  .app-list-page {
    flex-direction: column; /* 垂直排列 */
  }

  .sidebar {
    width: 100%; /* 侧边栏宽度占满 */
    min-height: auto; /* 取消最小高度限制 */
  }

  .main-content {
    padding: 16px; /* 减小内边距 */
  }

  .search-bar-container {
      flex-direction: column; /* 搜索框和按钮垂直排列 */
      align-items: stretch; /* 拉伸宽度 */
  }

  .search-bar-container .el-input {
      margin-right: 0; /* 移除右侧间距 */
      margin-bottom: 16px; /* 增加底部间距 */
  }

  /* 可以考虑在这里隐藏侧边栏或者使其可切换显示 */
  /* .sidebar { display: none; } */
}

/* 可以添加更多断点 */
/* @media (max-width: 1024px) { ... } */
</style>