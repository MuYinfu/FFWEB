<template>
  <div class="ad-list">
    <!-- 筛选区 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-select
          v-model="searchForm.status"
          placeholder="状态：请选择广告状态"
          class="filter-select"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option label="在线" :value="AdStatus.ONLINE" />
          <el-option label="下线" :value="AdStatus.OFFLINE" />
        </el-select>
        <el-input
          v-model="searchForm.brandName"
          placeholder="名称：请输入品牌名称"
          class="filter-input"
          clearable
        />
        <el-select
          v-model="searchForm.adType"
          placeholder="类型：请选择广告类型"
          class="filter-select"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option
            v-for="(label, value) in AdTypeMap"
            :key="value"
            :label="label"
            :value="value"
          />
        </el-select>
        <el-select
          v-model="searchForm.activity"
          placeholder="活动：请选择活动性质"
          class="filter-select"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option
            v-for="(label, value) in ActivityTypeMap"
            :key="value"
            :label="label"
            :value="value"
          />
        </el-select>
        <el-select
          v-model="searchForm.deviceType"
          placeholder="设备：请选择设备类型"
          class="filter-select"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option
            v-for="(label, value) in DeviceTypeMap"
            :key="value"
            :label="label"
            :value="value"
          />
        </el-select>
        <el-select
          v-model="searchForm.position"
          placeholder="位置：请选择资源位置"
          class="filter-select"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option
            v-for="(label, value) in AdPositionMap"
            :key="value"
            :label="label"
            :value="value"
          />
        </el-select>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <el-button type="primary" @click="handleCreateAd">新建广告</el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table
          :data="adList"
          class="ad-table"
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column label="广告状态" min-width="100">
            <template #default="{ row }">
              <el-tag
                :type="row.status === AdStatus.ONLINE ? 'success' : 'danger'"
              >
                {{ AdStatusMap[row.status as AdStatus] }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="brandName" label="品牌名称" min-width="150" />
          <el-table-column label="广告类型" min-width="120">
            <template #default="{ row }">
              {{ AdTypeMap[row.adType as AdType] }}
            </template>
          </el-table-column>
          <el-table-column label="活动" min-width="80">
            <template #default="{ row }">
              {{ ActivityTypeMap[row.activity as ActivityType] }}
            </template>
          </el-table-column>
          <el-table-column label="设备类型" min-width="100">
            <template #default="{ row }">
              {{ DeviceTypeMap[row.deviceType as DeviceType] }}
            </template>
          </el-table-column>
          <el-table-column label="上线时间" min-width="200">
            <template #default="{ row }">
              {{ formatTimeRange(row.startTime, row.endTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <div class="ad-actions">
                <el-button
                  link
                  size="small"
                  type="primary"
                  @click="handleView(row)"
                >
                  查看
                </el-button>
                <el-button
                  v-if="row.status === AdStatus.ONLINE"
                  link
                  size="small"
                  type="danger"
                  @click="handleOffline(row)"
                >
                  下线
                </el-button>
                <el-button
                  v-else
                  link
                  size="small"
                  type="success"
                  @click="handleOnline(row)"
                >
                  上线
                </el-button>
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

    <!-- 查看广告详情抽屉 -->
    <AdDetailDrawer
      v-model="detailDrawerVisible"
      :ad-id="selectedAdId"
      @update:visible="detailDrawerVisible = $event"
    />

    <!-- 广告下线确认弹窗 -->
    <el-dialog
      v-model="offlineDialogVisible"
      title="广告下线"
      width="500px"
      :show-close="false"
    >
      <div class="offline-dialog-content">
        <el-icon class="warning-icon" size="24">
          <WarningFilled />
        </el-icon>
        <div class="dialog-text">
          确定下线该广告吗？下线后，该广告将立刻停止投放。即使恢复上线，也会因资源问题影响广告曝光。
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="offlineDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmOffline">确认</el-button>
        </div>
      </template>
    </el-dialog>

    <!-- 品牌异常提示弹窗 -->
    <el-dialog
      v-model="brandErrorDialogVisible"
      title="提示"
      width="400px"
      :show-close="false"
    >
      <div class="error-dialog-content">
        <div class="dialog-text">该广告所属品牌为停用状态，请先上线品牌。</div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="brandErrorDialogVisible = false"
            >关闭</el-button
          >
        </div>
      </template>
    </el-dialog>

    <!-- 投放时间异常提示弹窗 -->
    <el-dialog
      v-model="timeErrorDialogVisible"
      title="提示"
      width="400px"
      :show-close="false"
    >
      <div class="error-dialog-content">
        <div class="dialog-text">
          当前不属于该广告的投放时间范围内，请确认。
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="timeErrorDialogVisible = false"
            >关闭</el-button
          >
        </div>
      </template>
    </el-dialog>

    <!-- 优先级重叠提示弹窗 -->
    <el-dialog
      v-model="priorityErrorDialogVisible"
      title="提示"
      width="400px"
      :show-close="false"
    >
      <div class="error-dialog-content">
        <div class="dialog-text">
          该广告当前投放优先级已被其他广告占用，请调整后再开启。
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button type="primary" @click="priorityErrorDialogVisible = false"
            >关闭</el-button
          >
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { WarningFilled } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import {
  type AdInfo,
  type AdListParams,
  AdStatus,
  AdType,
  ActivityType,
  DeviceType,
  AdPosition,
  AdStatusMap,
  AdTypeMap,
  ActivityTypeMap,
  DeviceTypeMap,
  AdPositionMap,
} from '@/types/advertisement';
import AdDetailDrawer from './components/AdDetailDrawer.vue';

const router = useRouter();

// 响应式数据
const loading = ref(false);
const adList = ref<AdInfo[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);

// 搜索表单
const searchForm = reactive<AdListParams>({
  status: undefined,
  brandName: '',
  adType: undefined,
  activity: undefined,
  deviceType: undefined,
  position: undefined,
});

// 抽屉和弹窗状态
const detailDrawerVisible = ref(false);
const offlineDialogVisible = ref(false);
const brandErrorDialogVisible = ref(false);
const timeErrorDialogVisible = ref(false);
const priorityErrorDialogVisible = ref(false);
const selectedAdId = ref('');
const selectedAd = ref<AdInfo | null>(null);

// 格式化时间范围
const formatTimeRange = (startTime: string, endTime: string) => {
  const formatDateTime = (dateTime: string) => {
    return new Date(dateTime).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
    });
  };
  return `${formatDateTime(startTime)} 至 ${formatDateTime(endTime)}`;
};

// 模拟广告数据
const mockAdData: AdInfo[] = [
  {
    id: '1',
    brandId: '1',
    brandName: '退役扫地机',
    title: '退役扫地机0701',
    content: '退役扫地机最新上市，快来抢购',
    adType: AdType.VIDEO,
    status: AdStatus.ONLINE,
    activity: ActivityType.YES,
    deviceType: DeviceType.IOS,
    position: AdPosition.SPLASH,
    exposureControl: { type: 'daily', limit: 5 },
    competitorControl: { enabled: true, limit: 10 },
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    regionTarget: { type: 'region', provinces: ['北京'], cities: ['北京市'] },
    priority: 10,
    jumpUrl: 'https://www.baidu.com/',
    material: 'https://via.placeholder.com/300x200/0066CC/FFFFFF?text=Video',
    createTime: '2025-05-01 10:00:00',
    updateTime: '2025-05-01 10:00:00',
  },
  {
    id: '2',
    brandId: '2',
    brandName: '退役洗地机',
    title: '退役洗地机广告',
    content: '退役洗地机优质产品',
    adType: AdType.IMAGE,
    status: AdStatus.OFFLINE,
    activity: ActivityType.YES,
    deviceType: DeviceType.ANDROID,
    position: AdPosition.BANNER,
    exposureControl: { type: 'weekly', limit: 3 },
    competitorControl: { enabled: false, limit: 0 },
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    regionTarget: { type: 'region', provinces: ['上海'], cities: ['上海市'] },
    priority: 8,
    jumpUrl: 'https://www.example.com/',
    material: 'https://via.placeholder.com/300x200/FF6600/FFFFFF?text=Image',
    createTime: '2025-05-02 14:30:00',
    updateTime: '2025-05-02 14:30:00',
  },
  {
    id: '3',
    brandId: '3',
    brandName: '退役割草机',
    title: '退役割草机推广',
    content: '退役割草机高效便捷',
    adType: AdType.IMAGE,
    status: AdStatus.ONLINE,
    activity: ActivityType.YES,
    deviceType: DeviceType.IOS,
    position: AdPosition.NATIVE,
    exposureControl: { type: 'monthly', limit: 15 },
    competitorControl: { enabled: true, limit: 5 },
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    regionTarget: { type: 'region', provinces: ['广东'], cities: ['深圳市'] },
    priority: 6,
    jumpUrl: 'https://www.test.com/',
    material: 'https://via.placeholder.com/300x200/00CC66/FFFFFF?text=Native',
    createTime: '2025-05-03 09:15:00',
    updateTime: '2025-05-03 09:15:00',
  },
  {
    id: '4',
    brandId: '4',
    brandName: '今日头条',
    title: '今日头条资讯',
    content: '今日头条最新资讯推送',
    adType: AdType.VIDEO,
    status: AdStatus.ONLINE,
    activity: ActivityType.YES,
    deviceType: DeviceType.ANDROID,
    position: AdPosition.INTERSTITIAL,
    exposureControl: { type: 'daily', limit: 8 },
    competitorControl: { enabled: false, limit: 0 },
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    regionTarget: { type: 'region', provinces: ['江苏'], cities: ['南京市'] },
    priority: 9,
    jumpUrl: 'https://www.toutiao.com/',
    material: 'https://via.placeholder.com/300x200/FF0066/FFFFFF?text=Toutiao',
    createTime: '2025-05-04 16:45:00',
    updateTime: '2025-05-04 16:45:00',
  },
  {
    id: '5',
    brandId: '5',
    brandName: '番茄小说',
    title: '番茄小说阅读',
    content: '番茄小说精彩内容',
    adType: AdType.VIDEO,
    status: AdStatus.OFFLINE,
    activity: ActivityType.YES,
    deviceType: DeviceType.IOS,
    position: AdPosition.SPLASH,
    exposureControl: { type: 'weekly', limit: 12 },
    competitorControl: { enabled: true, limit: 8 },
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    regionTarget: { type: 'region', provinces: ['浙江'], cities: ['杭州市'] },
    priority: 7,
    jumpUrl: 'https://www.novel.com/',
    material: 'https://via.placeholder.com/300x200/9900CC/FFFFFF?text=Novel',
    createTime: '2025-05-05 11:20:00',
    updateTime: '2025-05-05 11:20:00',
  },
  {
    id: '6',
    brandId: '6',
    brandName: '我是新品牌',
    title: '我是新品牌宣传',
    content: '我是新品牌全新体验',
    adType: AdType.VIDEO,
    status: AdStatus.ONLINE,
    activity: ActivityType.YES,
    deviceType: DeviceType.ANDROID,
    position: AdPosition.BANNER,
    exposureControl: { type: 'monthly', limit: 20 },
    competitorControl: { enabled: false, limit: 0 },
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    regionTarget: { type: 'region', provinces: ['四川'], cities: ['成都市'] },
    priority: 5,
    jumpUrl: 'https://www.newbrand.com/',
    material: 'https://via.placeholder.com/300x200/00CCFF/FFFFFF?text=NewBrand',
    createTime: '2025-05-06 13:10:00',
    updateTime: '2025-05-06 13:10:00',
  },
];

// 获取广告列表
const fetchAdList = async () => {
  try {
    loading.value = true;

    // 模拟API延迟
    await new Promise((resolve) => setTimeout(resolve, 500));

    // 模拟筛选逻辑
    let filteredData = [...mockAdData];

    if (searchForm.status) {
      filteredData = filteredData.filter(
        (ad) => ad.status === searchForm.status
      );
    }

    if (searchForm.brandName) {
      filteredData = filteredData.filter((ad) =>
        ad.brandName.toLowerCase().includes(searchForm.brandName!.toLowerCase())
      );
    }

    if (searchForm.adType) {
      filteredData = filteredData.filter(
        (ad) => ad.adType === searchForm.adType
      );
    }

    if (searchForm.activity) {
      filteredData = filteredData.filter(
        (ad) => ad.activity === searchForm.activity
      );
    }

    if (searchForm.deviceType) {
      filteredData = filteredData.filter(
        (ad) => ad.deviceType === searchForm.deviceType
      );
    }

    if (searchForm.position) {
      filteredData = filteredData.filter(
        (ad) => ad.position === searchForm.position
      );
    }

    // 模拟分页
    const startIndex = (currentPage.value - 1) * pageSize.value;
    const endIndex = startIndex + pageSize.value;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    adList.value = paginatedData;
    total.value = filteredData.length;
  } catch (error) {
    console.error('获取广告列表失败:', error);
    ElMessage.error('获取广告列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  fetchAdList();
};

// 重置
const handleReset = () => {
  Object.assign(searchForm, {
    status: undefined,
    brandName: '',
    adType: undefined,
    activity: undefined,
    deviceType: undefined,
    position: undefined,
  });
  currentPage.value = 1;
  fetchAdList();
};

// 新建广告
const handleCreateAd = () => {
  router.push('/brand-advertising/ad-config');
};

// 查看广告详情
const handleView = (ad: AdInfo) => {
  selectedAdId.value = ad.id;
  detailDrawerVisible.value = true;
};

// 下线广告
const handleOffline = (ad: AdInfo) => {
  selectedAd.value = ad;
  offlineDialogVisible.value = true;
};

// 确认下线
const confirmOffline = async () => {
  if (!selectedAd.value) return;

  try {
    // 模拟API调用
    await new Promise((resolve) => setTimeout(resolve, 300));

    // 更新本地数据
    const index = adList.value.findIndex(
      (ad) => ad.id === selectedAd.value!.id
    );
    if (index !== -1) {
      adList.value[index].status = AdStatus.OFFLINE;
    }

    ElMessage.success('广告下线成功');
    offlineDialogVisible.value = false;
    selectedAd.value = null;
  } catch (error) {
    console.error('下线广告失败:', error);
    ElMessage.error('下线广告失败');
  }
};

// 上线广告
const handleOnline = async (ad: AdInfo) => {
  try {
    // 模拟验证逻辑
    const validationResult = await validateAdOnline(ad);

    if (validationResult.success) {
      // 更新本地数据
      const index = adList.value.findIndex((item) => item.id === ad.id);
      if (index !== -1) {
        adList.value[index].status = AdStatus.ONLINE;
      }
      ElMessage.success('广告上线成功');
    } else {
      // 显示相应的错误弹窗
      switch (validationResult.errorType) {
        case 'brand':
          brandErrorDialogVisible.value = true;
          break;
        case 'time':
          timeErrorDialogVisible.value = true;
          break;
        case 'priority':
          priorityErrorDialogVisible.value = true;
          break;
      }
    }
  } catch (error) {
    console.error('上线广告失败:', error);
    ElMessage.error('上线广告失败');
  }
};

// 模拟广告上线验证
const validateAdOnline = async (_ad: AdInfo) => {
  await new Promise((resolve) => setTimeout(resolve, 300));

  // 模拟各种验证情况
  const random = Math.random();

  if (random < 0.2) {
    return { success: false, errorType: 'brand' };
  } else if (random < 0.4) {
    return { success: false, errorType: 'time' };
  } else if (random < 0.6) {
    return { success: false, errorType: 'priority' };
  } else {
    return { success: true };
  }
};

// 分页处理
const handleSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
  fetchAdList();
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
  fetchAdList();
};

// 初始化
onMounted(() => {
  fetchAdList();
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

// 页面特定混合器
//@mixin area-padding($padding: 16px 24px) {
//  padding: $padding;
//}
//
//@mixin border-bottom {
//  border-bottom: 1px solid $border-color-app;
//}

.ad-list {
  background: $bg-white;
  border-radius: $border-radius-xs;
  overflow: hidden;
  display: flex;
  flex-direction: column;
  height: 100%;
}

// 筛选区样式
.filter-area {
  @include area-padding;
  @include border-bottom;
  background: $bg-white;

  .filter-controls {
    display: flex;
    gap: 16px;
    flex-wrap: wrap;
    align-items: center;

    .filter-select {
      width: 200px;
    }

    .filter-input {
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
    display: flex;
    gap: 16px;
    align-items: center;
  }
}

// 内容区样式
.content-area {
  background: $bg-white;
  padding: 24px;
}

.table-section {
  min-height: 400px;
  padding: 0;

  .ad-table {
    font-size: $font-size-small;

    .ad-actions {
      display: flex;
      gap: 8px;
      flex-wrap: wrap;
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

// 弹窗样式
.offline-dialog-content,
.error-dialog-content {
  display: flex;
  align-items: flex-start;
  gap: 12px;

  .warning-icon {
    color: $color-warning;
    margin-top: 2px;
  }

  .dialog-text {
    flex: 1;
    line-height: 1.6;
    color: $text-dark;
  }
}

.dialog-footer {
  display: flex;
  justify-content: center;
  gap: 16px;
}

// 响应式设计
@media (max-width: 768px) {
  .filter-controls {
    .filter-select,
    .filter-input {
      width: 150px;
    }
  }

  .ad-table {
    font-size: 12px;
  }

  .ad-actions {
    flex-wrap: wrap;
    gap: 4px;

    .el-button {
      font-size: 11px;
      padding: 2px 6px;
    }
  }

  .pagination-section {
    @include area-padding;
    display: flex;
    justify-content: center;
    border-top: 1px solid $border-color-app;
    background: $bg-white;
  }
}
</style>
