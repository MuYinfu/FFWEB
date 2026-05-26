<template>
  <div class="adx-page">
    <!-- 搜索和筛选区域 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-form-item label="SSP:" class="filter-form-item">
          <el-input
            v-model="searchForm.ssp_name"
            placeholder="请输入SSP名称"
            class="filter-input"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="状态:" class="filter-form-item">
          <el-select
            v-model="searchForm.access_status"
            placeholder="请选择SSP状态"
            class="filter-select"
            clearable
          >
            <el-option label="已下线" :value="0" />
            <el-option label="已上线" :value="1" />
          </el-select>
        </el-form-item>
        <!-- 查询 -->
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <!-- 重置 -->
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 创建按钮 -->
    <div class="create-button">
      <el-button type="primary" @click="handleCreateSsp">
        新建SSP
      </el-button>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <el-table
        v-loading="loading"
        :data="sspList"
        class="ssp-table"
        style="width: 100%"
        border
      >
        <el-table-column prop="ssp_name" label="SSP名称" min-width="120" align="center" />
        <el-table-column prop="company_name" label="公司名称" min-width="150" align="center" />
        <el-table-column prop="mid" label="媒体号" min-width="150" align="center" />
        <el-table-column prop="ssp_key" label="SSP_KEY" min-width="150" align="center" />
        <el-table-column label="接收请求QPS" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.qps_limit != null && row.qps_limit > 0 ? row.qps_limit : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="接收请求量级" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.request_volume_limit != null && row.request_volume_limit > 0 ? row.request_volume_limit + ' 万' : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="接收曝光量级" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.exposure_limit != null && row.exposure_limit > 0 ? row.exposure_limit : '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="updated_time" label="修改时间" min-width="180" align="center" />
        <el-table-column label="接入状态" min-width="140" align="center">
          <template #default="{ row }">
            <el-switch
              :model-value="row.access_status === 1"
              @change="(val: boolean) => handleStatusChange(row, val ? 1 : 0)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="140" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleManage(row)">
              管理
            </el-button>
            <el-button link type="primary" size="small" @click="handleLog(row)">
              日志
            </el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <!-- 分页区域 -->
    <div class="pagination-section">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.page_size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="prev, pager, next, sizes, total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>

    <!-- 创建/编辑SSP抽屉 -->
    <CreateSspDrawer
      v-model="createDrawerVisible"
      :type="editData ? 'edit' : 'create'"
      :edit-data="editData"
      @success="handleCreateSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, nextTick } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { authManager } from '@/utils/auth';
import CreateSspDrawer from './components/CreateSspDrawer.vue';
import {
  getSspList,
  updateSsp,
  type SspListItem,
  type GetSspListRequest,
} from '@/api/ssp';

// 加载状态
const loading = ref(false);
const router = useRouter();

// 搜索表单
const searchForm = reactive<{
  ssp_name: string;
  access_status: number | undefined;
}>({
  ssp_name: '',
  access_status: undefined,
});

// 保存筛选表单的初始值，用于判断值是否变化
// （本页面采用显式“查询/重置”，不再依赖 blur/change 自动触发）

// SSP列表数据
const sspList = ref<SspListItem[]>([]);

// 分页信息
const pagination = reactive({
  page: 1,
  page_size: 50,
  total: 0,
});

// 创建/编辑抽屉显示状态
const createDrawerVisible = ref(false);

// 编辑数据（用于编辑模式）
const editData = ref<SspListItem | null>(null);

