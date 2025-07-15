<template>
  <el-drawer
    v-model="visible"
    title="应用ID"
    :show-close="false"
    size="600px"
    direction="rtl"
    @close="handleClose"
  >
    <template #header>
      <div class="custom-drawer-header">
        <span class="drawer-title">应用ID</span>
        <el-button class="close-button" link @click="handleClose">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </template>

    <div class="drawer-content">
      <!-- 动态渲染平台配置 -->
      <div
        v-for="platform in filteredPlatforms"
        :key="platform.id"
        class="platform-section"
      >
        <h3 class="platform-title">{{ platform.name }}</h3>
        <div v-for="field in platform.fields" :key="field.key" class="id-item">
          <label class="id-label">{{ field.label }}</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="field.value && field.value !== '-'"
              :content="field.value"
              placement="bottom-start"
              :disabled="field.value.length <= 5"
            >
              <span class="id-value ellipsis-text">{{ field.value }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ field.value || '-' }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(field.value || '')"
            >
              复制
            </el-button>
          </div>
        </div>
      </div>

      <!-- 集成ADN -->
      <div class="platform-section">
        <h3 class="platform-title">集成ADN</h3>
        <div class="adn-container">
          <el-tag
            v-for="adn in getIntegratedADN()"
            :key="adn"
            type="info"
            class="adn-tag"
            size="small"
          >
            {{ adn }}
          </el-tag>
        </div>
      </div>
    </div>
  </el-drawer>
</template>

