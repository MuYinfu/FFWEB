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
        <span class="drawer-title">查看详情</span>
        <el-button class="close-button" link @click="handleClose">
          <el-icon>
            <Close />
          </el-icon>
        </el-button>
      </div>
    </template>
    <div v-if="adData" class="drawer-content">
      <el-form label-width="120px">
        <el-form-item label="广告类型">
          <span>{{ getTypeLabel(adData.type) }}</span>
        </el-form-item>

        <el-form-item label="广告标题">
          <span>{{ adData.title }}</span>
        </el-form-item>

        <el-form-item label="上线频道">
          <span>{{ getChannelLabel(adData.channel) }}</span>
        </el-form-item>

        <el-form-item label="上线时间">
          <span>{{ adData.onlineTime }}</span>
        </el-form-item>

        <el-form-item label="展现频次">
          <span>{{ adData.frequency }}</span>
        </el-form-item>

        <el-form-item label="频次频率">
          <span>{{ adData.frequencyRate }}</span>
        </el-form-item>

        <el-form-item label="地域定向">
          <span>{{ adData.locationTarget }}</span>
        </el-form-item>

        <el-form-item label="性别定向">
          <span>{{ adData.genderTarget }}</span>
        </el-form-item>

        <el-form-item label="年龄定向">
          <span>{{ adData.ageTarget }}</span>
        </el-form-item>

        <el-form-item label="设备属性">
          <span>{{ getDeviceTypeLabel(adData.deviceType) }}</span>
        </el-form-item>

        <el-form-item label="累计付费">
          <span>{{ adData.paymentLevel }}</span>
        </el-form-item>

        <el-form-item label="兴趣定向">
          <span>{{ adData.interestTarget }}</span>
        </el-form-item>

        <el-form-item label="弹窗图片">
          <el-link type="primary" @click="showImagePreview">查看</el-link>
        </el-form-item>

        <el-form-item label="跳转链接">
          <el-link
            type="primary"
            @click="openJumpLink"
            :title="adData.jumpLink"
          >
            {{ truncateLink(adData.jumpLink) }}
          </el-link>
        </el-form-item>
      </el-form>
    </div>

    <!-- 图片预览弹窗 -->
    <el-dialog
      v-model="imagePreviewVisible"
      :show-close="true"
      :close-on-click-modal="true"
      :close-on-press-escape="true"
      width="auto"
      align-center
      class="image-preview-dialog"
    >
      <img :src="adData?.popupImage" alt="弹窗图片" class="preview-image" />
    </el-dialog>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, ref, withDefaults, defineProps, defineEmits } from 'vue';
import { Close } from '@element-plus/icons-vue';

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

interface Props {
  modelValue: boolean;
  adData: AdConfigItem | null;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  adData: null,
});

const emit = defineEmits<{
  'update:modelValue': [value: boolean];
  confirm: [data: Partial<AdConfigItem>];
}>();

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

// 标签转换方法
const getTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    'popup-brand': '弹窗-品专',
    'popup-exclusive': '弹窗-独占',
  };
  return typeMap[type] || type;
};

const getChannelLabel = (channel: string) => {
  const channelMap: Record<string, string> = {
    all: '全频道',
    home: '首页',
    recommend: '推荐',
    hot: '热门',
    news: '新闻',
  };
  return channelMap[channel] || channel;
};

const getDeviceTypeLabel = (deviceType: string) => {
  const deviceMap: Record<string, string> = {
    unlimited: '不限',
    ios: 'iOS',
    android: 'Android',
  };
  return deviceMap[deviceType] || deviceType;
};

// 图片预览相关
const imagePreviewVisible = ref(false);

const showImagePreview = () => {
  imagePreviewVisible.value = true;
};

// 链接跳转相关
const truncateLink = (link: string) => {
  if (!link) return '';
  return link.length > 20 ? link.substring(0, 20) + '...' : link;
};

const openJumpLink = () => {
  if (props.adData?.jumpLink) {
    window.open(props.adData.jumpLink, '_blank');
  }
};

const handleClose = () => {
  visible.value = false;
};
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.custom-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 0;
  background: #fff;

  .drawer-title {
    font-size: $font-size-large;
    font-weight: 500;
    color: $text-primary;
  }

  .close-button {
    padding: 4px;
    color: $text-medium;
    font-size: $font-size-large;
    transition: color 0.2s;

    &:hover {
      color: $color-primary;
    }

    .el-icon {
      font-size: 18px;
    }
  }
}

.drawer-content {
  padding: $spacing-large;
  overflow-y: auto;
}

.image-preview {
  text-align: center;

  img {
    max-width: 100%;
    max-height: 400px;
    border-radius: 8px;
  }
}

// 图片预览弹窗样式
:deep(.image-preview-dialog) {
  .el-dialog__body {
    padding: 0;
    text-align: center;
  }
}

.preview-image {
  max-width: 90vw;
  max-height: 90vh;
  object-fit: contain;
}

:deep(.el-drawer__header) {
  margin-bottom: 0px !important;
}

:deep(.el-drawer__body) {
  padding: 0;
  display: flex;
  flex-direction: column;
}

:deep(.el-form-item) {
  margin-bottom: $spacing-large;

  .el-form-item__label {
    font-size: 14px;
    color: $text-medium;
    font-weight: 500;
  }

  .el-form-item__content {
    font-size: 14px;
    color: $text-dark;
    max-width: 330px;
    overflow: hidden;
    white-space: nowrap;
    text-overflow: ellipsis;
  }
}
</style>
