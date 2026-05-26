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
        <el-form-item label="SSP：" class="filter-form-item">
          <el-input
            v-model="searchForm.ssp_name"
            placeholder="请输入SSP名称"
            class="filter-input"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="广告位ID：" class="filter-form-item">
          <el-input
            v-model="searchForm.imp_id"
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
            placeholder="请选择OS"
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
      <el-button type="primary" @click="handleCreateAdSlot">
        新建广告位
      </el-button>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <el-table
        v-loading="loading"
        :data="adSlotList"
        class="adslot-table"
        style="width: 100%"
        border
      >
        <el-table-column label="广告位" min-width="100" align="center">
          <template #default="{ row }">
            {{ getAdSlotTypeName(row.ad_slot_type) }}
          </template>
        </el-table-column>
        <el-table-column label="SSP" min-width="120" align="center">
          <template #default="{ row }">
            <span class="ssp-name-cell">{{ formatSspNameWithMid(row) }}</span>
          </template>
        </el-table-column>
        <el-table-column prop="imp_id" label="广告位ID" min-width="150" align="center" />
        <el-table-column prop="ad_slot_name" label="广告位名称" min-width="150" align="center" />
        <el-table-column prop="os" label="OS" min-width="100" align="center" />
        <el-table-column label="接收请求QPS" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.qps_limit != null && row.qps_limit > 0 && row.status === 1 ? row.qps_limit : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="接收请求量级" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.request_volume_limit != null && row.request_volume_limit > 0 && row.status === 1 ? row.request_volume_limit + ' 万' : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="接收曝光量级" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.exposure_limit != null && row.exposure_limit > 0 && row.status === 1  ? row.exposure_limit : '-' }}
          </template>
        </el-table-column>
        <el-table-column label="请求DSP" min-width="220" align="center">
          <template #default="{ row }">
            <template v-if="!row.request_dsp || row.request_dsp.length === 0">
              <span>-</span>
            </template>
            <template v-else>
              <span class="request-dsp-cell">
                <a
                  v-if="row.request_dsp.length > 0"
                  class="request-dsp-link"
                  href="javascript:void(0)"
                  @click.prevent="openDspAdSlotPage(row.request_dsp[0])"
                >
                  <span class="request-dsp-item">
                    <span class="request-dsp-name">{{ row.request_dsp[0].dsp_name }}：</span>
                    <span
                      class="request-dsp-status-dot"
                      :style="{ backgroundColor: getRequestDspDotColor(row.request_dsp[0]) }"
                    />
                    <span>{{ formatRequestDspItem(row.request_dsp[0]) }}</span>
                  </span>
                </a>
                <template v-if="row.request_dsp.length > 1">
                  <el-popover
                    placement="bottom-start"
                    trigger="hover"
                    :width="320"
                    popper-class="request-dsp-popover"
                  >
                    <template #reference>
                      <a
                        class="request-dsp-more"
                        href="javascript:void(0)"
                        @click.prevent
                      >更多</a>
                    </template>
                    <div class="request-dsp-list">
                      <a
                        v-for="(item, idx) in row.request_dsp"
                        :key="idx"
                        class="request-dsp-list-item"
                        href="javascript:void(0)"
                        @click.prevent="openDspAdSlotPage(item)"
                      >
                        <span class="request-dsp-item">
                          <span>{{ item.dsp_name }}：</span>
                          <span
                            class="request-dsp-status-dot"
                            :style="{ backgroundColor: getRequestDspDotColor(item) }"
                          />
                          <span>{{ formatRequestDspItem(item) }}</span>
                        </span>
                      </a>
                    </div>
                  </el-popover>
                </template>
              </span>
            </template>
          </template>
        </el-table-column>
        <el-table-column label="创建来源" min-width="100" align="center">
          <template #default="{ row }">
            {{ row.create_source || '运营' }}
          </template>
        </el-table-column>
        <el-table-column label="属性" min-width="80" align="center">
          <template #default="{ row }">
            {{ formatSlotAttr(row) }}
          </template>
        </el-table-column>
        <el-table-column label="当前扣费比例" min-width="130" align="center">
          <template #default="{ row }">
            <template v-if="getCurrentDeductionDisplay(row, getSspCurrentDeductionRatio(row)).isTiered">
              <el-tooltip placement="top" effect="light">
                <template #content>
                  <div
                    v-for="(line, index) in getCurrentDeductionDisplay(row, getSspCurrentDeductionRatio(row)).tieredRanges.map(formatTieredRangeLine)"
                    :key="index"
                    class="tiered-tooltip-line"
                  >
                    {{ line }}
                  </div>
                </template>
                <span class="tiered-deduction-text">阶梯扣费</span>
              </el-tooltip>
            </template>
            <span v-else>
              {{ getCurrentDeductionDisplay(row, getSspCurrentDeductionRatio(row)).text }}
            </span>
          </template>
        </el-table-column>
        <el-table-column prop="updated_time" label="修改时间" min-width="180" align="center" />
        <el-table-column label="状态" min-width="120" align="center">
          <template #default="{ row }">
            <el-switch
              v-model="row.status"
              :active-value="1"
              :inactive-value="0"
              :loading="statusLoadingMap.get(row.id) || false"
              @change="(val: number) => handleStatusChange(row, val)"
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

    <!-- 新建广告位抽屉 -->
    <CreateAdSlotDrawer
      v-model="createDrawerVisible"
      type="create"
      :ssp-list="sspList"
      @success="handleCreateSuccess"
    />

    <!-- 管理抽屉 -->
    <CreateAdSlotDrawer
      v-model="manageDrawerVisible"
      type="manage"
      :ad-slot-data="currentAdSlot"
      :ssp-list="sspList"
      @success="handleManageSuccess"
    />

    <!-- 广告配置抽屉 -->
    <AdConfigDrawer
      v-model="adConfigDrawerVisible"
      :ad-slot-data="currentAdSlot"
      :dsp-list="dspList"
      :dsp-adslot-list="dspAdslotList"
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
  getAdSlotList,
  updateAdSlotStatus,
  getDspList,
  type AdSlotListItem,
  type GetAdSlotListRequest,
  type DspListItem,
  type RequestDspItem,
} from '@/api/adslot';
import { 
  getDspAdslotList,
  type DspAdslotListItem,
} from '@/api/dsp-adslot';
import { getSspList, type SspListItem } from '@/api/ssp';
import { AD_SLOT_TYPES, getAdSlotTypeName } from '@/constants/adSlotTypes';
import {
  getCurrentDeductionDisplay,
  formatTieredRangeLine,
} from './useCurrentDeductionRatio';

