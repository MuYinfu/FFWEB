<template>
  <div class="config-management">
    <!-- 筛选区 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-select
          v-model="searchForm.type"
          placeholder="类型：请选择类型"
          clearable
          class="filter-select"
        >
          <el-option label="弹窗-品专" value="popup-brand" />
          <el-option label="弹窗-独占" value="popup-exclusive" />
        </el-select>
        <el-input
          v-model="searchForm.title"
          placeholder="标题：请输入广告标题"
          clearable
          class="filter-input"
        />
        <el-select
          v-model="searchForm.channel"
          placeholder="频道：请选择频道"
          clearable
          class="filter-select"
        >
          <el-option
            v-for="channel in channelOptions"
            :key="channel.value"
            :label="channel.label"
            :value="channel.value"
          />
        </el-select>
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <el-button type="primary" @click="handleCreateAd"> 新建广告 </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table
          :data="configList"
          v-loading="loading"
          class="config-table"
          style="width: 100%"
        >
          <el-table-column prop="type" label="广告类型" min-width="120">
            <template #default="{ row }">
              <span>{{ getTypeLabel(row.type) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="title" label="广告标题" min-width="150" />
          <el-table-column prop="channel" label="上线频道" min-width="120">
            <template #default="{ row }">
              <span>{{ getChannelLabel(row.channel) }}</span>
            </template>
          </el-table-column>
          <el-table-column prop="onlineTime" label="上线时间" min-width="200" />
          <el-table-column prop="frequency" label="展现频次" min-width="100" />
          <el-table-column prop="deviceType" label="设备属性" min-width="100">
            <template #default="{ row }">
              <span>{{ getDeviceTypeLabel(row.deviceType) }}</span>
            </template>
          </el-table-column>
          <el-table-column label="是否在线" min-width="100">
            <template #default="{ row }">
              <span>{{ row.isOnline ? '是' : '否' }}</span>
            </template>
          </el-table-column>
          <el-table-column label="操作" min-width="150">
            <template #default="{ row }">
              <div class="config-actions">
                <el-button
                  link
                  size="small"
                  @click="handleView(row)"
                  type="primary"
                >
                  查看
                </el-button>
                <el-button
                  link
                  size="small"
                  @click="handleOffline(row)"
                  type="danger"
                  :disabled="!row.isOnline"
                >
                  下线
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

    <!-- 查看详情抽屉 -->
    <ViewAdDrawer
      v-model="drawerVisible"
      :ad-data="currentConfig"
      @confirm="handleDrawerConfirm"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted, watch } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import ViewAdDrawer from '@/views/super-app/ad-popup/config-list/components/ViewAdDrawer.vue';

// 广告配置项接口定义
interface AdConfigItem {
  id: string;
  type: 'popup-brand' | 'popup-exclusive';
  title: string;
  channel: string;
  onlineTime: string;
  frequency: string;
  frequencyRate: string;
  locationTarget: string;
  genderTarget: string;
  ageTarget: string;
  deviceType: 'unlimited' | 'ios' | 'android';
  paymentLevel: string;
  interestTarget: string;
  popupImage: string;
  jumpLink: string;
  isOnline: boolean;
  createTime: string;
  updateTime: string;
}

const router = useRouter();

// 响应式数据
const loading = ref(false);
const drawerVisible = ref(false);
const currentConfig = ref<AdConfigItem | null>(null);

// 搜索表单
const searchForm = reactive({
  type: '',
  title: '',
  channel: '',
});

// 频道选项（模拟API获取）
const channelOptions = ref([
  { label: '全频道', value: 'all' },
  { label: '首页', value: 'home' },
  { label: '推荐', value: 'recommend' },
  { label: '热门', value: 'hot' },
  { label: '新闻', value: 'news' },
]);

// 分页信息
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 配置列表
const configList = ref<AdConfigItem[]>([
  {
    id: '1',
    type: 'popup-brand',
    title: '我是广告标题',
    channel: 'all',
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    frequency: '1次',
    frequencyRate: '180 分钟',
    locationTarget: '北京',
    genderTarget: '不限',
    ageTarget: '不限',
    deviceType: 'unlimited',
    paymentLevel: '0～1000',
    interestTarget: '不限',
    popupImage:
      'https://via.placeholder.com/400x300/4285f4/ffffff?text=广告图片1',
    jumpLink: 'https://www.baidu.com/',
    isOnline: true,
    createTime: '2024-01-15 10:30:00',
    updateTime: '2024-01-20 14:20:00',
  },
  {
    id: '2',
    type: 'popup-exclusive',
    title: '我是广告标题',
    channel: 'all',
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    frequency: '1次',
    frequencyRate: '120 分钟',
    locationTarget: '上海',
    genderTarget: '男',
    ageTarget: '18-35岁',
    deviceType: 'unlimited',
    paymentLevel: '1000～5000',
    interestTarget: '科技数码',
    popupImage:
      'https://via.placeholder.com/400x300/34a853/ffffff?text=广告图片2',
    jumpLink: 'https://www.google.com/',
    isOnline: true,
    createTime: '2024-01-10 09:15:00',
    updateTime: '2024-01-18 16:45:00',
  },
  {
    id: '3',
    type: 'popup-brand',
    title: '我是广告标题',
    channel: 'all',
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    frequency: '1次',
    frequencyRate: '240 分钟',
    locationTarget: '广州',
    genderTarget: '女',
    ageTarget: '25-45岁',
    deviceType: 'unlimited',
    paymentLevel: '5000以上',
    interestTarget: '时尚美妆',
    popupImage:
      'https://via.placeholder.com/400x300/ea4335/ffffff?text=广告图片3',
    jumpLink: 'https://www.taobao.com/',
    isOnline: true,
    createTime: '2024-01-12 09:15:00',
    updateTime: '2024-01-22 16:45:00',
  },
  {
    id: '4',
    type: 'popup-exclusive',
    title: '我是广告标题',
    channel: 'all',
    onlineTime: '2025.06.01 12:00:00 至 2025.06.02 23:59:59',
    frequency: '1次',
    frequencyRate: '60 分钟',
    locationTarget: '深圳',
    genderTarget: '不限',
    ageTarget: '18岁以上',
    deviceType: 'unlimited',
    paymentLevel: '不限',
    interestTarget: '游戏娱乐',
    popupImage:
      'https://via.placeholder.com/400x300/fbbc04/ffffff?text=广告图片4',
    jumpLink: 'https://www.jd.com/',
    isOnline: false,
    createTime: '2024-01-08 09:15:00',
    updateTime: '2024-01-25 16:45:00',
  },
]);

// 原始数据备份（用于筛选）
const originalConfigList = ref<AdConfigItem[]>([...configList.value]);

// 标签转换方法
const getTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    'popup-brand': '弹窗-品专',
    'popup-exclusive': '弹窗-独占',
  };
  return typeMap[type] || type;
};

