<template>
  <div class="adx-page">
    <!-- 搜索和筛选区域 -->
    <div class="filter-area">
      <div class="filter-controls">
        <div class="filter-item">
          <label class="filter-label">DSP:</label>
          <el-input
            v-model="searchForm.dsp_name"
            placeholder="请输入DSP名称"
            class="filter-input"
            clearable
            @keyup.enter="handleSearch"
          />
        </div>
        <div class="filter-item">
          <label class="filter-label">接入状态:</label>
          <el-select
            v-model="searchForm.access_status"
            placeholder="请选择接入状态"
            class="filter-select"
            clearable
          >
            <el-option label="已下线" :value="0" />
            <el-option label="已上线" :value="1" />
          </el-select>
        </div>
        <!-- 查询 -->
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <!-- 重置 -->
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 创建按钮 -->
    <div class="create-button">
      <el-button type="primary" @click="handleCreateDsp">
        新建DSP
      </el-button>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <el-table
        v-loading="loading"
        :data="dspList"
        class="dsp-table"
        style="width: 100%"
        border
      >
        <el-table-column prop="dsp_name" label="DSP名称" min-width="120" align="center" />
        <el-table-column prop="company_name" label="公司名称" min-width="150" align="center" />
        <el-table-column label="媒体ID" min-width="160" align="center">
          <template #default="{ row }">
            {{ formatMediaCid(row) }}
          </template>
        </el-table-column>
        <el-table-column prop="cid" label="DSP_ID" min-width="150" align="center" />
        <el-table-column prop="dsp_key" label="DSP_KEY" min-width="150" align="center" />
        <el-table-column label="请求QPS" min-width="100" align="center">
          <template #default="{ row }">
            {{ row.total_qps_request != null && row.total_qps_request > 0 ? row.total_qps_request : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="请求量级" min-width="100" align="center">
          <template #default="{ row }">
            {{ row.total_request_volume != null && row.total_request_volume > 0 ? row.total_request_volume + ' 万' : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="曝光量级" min-width="110" align="center">
          <template #default="{ row }">
            {{ row.total_exposure_limit != null && row.total_exposure_limit > 0 ? row.total_exposure_limit : '-' }}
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

    <!-- 创建/编辑DSP抽屉 -->
    <CreateDspDrawer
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
import CreateDspDrawer from './components/CreateDspDrawer.vue';
import {
  getDspList,
  updateDspAccessStatus,
  type DspListItem,
  type GetDspListRequest,
} from '@/api/dsp';
import { getOperatorPayload } from '@/utils/operatorPayload';

const formatMediaCid = (row: DspListItem) => {
  if (row.split_os_m_cid === 1) {
    const parts: string[] = [];
    if (row.m_cid_ios) {
      parts.push(`iOS: ${row.m_cid_ios}`);
    }
    if (row.m_cid_android) {
      parts.push(`Android: ${row.m_cid_android}`);
    }
    return parts.length > 0 ? parts.join(' / ') : '-';
  }
  return row.m_cid || '-';
};

// 加载状态
const loading = ref(false);
const router = useRouter();

// 搜索表单
const searchForm = reactive<{
  dsp_name: string;
  access_status: number | undefined;
}>({
  dsp_name: '',
  access_status: undefined,
});

// DSP列表数据
const dspList = ref<DspListItem[]>([]);

// 分页信息
const pagination = reactive({
  page: 1,
  page_size: 50,
  total: 0,
});

// 创建/编辑抽屉显示状态
const createDrawerVisible = ref(false);

// 编辑数据（用于编辑模式）
const editData = ref<DspListItem | null>(null);

// 获取DSP列表
const fetchDspList = async () => {
  try {
    loading.value = true;

    const params: GetDspListRequest = {
      page: pagination.page,
      page_size: pagination.page_size,
    };

    if (searchForm.dsp_name) {
      params.dsp_name = searchForm.dsp_name;
    }

    if (searchForm.access_status !== undefined) {
      params.access_status = searchForm.access_status;
    }

    const response = await getDspList(params);
    dspList.value = response.list;
    pagination.total = response.total;
  } catch (error: any) {
    console.error('获取DSP列表失败:', error);
    ElMessage.error(error?.message || '获取DSP列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  pagination.page = 1;
  fetchDspList();
};

// 重置筛选条件
const handleReset = () => {
  Object.assign(searchForm, {
    dsp_name: '',
    access_status: undefined,
  });
  pagination.page = 1;
  fetchDspList();
};

// 创建DSP
const handleCreateDsp = async () => {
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
  fetchDspList();
};

// 管理DSP（编辑模式）
const handleManage = (row: DspListItem) => {
  editData.value = row; // 设置编辑数据
  nextTick(() => {
    createDrawerVisible.value = true; // 打开抽屉
  });
};

// 查看DSP日志
const handleLog = (row: DspListItem) => {
  router.push(`/adx-management/dsp/list/${row.id}/log`);
};

// 获取状态变更确认消息（0-已下线 1-已上线）
const getStatusChangeMessage = (oldStatus: number, newStatus: number): string => {
  const oldStatusName = oldStatus === 1 ? '已上线' : '已下线';
  const newStatusName = newStatus === 1 ? '已上线' : '已下线';
  const oldStatusNameBold = `<strong>${oldStatusName}</strong>`;
  const newStatusNameBold = `<strong>${newStatusName}</strong>`;
  if (oldStatus === 0 && newStatus === 1) {
    return `接入状态将变更为 ${newStatusNameBold}，切换后该DSP媒体将进行广告请求，确认切换？`;
  }
  if (oldStatus === 1 && newStatus === 0) {
    return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，切换后该DSP媒体将不再进行广告请求，其下启用中的广告位将自动关闭，确认切换？`;
  }
  return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，确认切换？`;
};

// 状态变更（0-已下线 1-已上线）
const handleStatusChange = async (row: DspListItem, newStatus: number) => {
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

    await updateDspAccessStatus(row.id, newStatus, getOperatorPayload());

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
  fetchDspList();
};

// 当前页变更
const handleCurrentChange = (page: number) => {
  pagination.page = page;
  fetchDspList();
};

// 初始化
onMounted(() => {
  fetchDspList();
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
    gap: $spacing-medium;
    .filter-item {
      display: flex;
      align-items: center;
      gap: $spacing-xs;
      width: 280px;
      .filter-label {
        white-space: nowrap;
        font-weight: 600;
        font-size: 15px;
        color: #606266;
      }
      .filter-input {
        flex: 1;
      }
      .filter-select {
        flex: 1;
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
}

.pagination-section {
  padding: $spacing-xl;
  display: flex;
  justify-content: center;
}
</style>