const route = useRoute();
const router = useRouter();

// 加载状态
const loading = ref(false);

// 状态变更 loading 映射（用于跟踪每行的 loading 状态）
const statusLoadingMap = ref(new Map<number, boolean>());

// 搜索表单
const searchForm = reactive<GetAdSlotListRequest>({
  ad_slot_type: undefined,
  ad_slot_name: undefined,
  ssp_name: undefined,
  imp_id: undefined,
  os: undefined,
  status: undefined,
});

// 广告位列表数据
const adSlotList = ref<AdSlotListItem[]>([]);

// 分页信息
const pagination = reactive({
  page: 1,
  page_size: 50,
  total: 0,
});

// 抽屉显示状态
const createDrawerVisible = ref(false);
const manageDrawerVisible = ref(false);
const adConfigDrawerVisible = ref(false);

// 当前操作的广告位数据
const currentAdSlot = ref<AdSlotListItem | null>(null);

// DSP列表和DSP广告位列表（传递给子组件）
const dspList = ref<DspListItem[]>([]);
const dspAdslotList = ref<DspAdslotListItem[]>([]);

// SSP列表（传递给子组件）
const sspList = ref<SspListItem[]>([]);

// SSP 显示用：ssp_id/ssp_name -> mid
const sspIdMidMap = ref<Map<number, number>>(new Map());
const sspNameMidMap = ref<Map<string, number>>(new Map());
// SSP 当前生效扣费比例：ssp_id -> current_deduction_ratio
const sspIdCurrentDeductionMap = ref<Map<number, number>>(new Map());

