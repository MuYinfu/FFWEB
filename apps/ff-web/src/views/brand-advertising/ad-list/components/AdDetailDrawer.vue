<template>
  <el-drawer
    v-model="visible"
    title="查看详情"
    :show-close="false"
    size="600px"
    direction="rtl"
    @close="handleClose"
  >
    <template #header>
      <div class="custom-drawer-header">
        <h3 class="drawer-title">查看详情</h3>
        <el-button
          class="close-button"
          :icon="Close"
          @click="handleClose"
          text
        />
      </div>
    </template>

    <!-- 内容区域 -->
    <div class="drawer-content" v-loading="loading">
      <div v-if="adDetail" class="ad-detail">
        <!-- 品牌名称 -->
        <div class="detail-item">
          <label class="detail-label">品牌名称</label>
          <div class="detail-value">{{ adDetail.brandName }}</div>
        </div>

        <!-- 品牌行业 -->
        <div class="detail-item">
          <label class="detail-label">品牌行业</label>
          <div class="detail-value">{{ getBrandIndustryLabel(adDetail.brandId) }}</div>
        </div>

        <!-- 广告标题 -->
        <div class="detail-item">
          <label class="detail-label">广告标题</label>
          <div class="detail-value">{{ adDetail.title }}</div>
        </div>

        <!-- 广告文案 -->
        <div class="detail-item">
          <label class="detail-label">广告文案</label>
          <div class="detail-value">{{ adDetail.content }}</div>
        </div>

        <!-- 活动 -->
        <div class="detail-item">
          <label class="detail-label">活动</label>
          <div class="detail-value">{{ ActivityTypeMap[adDetail.activity] }}</div>
        </div>

        <!-- 资源位置 -->
        <div class="detail-item">
          <label class="detail-label">资源位置</label>
          <div class="detail-value">{{ AdPositionMap[adDetail.position] }}</div>
        </div>

        <!-- 曝光频控 -->
        <div class="detail-item">
          <label class="detail-label">曝光频控</label>
          <div class="detail-value">{{ formatExposureControl(adDetail.exposureControl) }}</div>
        </div>

        <!-- 同行频控 -->
        <div class="detail-item">
          <label class="detail-label">同行频控</label>
          <div class="detail-value">{{ formatCompetitorControl(adDetail.competitorControl) }}</div>
        </div>

        <!-- 投放日期 -->
        <div class="detail-item">
          <label class="detail-label">投放日期</label>
          <div class="detail-value">{{ formatTimeRange(adDetail.startTime, adDetail.endTime) }}</div>
        </div>

        <!-- 地域定向 -->
        <div class="detail-item">
          <label class="detail-label">地域定向</label>
          <div class="detail-value">{{ formatRegionTarget(adDetail.regionTarget) }}</div>
        </div>

        <!-- 优先级 -->
        <div class="detail-item">
          <label class="detail-label">优先级</label>
          <div class="detail-value">{{ adDetail.priority }}级</div>
        </div>

        <!-- 设备类型 -->
        <div class="detail-item">
          <label class="detail-label">设备类型</label>
          <div class="detail-value">{{ DeviceTypeMap[adDetail.deviceType] }}</div>
        </div>

        <!-- 广告类型 -->
        <div class="detail-item">
          <label class="detail-label">广告类型</label>
          <div class="detail-value">{{ AdTypeMap[adDetail.adType] }}</div>
        </div>

        <!-- 跳转链接 -->
        <div class="detail-item">
          <label class="detail-label">跳转链接</label>
          <div class="detail-value">
            <el-link :href="adDetail.jumpUrl" target="_blank" type="primary">
              {{ adDetail.jumpUrl }}
            </el-link>
          </div>
        </div>

        <!-- 广告素材 -->
        <div class="detail-item">
          <label class="detail-label">广告素材</label>
          <div class="detail-value">
            <div class="material-container">
              <div v-if="adDetail.adType === AdType.VIDEO" class="video-material">
                <video 
                  :src="adDetail.material" 
                  controls 
                  preload="metadata"
                  class="material-video"
                >
                  您的浏览器不支持视频播放
                </video>
              </div>
              <div v-else class="image-material">
                <img 
                  :src="adDetail.material" 
                  :alt="adDetail.title"
                  class="material-image"
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
import {
  type AdInfo,
  type ExposureControl,
  type CompetitorControl,
  type RegionTarget,
  AdType,
  AdStatus,
  ActivityType,
  DeviceType,
  AdPosition,
  ActivityTypeMap,
  AdPositionMap,
  DeviceTypeMap,
  AdTypeMap,
} from '@/types/advertisement';
import { BrandIndustry, BrandIndustryMap } from '@/types/brand';

