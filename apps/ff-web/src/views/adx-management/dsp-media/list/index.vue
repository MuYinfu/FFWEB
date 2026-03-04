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
            @blur="handleInputBlur"
          />
        </div>
        <div class="filter-item">
          <label class="filter-label">状态:</label>
          <el-select
            v-model="searchForm.access_status"
            placeholder="请选择DSP状态"
            class="filter-select"
            clearable
            @change="handleSelectChange"
          >
            <el-option label="接入中" :value="0" />
            <el-option label="测试中" :value="1" />
            <el-option label="已上线" :value="2" />
            <el-option label="已下线" :value="3" />
          </el-select>
        </div>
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
        <el-table-column prop="m_cid" label="媒体ID" min-width="120" align="center" />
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
        <el-table-column label="接入状态" min-width="320" align="center">
          <template #default="{ row }">
            <div class="status-buttons">
              <el-button
                :type="row.access_status === 0 ? 'primary' : 'default'"
                size="small"
                :plain="row.access_status !== 0"
                :disabled="row.access_status === 1 || row.access_status === 2 || row.access_status === 3"
                @click="handleStatusChange(row, 0)"
              >
                接入中
              </el-button>
              <el-button
                :type="row.access_status === 1 ? 'primary' : 'default'"
                size="small"
                :plain="row.access_status !== 1"
                :disabled="row.access_status === 2"
                @click="handleStatusChange(row, 1)"
              >
                测试中
              </el-button>
              <el-button
                :type="row.access_status === 2 ? 'primary' : 'default'"
                size="small"
                :plain="row.access_status !== 2"
                :disabled="row.access_status === 0 || row.access_status === 3"
                @click="handleStatusChange(row, 2)"
              >
                已上线
              </el-button>
              <el-button
                :type="row.access_status === 3 ? 'primary' : 'default'"
                size="small"
                :plain="row.access_status !== 3"
                :disabled="row.access_status === 0"
                @click="handleStatusChange(row, 3)"
              >
                已下线
              </el-button>
            </div>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="100" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleManage(row)">
              管理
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
import { ElMessage, ElMessageBox } from 'element-plus';
import CreateDspDrawer from './components/CreateDspDrawer.vue';
import {
  getDspList,
  updateDspAccessStatus,
  type DspListItem,
  type GetDspListRequest,
} from '@/api/dsp';

// 加载状态
const loading = ref(false);

// 搜索表单
const searchForm = reactive<{
  dsp_name: string;
  access_status: number | undefined;
}>({
  dsp_name: '',
  access_status: undefined,
});

// 保存筛选表单的初始值，用于判断值是否变化
const initialSearchForm = reactive<{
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
  // 更新初始值
  initialSearchForm.dsp_name = searchForm.dsp_name;
  initialSearchForm.access_status = searchForm.access_status;
  fetchDspList();
};

// 输入框失去焦点时检查值是否变化
const handleInputBlur = () => {
  if (initialSearchForm.dsp_name !== searchForm.dsp_name) {
    handleSearch();
  }
};

// 选择框值变化时检查值是否变化
const handleSelectChange = () => {
  if (initialSearchForm.access_status !== searchForm.access_status) {
    handleSearch();
  }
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

// 状态名称映射
const getStatusName = (status: number): string => {
  const statusMap: Record<number, string> = {
    0: '接入中',
    1: '测试中',
    2: '已上线',
    3: '已下线',
  };
  return statusMap[status] || '未知';
};

// 判断状态切换是否允许
const isStatusChangeAllowed = (currentStatus: number, targetStatus: number): boolean => {
  // 接入中（0）只能切换到测试中（1）
  if (currentStatus === 0) {
    return targetStatus === 1;
  }
  // 测试中（1）可以切换到已上线（2）或已下线（3）
  if (currentStatus === 1) {
    return targetStatus === 2 || targetStatus === 3;
  }
  // 已上线（2）只能切换到已下线（3）
  if (currentStatus === 2) {
    return targetStatus === 3;
  }
  // 已下线（3）只能切换到测试中（1）
  if (currentStatus === 3) {
    return targetStatus === 1;
  }
  return false;
};

// 获取状态变更确认消息
const getStatusChangeMessage = (oldStatus: number, newStatus: number): string => {
  const oldStatusName = getStatusName(oldStatus);
  const newStatusName = getStatusName(newStatus);
  const oldStatusNameBold = `<strong>${oldStatusName}</strong>`;
  const newStatusNameBold = `<strong>${newStatusName}</strong>`;
  
  // 接入中（0）→ 测试中（1）
  if (oldStatus === 0 && newStatus === 1) {
    return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，线上接口将变更为测试接口，切换后该DSP媒体可进行请求测试，确认切换？`;
  }
  
  // 测试中（1）→ 已上线（2）
  if (oldStatus === 1 && newStatus === 2) {
    return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，线上接口将变更为正式接口，切换后该DSP媒体将进行广告请求，并开始计费，确认切换？`;
  }
  
  // 测试中（1）→ 已下线（3）
  if (oldStatus === 1 && newStatus === 3) {
    return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，线上接口将下线，切换后该DSP媒体将不再进行广告请求，请关注后续请求余量，确认切换？`;
  }
  
  // 已上线（2）→ 已下线（3）
  if (oldStatus === 2 && newStatus === 3) {
    return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，线上接口将下线，切换后该DSP媒体将不再进行广告请求，请关注后续请求余量，确认切换？`;
  }
  
  // 已下线（3）→ 测试中（1）
  if (oldStatus === 3 && newStatus === 1) {
    return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，线上接口将变更为测试接口，切换后该DSP媒体可进行请求测试，确认切换？`;
  }
  
  // 默认消息（理论上不应该到达这里）
  return `接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，确认切换？`;
};

// 状态变更
const handleStatusChange = async (row: DspListItem, newStatus: number) => {
  // 如果状态相同，直接返回
  if (row.access_status === newStatus) {
    return;
  }

  // 检查状态切换是否允许
  if (!isStatusChangeAllowed(row.access_status, newStatus)) {
    ElMessage.warning('该状态切换不被允许');
    return;
  }

  // 如果状态从 已下线（3）切换到测试中（1），需要校验 qps_limit
  if (row.access_status === 3 && newStatus === 1) {
    if (row.qps_limit !== undefined && row.qps_limit !== null && row.qps_limit > 100) {
      ElMessage.warning('测试状态下QPS限额为100，请先调整QPS 再调整状态！');
      return;
    }
  }

  // 获取确认消息
  const confirmMessage = getStatusChangeMessage(row.access_status, newStatus);

  try {
    // 显示确认对话框
    await ElMessageBox.confirm(confirmMessage, '状态变更', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
      dangerouslyUseHTMLString: true,
    });

    // 用户点击确认后执行更新（使用专用接口，仅更新 access_status）
    await updateDspAccessStatus(row.id, newStatus);

    ElMessage.success('状态更新成功');
    // 更新本地数据
    row.access_status = newStatus;
  } catch (error: any) {
    // 用户点击取消或关闭对话框时，error 会是 'cancel'
    if (error === 'cancel') {
      return; // 用户取消，不执行任何操作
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
  // 保存初始值
  initialSearchForm.dsp_name = searchForm.dsp_name;
  initialSearchForm.access_status = searchForm.access_status;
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
  .dsp-table {
    .status-buttons {
      display: flex;
      gap: $spacing-xs;
      justify-content: center;
      flex-wrap: wrap;
    }
  }
}

.pagination-section {
  padding: $spacing-xl;
  display: flex;
  justify-content: center;
}
</style>