// 获取广告位列表
const fetchAdSlotList = async () => {
  try {
    loading.value = true;

    const params: GetAdSlotListRequest = {
      page: pagination.page,
      page_size: pagination.page_size,
    };

    if (searchForm.ad_slot_type) {
      params.ad_slot_type = searchForm.ad_slot_type;
    }
    if (searchForm.ad_slot_name) {
      params.ad_slot_name = searchForm.ad_slot_name;
    }
    if (searchForm.ssp_name) {
      params.ssp_name = searchForm.ssp_name;
    }
    if (searchForm.imp_id) {
      params.imp_id = searchForm.imp_id;
    }
    if (searchForm.os) {
      params.os = searchForm.os;
    }
    if (searchForm.status !== undefined) {
      params.status = searchForm.status;
    }

    const response = await getAdSlotList(params);
    adSlotList.value = response.list;
    pagination.total = response.total;
  } catch (error: any) {
    console.error('获取广告位列表失败:', error);
    ElMessage.error(error?.message || '获取广告位列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索（同步刷新列表与抽屉依赖的 DSP / SSP 下拉数据）
const handleSearch = () => {
  pagination.page = 1;
  void Promise.all([fetchAdSlotList(), loadDspData(), loadSspList()]);
};

// 重置筛选条件
const handleReset = () => {
  Object.assign(searchForm, {
    ad_slot_type: undefined,
    ad_slot_name: undefined,
    ssp_name: undefined,
    imp_id: undefined,
    os: undefined,
    status: undefined,
  });
  pagination.page = 1;
  void Promise.all([fetchAdSlotList(), loadDspData(), loadSspList()]);
};

// 创建广告位
const handleCreateAdSlot = () => {
  currentAdSlot.value = null;
  createDrawerVisible.value = true;
};

// 创建成功回调
const handleCreateSuccess = () => {
  fetchAdSlotList();
};

// 管理广告位
const handleManage = (row: AdSlotListItem) => {
  currentAdSlot.value = row;
  manageDrawerVisible.value = true;
};

// 管理成功回调
const handleManageSuccess = () => {
  fetchAdSlotList();
};

// 广告配置
const handleAdConfig = (row: AdSlotListItem) => {
  currentAdSlot.value = row;
  adConfigDrawerVisible.value = true;
};

// 查看广告位日志
const handleLog = (row: AdSlotListItem) => {
  router.push(`/adx-management/ssp/adslot-management/${row.id}/log`);
};

function getSspCurrentDeductionRatio(row: AdSlotListItem): number | undefined {
  if (row.ssp_id == null) {
    return undefined;
  }
  return sspIdCurrentDeductionMap.value.get(row.ssp_id);
}

// 广告配置成功回调
const handleAdConfigSuccess = () => {
  fetchAdSlotList();
};

// 状态变更
const handleStatusChange = async (row: AdSlotListItem, newStatus: number) => {
  // SSP 已下线时不允许开启广告位
  if (newStatus === 1 && row.ssp_access_status === 0) {
    ElMessage.warning('该SSP已下线，广告位不支持开启');
    row.status = 0;
    return;
  }
  // 如果尝试启用但配置未完成，阻止操作并提示
  if (newStatus === 1 && row.ad_config_status !== 1) {
    ElMessage.warning('请先完成广告配置，才能启用广告位');
    // 恢复旧状态
    row.status = 0;
    return;
  }

  // 由于 v-model 双向绑定，switch 改变时 row.status 已经更新为新值
  // 所以需要根据新值计算旧值
  const oldStatus = newStatus === 1 ? 0 : 1;
  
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

  // 构建确认消息
  let confirmMessage = '';
  if (oldStatus === 0 && newStatus === 1) {
    // 关闭 -> 启用
    confirmMessage = `广告位接入状态将变更为 ${newStatusNameBold}，开启后，SSP将请求对应广告展现内容以及交互内容，错误配置将影响线上广告请求，确认切换？`;
  } else if (oldStatus === 1 && newStatus === 0) {
    // 启用 -> 关闭
    confirmMessage = `广告位接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，关闭后，SSP将无法请求对应广告展现内容以及交互内容，请关注后续余量请求，确认切换？`;
  } else {
    confirmMessage = `广告位接入状态从 ${oldStatusNameBold} 变更为 ${newStatusNameBold}，确认切换？`;
  }

  try {
    // 显示确认对话框
    await ElMessageBox.confirm(confirmMessage, '状态变更', {
      confirmButtonText: '确认',
      cancelButtonText: '取消',
      type: 'warning',
      dangerouslyUseHTMLString: true,
    });

    // 设置 loading 状态
    statusLoadingMap.value.set(row.id, true);

    try {
      // 用户点击确认后执行更新
      await updateAdSlotStatus(row.id, newStatus);

      ElMessage.success('状态更新成功');
      // 刷新列表（row.status 已经通过 v-model 更新）
      fetchAdSlotList();
    } catch (error: any) {
      // 更新失败，恢复旧状态
      row.status = oldStatus;
      console.error('更新状态失败:', error);
      ElMessage.error(error?.message || '更新状态失败');
    } finally {
      // 清除 loading 状态
      statusLoadingMap.value.set(row.id, false);
    }
  } catch (error: any) {
    // 用户点击取消或关闭对话框时，error 会是 'cancel'
    if (error === 'cancel') {
      // 用户取消，恢复 switch 状态
      row.status = oldStatus;
      return;
    }
    // 恢复旧状态
    row.status = oldStatus;
    console.error('更新状态失败:', error);
    ElMessage.error(error?.message || '更新状态失败');
  }
};

// 分页大小变更
const handleSizeChange = (size: number) => {
  pagination.page_size = size;
  pagination.page = 1;
  fetchAdSlotList();
};

// 当前页变更
const handleCurrentChange = (page: number) => {
  pagination.page = page;
  fetchAdSlotList();
};

// 加载DSP列表和DSP广告位列表
const loadDspData = async () => {
  try {
    // 并行获取DSP列表和DSP广告位列表（各1000条）
    const [dspResponse, dspAdslotResponse] = await Promise.all([
      getDspList({ page: 1, page_size: 1000, include_rate_limits: false }),
      getDspAdslotList({ page: 1, page_size: 1000, include_rate_limits: false }),
    ]);
    
    dspList.value = dspResponse.list || [];
    dspAdslotList.value = dspAdslotResponse.list || [];
  } catch (error: any) {
    console.error('加载DSP数据失败:', error);
    ElMessage.error(error?.message || '加载DSP数据失败');
  }
};

// 加载SSP列表
const loadSspList = async () => {
  try {
    const response = await getSspList({ page: 1, page_size: 1000, include_rate_limits: false });
    sspList.value = response.list || [];

    // 预构建映射表，避免在表格每一行里反复 find
    const idToMid = new Map<number, number>();
    const nameToMid = new Map<string, number>();
    const idToCurrentDeduction = new Map<number, number>();
    (sspList.value || []).forEach((item) => {
      if (item.current_deduction_ratio != null) {
        idToCurrentDeduction.set(item.id, item.current_deduction_ratio);
      }
      if (item.mid != null) {
        idToMid.set(item.id, item.mid);
        nameToMid.set(item.ssp_name, item.mid);
      }
    });
    sspIdMidMap.value = idToMid;
    sspNameMidMap.value = nameToMid;
    sspIdCurrentDeductionMap.value = idToCurrentDeduction;
  } catch (error: any) {
    console.error('加载SSP列表失败:', error);
    ElMessage.error(error?.message || '加载SSP列表失败');
    sspIdMidMap.value = new Map();
    sspNameMidMap.value = new Map();
    sspIdCurrentDeductionMap.value = new Map();
  }
};

function formatSspNameWithMid(row: AdSlotListItem): string {
  const byId = row.ssp_id != null ? sspIdMidMap.value.get(row.ssp_id) : undefined;
  const byName = row.ssp_name ? sspNameMidMap.value.get(row.ssp_name) : undefined;
  const mid = byId ?? byName;
  if (mid != null) {
    return `${row.ssp_name}\n(${mid})`;
  }
  return row.ssp_name;
}

// 请求DSP 展示格式：DSP名称：DSP广告位名称(DSP广告位id)
function formatRequestDspItem(item: RequestDspItem): string {
  return `${item.dsp_ad_slot_name}(${item.dsp_ad_slot_id})`;
}

function getRequestDspDotColor(item: RequestDspItem): string {
  return item.dsp_ad_id_status === 1 ? '#409eff' : '#dcdfe6';
}

function formatSlotAttr(row: AdSlotListItem): string {
  if(row.slot_attr === 1) {
    return '正式';
  } else if(row.slot_attr === 2) {
    return '测试';
  } else {
    return '-';
  }
}

// 新 tab 打开 DSP 广告位管理页，并带入广告位ID、DSP 筛选项并搜索
function openDspAdSlotPage(item: RequestDspItem) {
  const query: Record<string, string> = { ad_id: item.dsp_ad_slot_id };
  if (item.dsp_name) {
    query.dsp_name = item.dsp_name;
  }
  const r = router.resolve({
    path: '/adx-management/dsp/ad-management',
    query,
  });
  window.open(r.href, '_blank');
}

// 初始化
onMounted(() => {
  // 从 DSP 广告位管理「请求SSP」跳转时带入的广告位ID、SSP，自动填入筛选项并搜索
  const impIdFromQuery = route.query.imp_id;
  const sspNameFromQuery = route.query.ssp_name;
  const hasQuery = (typeof impIdFromQuery === 'string' && impIdFromQuery) || (typeof sspNameFromQuery === 'string' && sspNameFromQuery);
  if (hasQuery) {
    if (typeof impIdFromQuery === 'string' && impIdFromQuery) {
      searchForm.imp_id = impIdFromQuery;
    }
    if (typeof sspNameFromQuery === 'string' && sspNameFromQuery) {
      searchForm.ssp_name = sspNameFromQuery;
    }
    handleSearch();
  } else {
    pagination.page = 1;
    void Promise.all([fetchAdSlotList(), loadDspData(), loadSspList()]);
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
  .adslot-table .ssp-name-cell {
    white-space: pre-line;
    line-height: 1.4;
  }
  .request-dsp-cell{
    display: inline-flex;
    align-items: left;
  }
  .adslot-table .request-dsp-cell {
    width: 100%;
    .request-dsp-link {
      width: calc(100% - 36px);
      text-align: left;
    }
    .request-dsp-status-dot {
      margin-top: -2px;
      display: inline-block;
      margin-right: 4px;
      width: 6px;
      height: 6px;
      border-radius: 50%;
    }
    .request-dsp-link,
    .request-dsp-more {
      color: var(--el-color-primary);
      text-decoration: none;
      font-size: 14px;
    }
    .request-dsp-more {
      width: 36px;
    }
  }
}

.pagination-section {
  display: flex;
  justify-content: center;
  padding: 0 $spacing-xl $spacing-xl $spacing-xl;
}
</style>

<!-- 请求DSP「更多」弹层为 teleported，需单独样式 -->
<style lang="scss">
.request-dsp-popover .request-dsp-list {
  max-height: 160px;
  overflow-y: auto;
  .request-dsp-item {
    display: inline-flex;
    align-items: center;
    gap: 6px;
  }
  .request-dsp-status-dot {
    width: 6px;
    height: 6px;
    border-radius: 50%;
    flex-shrink: 0;
  }
  .request-dsp-list-item {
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
.tiered-deduction-text {
  color: var(--el-color-primary);
  cursor: pointer;
}
.tiered-tooltip-line {
  line-height: 1.6;
  white-space: nowrap;
}
</style>