// Props
interface Props {
  modelValue: boolean;
  adId: string;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  'update:visible': [value: boolean];
}>();

// 响应式数据
const loading = ref(false);
const adDetail = ref<AdInfo | null>(null);

// 计算属性
const visible = computed({
  get: () => props.modelValue,
  set: (value) => {
    emit('update:modelValue', value);
    emit('update:visible', value);
  }
});

// 模拟广告详情数据（与列表页面保持一致）
const mockAdData: Record<string, AdInfo> = {
  '1': {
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
    startTime: '2025-07-01 12:00:00',
    endTime: '2025-08-01 23:59:59',
    regionTarget: { type: 'region', provinces: ['北京'], cities: ['北京市'] },
    priority: 10,
    jumpUrl: 'https://www.baidu.com/',
    material: 'https://via.placeholder.com/300x200/0066CC/FFFFFF?text=Video',
    createTime: '2025-05-01 10:00:00',
    updateTime: '2025-05-01 10:00:00'
  },
  '2': {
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
    startTime: '2025-07-01 12:00:00',
    endTime: '2025-08-01 23:59:59',
    regionTarget: { type: 'region', provinces: ['上海'], cities: ['上海市'] },
    priority: 8,
    jumpUrl: 'https://www.example.com/',
    material: 'https://via.placeholder.com/300x200/FF6600/FFFFFF?text=Image',
    createTime: '2025-05-02 14:30:00',
    updateTime: '2025-05-02 14:30:00'
  },
  '3': {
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
    startTime: '2025-07-01 12:00:00',
    endTime: '2025-08-01 23:59:59',
    regionTarget: { type: 'region', provinces: ['广东'], cities: ['深圳市'] },
    priority: 6,
    jumpUrl: 'https://www.test.com/',
    material: 'https://via.placeholder.com/300x200/00CC66/FFFFFF?text=Native',
    createTime: '2025-05-03 09:15:00',
    updateTime: '2025-05-03 09:15:00'
  },
  '4': {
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
    startTime: '2025-07-01 12:00:00',
    endTime: '2025-08-01 23:59:59',
    regionTarget: { type: 'region', provinces: ['江苏'], cities: ['南京市'] },
    priority: 9,
    jumpUrl: 'https://www.toutiao.com/',
    material: 'https://via.placeholder.com/300x200/FF0066/FFFFFF?text=Toutiao',
    createTime: '2025-05-04 16:45:00',
    updateTime: '2025-05-04 16:45:00'
  },
  '5': {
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
    startTime: '2025-07-01 12:00:00',
    endTime: '2025-08-01 23:59:59',
    regionTarget: { type: 'region', provinces: ['浙江'], cities: ['杭州市'] },
    priority: 7,
    jumpUrl: 'https://www.novel.com/',
    material: 'https://via.placeholder.com/300x200/9900CC/FFFFFF?text=Novel',
    createTime: '2025-05-05 11:20:00',
    updateTime: '2025-05-05 11:20:00'
  },
  '6': {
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
    startTime: '2025-07-01 12:00:00',
    endTime: '2025-08-01 23:59:59',
    regionTarget: { type: 'region', provinces: ['四川'], cities: ['成都市'] },
    priority: 5,
    jumpUrl: 'https://www.newbrand.com/',
    material: 'https://via.placeholder.com/300x200/00CCFF/FFFFFF?text=NewBrand',
    createTime: '2025-05-06 13:10:00',
    updateTime: '2025-05-06 13:10:00'
  }
};

// 模拟品牌行业数据
const mockBrandIndustryData: Record<string, BrandIndustry> = {
  '1': BrandIndustry.HOME_APPLIANCES,
  '2': BrandIndustry.HOME_APPLIANCES,
  '3': BrandIndustry.HOME_APPLIANCES,
  '4': BrandIndustry.NEWS,
  '5': BrandIndustry.ENTERTAINMENT,
  '6': BrandIndustry.TECHNOLOGY
};