// 获取SSP列表
const fetchSspList = async () => {
  try {
    loading.value = true;

    const params: GetSspListRequest = {
      page: pagination.page,
      page_size: pagination.page_size,
    };

    if (searchForm.ssp_name) {
      params.ssp_name = searchForm.ssp_name;
    }

    if (searchForm.access_status !== undefined) {
      params.access_status = searchForm.access_status;
    }

    const response = await getSspList(params);
    sspList.value = response.list;
    pagination.total = response.total;
  } catch (error: any) {
    console.error('获取SSP列表失败:', error);
    ElMessage.error(error?.message || '获取SSP列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  pagination.page = 1;
  fetchSspList();
};

// 重置筛选条件
const handleReset = () => {
  Object.assign(searchForm, {
    ssp_name: '',
    access_status: undefined,
  });
  pagination.page = 1;
  fetchSspList();
};

// 创建SSP
const handleCreateSsp = async () => {
  // 先清空编辑数据，进入创建模式
  editData.value = null;
  // 如果抽屉已经打开，先关闭再打开，确保表单重置
  if (createDrawerVisible.value) {
    createDrawerVisible.value = false;
    // 等待关闭动画完成后再打开
    await nextTick();
    setTimeout(() => {
      createDrawerVisible.value = true;
    }, 300);
  } else {
    createDrawerVisible.value = true;
  }
};

// 创建成功回调
const handleCreateSuccess = () => {
  fetchSspList();
};

// 管理SSP（编辑模式）
const handleManage = (row: SspListItem) => {
  editData.value = row; // 设置编辑数据
  nextTick(() => {
    createDrawerVisible.value = true; // 打开抽屉
  });
};

// 查看SSP日志
const handleLog = (row: SspListItem) => {
  router.push(`/adx-management/ssp/list/${row.id}/log`);
};

// 获取状态变更确认消息（0-已下线 1-已上线）
const getStatusChangeMessage = (oldStatus: number, newStatus: number): string => {
  const oldStatusName = oldStatus === 1 ? '已上线' : '已下线';
  const newStatusName = newStatus === 1 ? '已上线' : '已下线';
  const oldStatusNameBold = `<strong>${oldStatusName}</strong>`;
  const newStatusNameBold = `<strong>${newStatusName}</strong>`;
  if (oldStatus === 0 && newStatus === 1) {
    return `接入状态将变更为 ${newStatusNameBold}，切换后该SSP媒体将进行广告请求，确认切换？`;
  }
  if (oldStatus === 1 && newStatus === 0) {
    return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，切换后该SSP媒体将不再进行广告请求，其下启用中的广告位将自动关闭，确认切换？`;
  }
  return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，确认切换？`;
};

// 获取操作人信息（写入操作日志）
const getOperatorPayload = () => {
  const userInfo = authManager.getUserInfo();
  const operatorAccount =
    userInfo?.username || userInfo?.account_name || userInfo?.email || '';
  const operatorEmail = userInfo?.email || '';
  return {
    operator_account: operatorAccount,
    operator_email: operatorEmail,
  };
};

// 状态变更（0-已下线 1-已上线）
const handleStatusChange = async (row: SspListItem, newStatus: number) => {
  if (row.access_status === newStatus) {
    return;
  }
  if (newStatus !== 0 && newStatus !== 1) {
    ElMessage.warning('接入状态仅支持已下线、已上线');
    return;
  }

  const confirmMessage = getStatusChangeMessage(row.access_status, newStatus);

  try {
    await ElMessageBox.confirm(confirmMessage, '状态变更', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
      dangerouslyUseHTMLString: true,
    });

    await updateSsp(row.id, {
      access_status: newStatus,
      ...getOperatorPayload(),
    });

    ElMessage.success('状态更新成功');
    row.access_status = newStatus;
  } catch (error: any) {
    if (error === 'cancel') {
      return;
    }
    console.error('更新状态失败:', error);
    ElMessage.error(error?.message || '更新状态失败');
  }
};

// 分页大小变更
const handleSizeChange = (size: number) => {
  pagination.page_size = size;
  pagination.page = 1;
  fetchSspList();
};

// 当前页变更
const handleCurrentChange = (page: number) => {
  pagination.page = page;
  fetchSspList();
};

// 初始化
onMounted(() => {
  fetchSspList();
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.adx-page {
  background: $bg-white;
  border-radius: $border-radius-xs;
}

.filter-area {
  padding: $spacing-xl;
  border-bottom: 1px solid #ebeef5;
  .filter-controls {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-medium;
    margin-bottom: $spacing-medium;
    .filter-form-item {
      width: 280px;
      margin-bottom: 0;
      :deep(.el-form-item__label) {
        padding-right: $spacing-xs;
        white-space: nowrap;
        font-weight: 600;
        font-size: 15px;
      }
      :deep(.el-form-item__content) {
        .filter-input,
        .filter-select {
          width: 100%;
        }
      }
    }
  }
}

.create-button {
  padding: $spacing-xl;
  border-bottom: 1px solid #ebeef5;
}

.table-section {
  padding: $spacing-xl;
  .ssp-table {
    .status-buttons {
      display: flex;
      gap: $spacing-xs;
      flex-wrap: wrap;
      .el-button {
        margin: 0;
      }
    }
  }
}

.pagination-section {
  display: flex;
  justify-content: center;
  padding: 0 $spacing-xl $spacing-xl $spacing-xl;
}
</style>
