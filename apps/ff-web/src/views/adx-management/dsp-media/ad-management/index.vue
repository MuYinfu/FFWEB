<template>
  <div class="adx-page">
    <!-- 搜索和筛选区域 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-form-item label="广告位：" class="filter-form-item">
          <el-select
            v-model="searchForm.ad_slot_type"
            placeholder="请选择广告位"
            class="filter-select"
            clearable
          >
            <el-option
              v-for="type in AD_SLOT_TYPES"
              :key="type.value"
              :label="type.name"
              :value="type.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="DSP：" class="filter-form-item">
          <el-input
            v-model="searchForm.dsp_name"
            placeholder="请输入DSP名称"
            class="filter-input"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="广告位ID：" class="filter-form-item">
          <el-input
            v-model="searchForm.ad_id"
            placeholder="请输入广告位ID"
            class="filter-input"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="广告位名称：" class="filter-form-item">
          <el-input
            v-model="searchForm.ad_slot_name"
            placeholder="请输入广告位名称"
            class="filter-input"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="OS：" class="filter-form-item">
          <el-select
            v-model="searchForm.os"
            placeholder="请选择OS："
            class="filter-select"
            clearable
          >
            <el-option label="android" value="android" />
            <el-option label="iOS" value="iOS" />
          </el-select>
        </el-form-item>
        <el-form-item label="状态：" class="filter-form-item">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择配置状态"
            class="filter-select"
            clearable
          >
            <el-option label="启用" :value="1" />
            <el-option label="关闭" :value="0" />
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
      <el-button type="primary" @click="handleCreateAdslot">新建广告位</el-button>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <el-table
        v-loading="loading"
        :data="adslotList"
        class="adslot-table"
        style="width: 100%"
        border
      >
        <el-table-column label="广告位" min-width="100" align="center">
          <template #default="{ row }">
            {{ getAdSlotTypeName(row.ad_slot_type) }}
          </template>
        </el-table-column>
        <el-table-column label="DSP" min-width="120" align="center">
          <template #default="{ row }">
            <span class="dsp-name-cell">{{ formatDspNameWithCid(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="ad_id" label="广告位ID" min-width="120" align="center" />
        <el-table-column prop="ad_slot_name" label="广告位名称" min-width="150" align="center" />
        <el-table-column prop="os" label="OS" min-width="80" align="center" />
        <el-table-column label="请求QPS" min-width="100" align="center">
          <template #default="{ row }">
            {{ row.rate_limit_type === 1 && row.qps_limit != null && row.qps_limit !== '' ? row.qps_limit : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="请求量级" min-width="100" align="center">
          <template #default="{ row }">
            {{ row.rate_limit_type === 2 && row.request_volume_limit != null && row.request_volume_limit > 0 ? row.request_volume_limit + ' 万' : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="曝光量级" min-width="110" align="center">
          <template #default="{ row }">
            {{ row.rate_limit_type === 3 && row.exposure_limit != null && row.exposure_limit > 0 ? row.exposure_limit : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="请求SSP" min-width="220" align="center">
          <template #default="{ row }">
            <template v-if="!row.request_ssp || row.request_ssp.length === 0">
              <span>-</span>
            </template>
            <template v-else>
              <span class="request-ssp-cell">
                <a
                  v-if="row.request_ssp.length > 0"
                  class="request-ssp-link"
                  href="javascript:void(0)"
                  @click.prevent="openSspAdSlotPage(row.request_ssp[0])"
                >
                  <span class="request-ssp-item">
                    <span class="request-ssp-name">{{ row.request_ssp[0].ssp_name }}：</span>
                    <span
                      class="request-ssp-status-dot"
                      :style="{ backgroundColor: getRequestSspDotColor(row.request_ssp[0]) }"
                    />
                    <span>{{ formatRequestSspItem(row.request_ssp[0]) }}</span>
                  </span>
                </a>
                <template v-if="row.request_ssp.length > 1">
                  <el-popover
                    placement="bottom-start"
                    trigger="hover"
                    :width="320"
                    popper-class="request-ssp-popover"
                  >
                    <template #reference>
                      <a
                        class="request-ssp-more"
                        href="javascript:void(0)"
                        @click.prevent
                      >更多</a>
                    </template>
                    <div class="request-ssp-list">
                      <a
                        v-for="(item, idx) in row.request_ssp"
                        :key="idx"
                        class="request-ssp-list-item"
                        href="javascript:void(0)"
                        @click.prevent="openSspAdSlotPage(item)"
                      >
                        <span class="request-ssp-item">
                          <span>{{ item.ssp_name }}：</span>
                          <span
                            class="request-ssp-status-dot"
                            :style="{ backgroundColor: getRequestSspDotColor(item) }"
                          />
                          <span>{{ formatRequestSspItem(item) }}</span>
                        </span>
                      </a>
                    </div>
                  </el-popover>
                </template>
              </span>
            </template>
          </template>
        </el-table-column>
        <el-table-column prop="updated_time" label="修改时间" min-width="180" align="center" />
        <el-table-column label="状态" min-width="120" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              @change="(val: number) => handleStatusChange(row, val as number)"
            />
          </template>
        </el-table-column>
        <el-table-column label="操作" width="240" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="handleManage(row)">
              管理
            </el-button>
            <el-button link type="primary" size="small" @click="handleAdConfig(row)">
              广告配置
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

    <!-- 新建/编辑广告位抽屉 -->
    <CreateAdSlotDrawer
      v-model="createDrawerVisible"
      :type="editData ? 'edit' : 'create'"
      :edit-data="editData"
      @success="handleCreateSuccess"
    />

    <!-- 广告配置抽屉 -->
    <AdConfigDrawer
      v-model="adConfigDrawerVisible"
      :adslot-id="currentAdslotId"
      @success="handleAdConfigSuccess"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import CreateAdSlotDrawer from './components/CreateAdSlotDrawer.vue';
import AdConfigDrawer from './components/AdConfigDrawer.vue';
import {
  getDspAdslotList,
  updateDspAdslotStatus,
  type DspAdslotListItem,
  type GetDspAdslotListRequest,
  type RequestSspItem,
} from '@/api/dsp-adslot';
import { AD_SLOT_TYPES, getAdSlotTypeName } from '@/constants/adSlotTypes';
import { getOperatorPayload } from '@/utils/operatorPayload';

const route = useRoute();
const router = useRouter();

// 加载状态
const loading = ref(false);

// 搜索表单
const searchForm = reactive<{
  ad_slot_type: string;
  ad_slot_name: string;
  dsp_name: string;
  ad_id: string;
  os: string;
  status: number | undefined;
}>({
  ad_slot_type: '',
  ad_slot_name: '',
  dsp_name: '',
  ad_id: '',
  os: '',
  status: undefined,
});

// 广告位列表数据
const adslotList = ref<DspAdslotListItem[]>([]);

// 分页信息
const pagination = reactive({
  page: 1,
  page_size: 50,
  total: 0,
});

// 创建/编辑抽屉显示状态
const createDrawerVisible = ref(false);
const editData = ref<DspAdslotListItem | null>(null);

// 广告配置抽屉显示状态
const adConfigDrawerVisible = ref(false);
const currentAdslotId = ref<number | null>(null);

// 获取广告位列表
const fetchAdslotList = async () => {
  try {
    loading.value = true;

    const params: GetDspAdslotListRequest = {
      page: pagination.page,
      page_size: pagination.page_size,
    };

    if (searchForm.ad_slot_type) {
      params.ad_slot_type = searchForm.ad_slot_type;
    }
    if (searchForm.ad_slot_name) {
      params.ad_slot_name = searchForm.ad_slot_name;
    }
    if (searchForm.dsp_name) {
      params.dsp_name = searchForm.dsp_name;
    }
    if (searchForm.ad_id) {
      params.ad_id = searchForm.ad_id;
    }
    if (searchForm.os) {
      params.os = searchForm.os;
    }
    if (searchForm.status !== undefined) {
      params.status = searchForm.status;
    }

    const response = await getDspAdslotList(params);
    adslotList.value = response.list;
    pagination.total = response.total;
  } catch (error: any) {
    console.error('获取广告位列表失败:', error);
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  pagination.page = 1;
  fetchAdslotList();
};

// 重置
const handleReset = () => {
  searchForm.ad_slot_type = '';
  searchForm.ad_slot_name = '';
  searchForm.dsp_name = '';
  searchForm.ad_id = '';
  searchForm.os = '';
  searchForm.status = undefined;
  pagination.page = 1;
  fetchAdslotList();
};

// 创建广告位
const handleCreateAdslot = () => {
  editData.value = null;
  createDrawerVisible.value = true;
};

// 创建成功回调
const handleCreateSuccess = () => {
  fetchAdslotList();
};

// DSP 已下线时不允许开启广告位（接入状态 0=已下线）
const isDspOffline = (s: number) => s === 0;

// 状态变更
const handleStatusChange = async (row: DspAdslotListItem, newStatus: number) => {
  // 所以需要根据新值计算旧值
  const oldStatus = newStatus === 1 ? 0 : 1;

  if (newStatus === 1 && isDspOffline(row.dsp_access_status ?? 0)) {
    ElMessage.warning('该DSP已下线，广告位不支持开启');
    row.status = 0;
    return;
  }

  // 如果状态相同，直接返回（理论上不会发生，但保留检查）
  if (row.status === newStatus && row.status === oldStatus) {
    return;
  }
  // 获取状态名称
  const statusNameMap: Record<number, string> = {
    1: '启用',
    0: '关闭',
  };
  const oldStatusName = statusNameMap[oldStatus] || '未知';
  const newStatusName = statusNameMap[newStatus] || '未知';

  const oldStatusNameBold = `<strong>${oldStatusName}</strong>`;
  const newStatusNameBold = `<strong>${newStatusName}</strong>`;

  let confirmMessage = '';
  if (oldStatusName === '关闭' && newStatusName === '启用') {
    confirmMessage = `广告位接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，开启后，将请求DSP的对应广告展现内容以及交互内容，错误配置将影响线上广告填充，确认切换？`;
  } else if (oldStatusName === '启用' && newStatusName === '关闭') {
    confirmMessage = `广告位接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，关闭后，将不再请求DSP的对应广告展现内容以及交互内容，请关注后续余量请求，确认切换？`;
  } else {
    return;
  }

  try {
    await ElMessageBox.confirm(confirmMessage, '状态变更', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
      dangerouslyUseHTMLString: true,
    });

    await updateDspAdslotStatus(row.id, newStatus, getOperatorPayload());
    ElMessage.success('状态更新成功');
    row.status = newStatus;
  } catch (error: any) {
    if (error === 'cancel') {
      // 用户取消，恢复原状态
      row.status = row.status === 1 ? 0 : 1;
      return;
    }
    console.error('更新状态失败:', error);
    // 恢复原状态
    row.status = row.status === 1 ? 0 : 1;
  }
};

// 广告配置
const handleAdConfig = (row: DspAdslotListItem) => {
  currentAdslotId.value = row.id;
  adConfigDrawerVisible.value = true;
};

// 广告配置成功回调
const handleAdConfigSuccess = () => {
  fetchAdslotList();
};

// 管理
const handleManage = (row: DspAdslotListItem) => {
  editData.value = row;
  createDrawerVisible.value = true;
};

// 日志
const handleLog = (row: DspAdslotListItem) => {
  router.push(`/adx-management/dsp/ad-management/${row.id}/log`);
};

// 分页大小变更
const handleSizeChange = (size: number) => {
  pagination.page_size = size;
  pagination.page = 1;
  fetchAdslotList();
};

// 当前页变更
const handleCurrentChange = (page: number) => {
  pagination.page = page;
  fetchAdslotList();
};

// 请求SSP 展示格式：SSP名称：SSP广告位名称(SSP广告位id)
function formatDspNameWithCid(row: DspAdslotListItem): string {
  const cid = row.cid;
  if (cid != null && String(cid).trim() !== '') {
    return `${row.dsp_name}\n(${cid})`;
  }
  return row.dsp_name;
}

function formatRequestSspItem(item: RequestSspItem): string {
  return `${item.ssp_ad_slot_name}(${item.ssp_ad_slot_id})`;
}

function getRequestSspDotColor(item: RequestSspItem): string {
  return item.ssp_ad_id_status === 1 ? '#409eff' : '#dcdfe6';
}

// 新 tab 打开 SSP 广告位管理页，并带入广告位ID、SSP 筛选项并搜索
function openSspAdSlotPage(item: RequestSspItem) {
  const query: Record<string, string> = { imp_id: item.ssp_ad_slot_id };
  if (item.ssp_name) {
    query.ssp_name = item.ssp_name;
  }
  const r = router.resolve({
    path: '/adx-management/ssp/adslot-management',
    query,
  });
  window.open(r.href, '_blank');
}

// 初始化
onMounted(() => {
  // 从 SSP 广告位管理「请求DSP」跳转时带入的广告位ID、DSP，自动填入筛选项并搜索
  const adIdFromQuery = route.query.ad_id;
  const dspNameFromQuery = route.query.dsp_name;
  const hasQuery = (typeof adIdFromQuery === 'string' && adIdFromQuery) || (typeof dspNameFromQuery === 'string' && dspNameFromQuery);
  if (hasQuery) {
    if (typeof adIdFromQuery === 'string' && adIdFromQuery) {
      searchForm.ad_id = adIdFromQuery;
    }
    if (typeof dspNameFromQuery === 'string' && dspNameFromQuery) {
      searchForm.dsp_name = dspNameFromQuery;
    }
    handleSearch();
  } else {
    fetchAdslotList();
  }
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
    align-items: center;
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
  .adslot-table {
    .dsp-name-cell {
      white-space: pre-line;
      line-height: 1.4;
    }
    .status-text {
      margin-left: $spacing-xs;
      font-size: 14px;
    }
    .request-ssp-cell {
      display: inline-flex;
      align-items: left;
      width: 100%;
      .request-ssp-link,
      .request-ssp-more {
        color: var(--el-color-primary);
        text-decoration: none;
        font-size: 14px;
      }
      .request-ssp-link {
        width: calc(100% - 36px);
        text-align: left;
      }
      .request-ssp-more {
        margin-left: 4px;
        width: 36px;
      }
      .request-ssp-status-dot {
        display: inline-block;
        margin-top: -2px;
        margin-right: 4px;
        width: 6px;
        height: 6px;
        border-radius: 50%;
        flex-shrink: 0;
      }
    }
  }
}

.pagination-section {
  padding: $spacing-xl;
  display: flex;
  justify-content: center;
}
</style>

<!-- 请求SSP「更多」弹层为 teleported，需单独样式 -->
<style lang="scss">
.request-ssp-popover .request-ssp-list {
  max-height: 160px;
  overflow-y: auto;
  .request-ssp-status-dot {
    margin-top: -2px;
    display: inline-block;
    margin-right: 4px;
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .request-ssp-list-item {
    display: block;
    color: var(--el-color-primary);
    text-decoration: none;
    font-size: 14px;
    padding: 6px 0;
    line-height: 1.4;
    &:hover {
      color: var(--el-color-primary-light-3);
    }
  }
}
</style>