// 获取品牌行业标签
const getBrandIndustryLabel = (brandId: string) => {
  const industry = mockBrandIndustryData[brandId];
  return industry ? BrandIndustryMap[industry] : '未知';
};

// 格式化曝光频控
const formatExposureControl = (control: ExposureControl) => {
  const typeMap = {
    daily: '天',
    weekly: '周',
    monthly: '月'
  };
  return `${control.limit}次/${typeMap[control.type]}`;
};

// 格式化同行频控
const formatCompetitorControl = (control: CompetitorControl) => {
  if (!control.enabled) {
    return '不限';
  }
  return `${control.limit}个广告位`;
};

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

// 格式化地域定向
const formatRegionTarget = (target: RegionTarget) => {
  if (target.provinces.length === 0 && target.cities.length === 0) {
    return '不限';
  }
  
  const regions = [];
  if (target.provinces.length > 0) {
    regions.push(`省份：${target.provinces.join('、')}`);
  }
  if (target.cities.length > 0) {
    regions.push(`城市：${target.cities.join('、')}`);
  }
  
  return regions.join('；');
};

// 获取广告详情
const fetchAdDetail = async () => {
  if (!props.adId) return;
  
  try {
    loading.value = true;
    
    // 模拟API延迟
    await new Promise(resolve => setTimeout(resolve, 300));
    
    // 从模拟数据中获取广告详情
    const ad = mockAdData[props.adId];
    if (ad) {
      adDetail.value = ad;
    } else {
      ElMessage.error('广告不存在');
    }
  } catch (error) {
    console.error('获取广告详情失败:', error);
    ElMessage.error('获取广告详情失败');
  } finally {
    loading.value = false;
  }
};

// 关闭抽屉
const handleClose = () => {
  visible.value = false;
  adDetail.value = null;
};

// 监听广告ID变化
watch(() => props.adId, (newId) => {
  if (newId && visible.value) {
    fetchAdDetail();
  }
});

// 监听抽屉显示状态
watch(visible, (newVisible) => {
  if (newVisible && props.adId) {
    fetchAdDetail();
  }
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.custom-drawer-header {
  @include display-flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: $spacing-large;
  border-bottom: 1px solid $border-color;
  margin-bottom: 0;
  background: $bg-white;

  .drawer-title {
    font-size: $font-size-large;
    font-weight: 600;
    color: $text-dark;
    margin: 0;
  }

  .close-button {
    padding: $spacing-small;
    
    &:hover {
      background-color: $bg-hover;
      border-radius: $border-radius-tiny;
    }
    
    .el-icon {
      font-size: 16px;
    }
  }
}

.drawer-content {
  padding: $spacing-large;
  overflow-y: auto;
}

.ad-detail {
  .detail-item {
    @include display-flex;
    align-items: flex-start;
    margin-bottom: $spacing-large;

    &:last-child {
      margin-bottom: 0;
    }

    .detail-label {
      width: 120px;
      font-size: 14px;
      color: $text-medium;
      flex-shrink: 0;
      padding-top: 4px;
    }

    .detail-value {
      flex: 1;
      font-size: 14px;
      color: $text-dark;
      word-break: break-all;
    }
  }
}

.material-container {
  .video-material {
    .material-video {
      width: 100%;
      max-width: 400px;
      height: auto;
      border-radius: $border-radius-xs;
      background-color: $bg-hover;
      border-radius: $border-radius-tiny;
    }
  }

  .image-material {
    .material-image {
      max-width: 400px;
      width: 100%;
      height: auto;
      border-radius: $border-radius-xs;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
  }
}

// 响应式设计
@media (max-width: 768px) {
  .ad-detail {
    .detail-item {
      flex-direction: column;
      margin-bottom: 16px;

      .detail-label {
        width: auto;
        margin-right: 0;
        margin-bottom: 4px;
      }
    }
  }

  .material-container {
    .video-material .material-video,
    .image-material .material-image {
      max-width: 100%;
    }
  }
}
</style>