const getChannelLabel = (channel: string) => {
  const channelOption = channelOptions.value.find(
    (item) => item.value === channel
  );
  return channelOption?.label || channel;
};

const getDeviceTypeLabel = (deviceType: string) => {
  const deviceMap: Record<string, string> = {
    unlimited: '不限',
    ios: 'iOS',
    android: 'Android',
  };
  return deviceMap[deviceType] || deviceType;
};

// 筛选方法
const handleSearch = () => {
  loading.value = true;
  // 模拟搜索
  setTimeout(() => {
    let filteredList = [...originalConfigList.value];

    if (searchForm.type) {
      filteredList = filteredList.filter(
        (item) => item.type === searchForm.type
      );
    }

    if (searchForm.title) {
      filteredList = filteredList.filter((item) =>
        item.title.toLowerCase().includes(searchForm.title.toLowerCase())
      );
    }

    if (searchForm.channel) {
      filteredList = filteredList.filter(
        (item) => item.channel === searchForm.channel
      );
    }

    configList.value = filteredList;
    total.value = filteredList.length;
    loading.value = false;
  }, 500);
};

// 新建广告
const handleCreateAd = () => {
  router.push('/super-app/ad-popup/popup-config');
};

// 查看详情
const handleView = (config: AdConfigItem) => {
  currentConfig.value = config;
  drawerVisible.value = true;
};

// 下线操作
const handleOffline = (config: AdConfigItem) => {
  ElMessageBox.confirm(
    '确定下线当前弹窗广告吗？下线后，不可恢复，需重新配置。',
    '弹窗下线',
    {
      type: 'warning',
      showCancelButton: true,
      confirmButtonText: '确定',
      cancelButtonText: '取消',
    }
  )
    .then(() => {
      // 模拟下线操作
      const index = configList.value.findIndex((item) => item.id === config.id);
      if (index > -1) {
        configList.value[index].isOnline = false;
        // 同步更新原始数据
        const originalIndex = originalConfigList.value.findIndex(
          (item) => item.id === config.id
        );
        if (originalIndex > -1) {
          originalConfigList.value[originalIndex].isOnline = false;
        }
      }
      ElMessage.success('弹窗广告已下线');
    })
    .catch(() => {
      // 用户取消操作，不需要处理
    });
};

// 抽屉确认处理
const handleDrawerConfirm = (updateData: Partial<AdConfigItem>) => {
  const index = configList.value.findIndex((item) => item.id === updateData.id);
  if (index > -1) {
    configList.value[index] = {
      ...configList.value[index],
      ...updateData,
      updateTime: new Date().toLocaleString(),
    };
    // 同步更新原始数据
    const originalIndex = originalConfigList.value.findIndex(
      (item) => item.id === updateData.id
    );
    if (originalIndex > -1) {
      originalConfigList.value[originalIndex] = {
        ...originalConfigList.value[originalIndex],
        ...updateData,
        updateTime: new Date().toLocaleString(),
      };
    }
  }
  ElMessage.success('修改成功');
};

// 分页处理
const handleSizeChange = (size: number) => {
  pageSize.value = size;
  handleSearch();
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
  handleSearch();
};

// 监听筛选条件变化
watch(
  [() => searchForm.type, () => searchForm.title, () => searchForm.channel],
  () => {
    currentPage.value = 1; // 重置到第一页
    handleSearch();
  }
);

// 初始化数据
onMounted(() => {
  handleSearch();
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

// 页面整体样式
.config-management {
  background: $bg-white;
  border-radius: $border-radius-xs;
  overflow: hidden;
  height: 100%;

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
    }
  }

  // 配置名称样式
  .config-name {
    font-weight: 500;
    color: $text-dark;
  }

  // 操作按钮样式
  .config-actions {
    display: flex;
    .el-button {
      color: $primary-color;
      transition: color 0.3s ease;
    }
  }

  // 分页区域
  .pagination-section {
    padding: 16px 0;
    display: flex;
    justify-content: center;
    border-top: 1px solid $border-color-app;
    background: $bg-white;
  }
}

// 响应式设计
@include tablet {
  .config-management {
    .filter-area,
    .operation-area {
      @include area-padding(12px 16px);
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
  .config-management {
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
    .config-table {
      font-size: 12px;
    }

    .config-actions {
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
  .config-management {
    .filter-area,
    .operation-area {
      @include area-padding(8px 12px);
    }

    .config-table {
      font-size: 11px;
    }

    .config-actions {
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
