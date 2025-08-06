<template>
  <el-drawer
    v-model="visible"
    title=""
    size="600px"
    direction="rtl"
    :show-close="false"
  >
    <!-- 自定义头部 -->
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
      <div v-if="brandDetail" class="brand-detail">
        <!-- 品牌名称 -->
        <div class="detail-item">
          <label class="detail-label">品牌名称</label>
          <div class="detail-value">{{ brandDetail.name }}</div>
        </div>

        <!-- 品牌行业 -->
        <div class="detail-item">
          <label class="detail-label">品牌行业</label>
          <div class="detail-value">
            {{ BrandIndustryMap[brandDetail.industry] }}
          </div>
        </div>

        <!-- 创建时间 -->
        <div class="detail-item">
          <label class="detail-label">创建时间</label>
          <div class="detail-value">
            {{ formatDateTime(brandDetail.createTime) }}
          </div>
        </div>

        <!-- 曝光频控 -->
        <div class="detail-item">
          <label class="detail-label">曝光频控</label>
          <div class="detail-value">
            {{ ExposureFrequencyTypeMap[brandDetail.exposureFrequency.type] }}
            {{ brandDetail.exposureFrequency.limit }}次/用户
          </div>
        </div>

        <!-- 品牌状态 -->
        <div class="detail-item">
          <label class="detail-label">品牌状态</label>
          <div class="detail-value">
            <el-tag
              :type="
                brandDetail.status === BrandStatus.ACTIVE ? 'success' : 'danger'
              "
            >
              {{ BrandStatusMap[brandDetail.status] }}
            </el-tag>
          </div>
        </div>

        <!-- 品牌logo -->
        <div class="detail-item">
          <label class="detail-label">品牌logo</label>
          <div class="detail-value">
            <div class="brand-logo">
              <img :src="brandDetail.logo" :alt="brandDetail.name" />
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
  type BrandInfo,
  BrandIndustry,
  BrandStatus,
  BrandStatusMap,
  BrandIndustryMap,
  ExposureFrequencyTypeMap,
} from '@/types/brand';

interface Props {
  modelValue: boolean;
  brandId: string;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 响应式数据
const loading = ref(false);
const brandDetail = ref<BrandInfo | null>(null);

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 格式化日期时间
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

// 模拟品牌详情数据（与列表页面保持一致）
const mockBrandData: Record<string, BrandInfo> = {
  '1': {
    id: '1',
    name: '可口可乐',
    industry: BrandIndustry.FOOD,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/FF0000/FFFFFF?text=Coca',
    createTime: '2024-01-15 10:30:00',
    exposureFrequency: { type: 'daily', limit: 3 },
  },
  '2': {
    id: '2',
    name: '苹果公司',
    industry: BrandIndustry.TECHNOLOGY,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/000000/FFFFFF?text=Apple',
    createTime: '2024-01-20 14:15:30',
    exposureFrequency: { type: 'weekly', limit: 5 },
  },
  '3': {
    id: '3',
    name: '耐克',
    industry: BrandIndustry.SPORTS,
    status: BrandStatus.INACTIVE,
    logo: 'https://via.placeholder.com/80x80/FF6600/FFFFFF?text=Nike',
    createTime: '2024-02-01 09:45:20',
    exposureFrequency: { type: 'daily', limit: 2 },
  },
  '4': {
    id: '4',
    name: '宝马汽车',
    industry: BrandIndustry.AUTOMOTIVE,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/0066CC/FFFFFF?text=BMW',
    createTime: '2024-02-05 16:20:10',
    exposureFrequency: { type: 'monthly', limit: 10 },
  },
  '5': {
    id: '5',
    name: '香奈儿',
    industry: BrandIndustry.FASHION,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/000000/FFFFFF?text=Chanel',
    createTime: '2024-02-10 11:30:45',
    exposureFrequency: { type: 'weekly', limit: 3 },
  },
  '6': {
    id: '6',
    name: '星巴克',
    industry: BrandIndustry.FOOD,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/00704A/FFFFFF?text=Starbucks',
    createTime: '2024-02-12 08:15:30',
    exposureFrequency: { type: 'daily', limit: 4 },
  },
  '7': {
    id: '7',
    name: '中国银行',
    industry: BrandIndustry.FINANCE,
    status: BrandStatus.INACTIVE,
    logo: 'https://via.placeholder.com/80x80/CC0000/FFFFFF?text=BOC',
    createTime: '2024-02-15 13:45:20',
    exposureFrequency: { type: 'weekly', limit: 2 },
  },
  '8': {
    id: '8',
    name: '华为',
    industry: BrandIndustry.TECHNOLOGY,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/FF0000/FFFFFF?text=Huawei',
    createTime: '2024-02-18 15:30:10',
    exposureFrequency: { type: 'daily', limit: 5 },
  },
  '9': {
    id: '9',
    name: '迪士尼',
    industry: BrandIndustry.ENTERTAINMENT,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/0066FF/FFFFFF?text=Disney',
    createTime: '2024-02-20 10:20:30',
    exposureFrequency: { type: 'monthly', limit: 8 },
  },
  '10': {
    id: '10',
    name: '阿迪达斯',
    industry: BrandIndustry.SPORTS,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/000000/FFFFFF?text=Adidas',
    createTime: '2024-02-22 12:10:15',
    exposureFrequency: { type: 'weekly', limit: 4 },
  },
};

// 获取品牌详情
const fetchBrandDetail = async () => {
  if (!props.brandId) return;

  try {
    loading.value = true;

    // 模拟API延迟
    await new Promise((resolve) => setTimeout(resolve, 300));

    // 从模拟数据中获取品牌详情
    const brand = mockBrandData[props.brandId];
    if (brand) {
      brandDetail.value = brand;
    } else {
      ElMessage.error('品牌不存在');
    }
  } catch (error) {
    console.error('获取品牌详情失败:', error);
    ElMessage.error('获取品牌详情失败');
  } finally {
    loading.value = false;
  }
};

// 处理关闭
const handleClose = () => {
  visible.value = false;
};

// 监听brandId变化
watch(
  () => props.brandId,
  (newId) => {
    if (newId && visible.value) {
      fetchBrandDetail();
    }
  },
  { immediate: true }
);

// 监听抽屉显示状态
watch(
  () => visible.value,
  (newVisible) => {
    if (newVisible && props.brandId) {
      fetchBrandDetail();
    }
  }
);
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
    font-size: 18px;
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
  }
}

.drawer-content {
  padding: $spacing-large;
  overflow-y: auto;
}

.brand-detail {
  .detail-item {
    @include display-flex;
    align-items: flex-start;
    margin-bottom: $spacing-large;

    &:last-child {
      margin-bottom: 0;
    }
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

  .brand-logo {
    width: 80px;
    height: 80px;
    border-radius: $border-radius-small;
    overflow: hidden;
    border: 1px solid $border-color;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }
}
</style>