<script setup lang="ts">
import { reactive, computed, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
import { RegionTab, type PlatformConfig } from '@/types/app';

interface Props {
  modelValue: boolean;
  appId?: string;
  region?: RegionTab;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 获取当前区域，优先使用props传入的region，否则从父组件注入
const currentRegion = computed(() => {
  return props.region || inject('currentRegion', RegionTab.CHINA);
});

// 统一的平台配置数据
const platformConfigs = reactive<PlatformConfig[]>([
  {
    id: 'appsFlyer',
    name: 'AppsFlyer',
    region: [RegionTab.OVERSEAS],
    fields: [
      { key: 'appId', label: '应用ID/包名', value: 'ss.xxxx.xxx.xxx' },
      { key: 'devKey', label: 'Dev Key', value: '9dgaM...' },
    ],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    region: [RegionTab.OVERSEAS],
    fields: [
      { key: 'appId', label: 'App ID', value: '-' },
      { key: 'token', label: 'Token', value: '-' },
      {
        key: 'installReferrerKey',
        label: 'Install Referrer Decryption Key',
        value: '25755...',
      },
    ],
  },
  {
    id: 'max',
    name: 'MAX',
    region: [RegionTab.OVERSEAS],
    fields: [
      { key: 'sdkKey', label: 'SDK Key', value: '6s70R...' },
      { key: 'rewardUnitId', label: '激励视频 Unit ID', value: 'e76d2...' },
      { key: 'interstitialUnitId', label: '插屏 Unit ID', value: '-' },
      { key: 'bannerUnitId', label: 'Banner Unit ID', value: '-' },
      { key: 'nativeUnitId', label: 'Native Unit ID', value: 'e76d2...' },
      { key: 'admobUnitId', label: 'Admob App ID', value: 'ca-ap...' },
    ],
  },
  {
    id: 'gameAnalytics',
    name: 'GameAnalytics',
    region: [RegionTab.OVERSEAS],
    fields: [
      { key: 'gameKey', label: 'Game Key', value: '77d1f...' },
      { key: 'secretKey', label: 'Secret Key', value: '164b8...' },
    ],
  },
  {
    id: 'pangle',
    name: '穿山甲',
    region: [RegionTab.CHINA],
    fields: [
      { key: 'appId', label: 'App ID', value: '5001121' },
      { key: 'rewardUnitId', label: '激励视频 Unit ID', value: '901121365' },
      { key: 'interstitialUnitId', label: '插屏 Unit ID', value: '901121375' },
      { key: 'bannerUnitId', label: 'Banner Unit ID', value: '901121385' },
    ],
  },
  {
    id: 'gdt',
    name: '优量汇',
    region: [RegionTab.CHINA],
    fields: [
      { key: 'appId', label: 'App ID', value: '1101152570' },
      {
        key: 'rewardUnitId',
        label: '激励视频 Unit ID',
        value: '8863364436303842593',
      },
    ],
  },
  {
    id: 'kuaishou',
    name: '快手',
    region: [RegionTab.CHINA],
    fields: [
      { key: 'appId', label: 'App ID', value: '5001121' },
      { key: 'rewardUnitId', label: '激励视频 Unit ID', value: '5001121001' },
    ],
  },
  {
    id: 'baidu',
    name: '百度',
    region: [RegionTab.CHINA],
    fields: [{ key: 'appId', label: 'App ID', value: 'e866cfb0' }],
  },
]);

// 集成ADN配置
const integratedADNConfig = {
  [RegionTab.CHINA]: [
    '穿山甲',
    '优量汇',
    '快手',
    '百度',
    'Mintegral',
    'Unity',
    'Sigmob',
  ],
  [RegionTab.OVERSEAS]: [
    'facebook',
    'Admob',
    'ironsource',
    'unityads',
    'inmobi',
    'pangle',
    'DT Exchange',
    'chartboost',
    'Applovin',
    'Tapjoy',
    'vungle/liftoff',
  ],
};

// 根据当前区域过滤平台配置
const filteredPlatforms = computed(() => {
  return platformConfigs.filter((platform) =>
    platform.region.includes(currentRegion.value)
  );
});

// 根据区域获取集成ADN列表
const getIntegratedADN = () => {
  return integratedADNConfig[currentRegion.value] || [];
};

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 复制到剪贴板
const copyToClipboard = async (text: string) => {
  if (!text || text === '-') {
    ElMessage.warning('无内容可复制');
    return;
  }

  try {
    await navigator.clipboard.writeText(text);
    ElMessage.success('复制成功');
  } catch (error) {
    // 降级方案
    const textArea = document.createElement('textarea');
    textArea.value = text;
    document.body.appendChild(textArea);
    textArea.select();
    document.execCommand('copy');
    document.body.removeChild(textArea);
    ElMessage.success('复制成功');
  }
};

// 处理关闭
const handleClose = () => {
  visible.value = false;
};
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

.platform-section {
  margin-bottom: $spacing-xxxl;

  &:last-child {
    margin-bottom: 0;
  }
}

.platform-title {
  font-size: 16px;
  font-weight: 600;
  color: $text-dark;
  margin: 0 0 $spacing-large 0;
  padding-bottom: $spacing-small;
  border-bottom: 1px solid $border-color;
}

.id-item {
  @include display-flex;
  align-items: center;
  margin-bottom: $spacing-large;

  &:last-child {
    margin-bottom: 0;
  }
}

.id-label {
  width: 200px;
  font-size: 14px;
  color: $text-medium;
  flex-shrink: 0;
}

.id-value-container {
  @include display-flex;
  align-items: center;
  gap: $spacing-medium;
  flex: 1;
  justify-content: space-between;
  min-width: 0;

  .id-value {
    flex: 1;
    margin-right: $spacing-medium;
    min-width: 0;
  }

  .el-tooltip__trigger {
    flex: 1;
    min-width: 0;
  }
}

.id-value {
  font-size: 14px;
  color: $text-dark;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;

  &.full-text {
    word-break: break-all;
  }

  &.ellipsis-text {
    @include text-ellipsis;
    max-width: 100%;
    display: inline-block;
  }
}

.copy-button {
  font-size: 12px;
  padding: $border-radius-tiny $spacing-small;
  height: 24px;
  flex-shrink: 0;
}

.adn-container {
  @include display-flex;
  flex-wrap: wrap;
  gap: $spacing-small;
}

.adn-tag {
  margin: 0;
}

:deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 0;
}

:deep(.el-drawer__body) {
  padding: 0;
}

:deep(.el-tooltip__trigger) {
  cursor: pointer;
}
</style>
