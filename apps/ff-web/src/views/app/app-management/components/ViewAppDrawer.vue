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
              v-if="getFieldValue(platform.id, field.key) && getFieldValue(platform.id, field.key) !== '-'"
              :content="getFieldValue(platform.id, field.key)"
              placement="bottom-start"
              :disabled="getFieldValue(platform.id, field.key).length <= 5"
            >
              <span class="id-value ellipsis-text">{{ getFieldValue(platform.id, field.key) }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ getFieldValue(platform.id, field.key) || '-' }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(getFieldValue(platform.id, field.key) || '')"
            >
              复制
            </el-button>
            <el-button
              v-if="field.update"
              type="primary"
              size="small"
              class="copy-button"
              @click="field.updateCallback"
            >
              更新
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

  <!-- 更新应用ID弹窗 -->
  <UpdateAppIdDialog
    v-model="updateDialogVisible"
    :platform-name="currentUpdateField?.platformName || ''"
    :field-label="currentUpdateField?.fieldLabel || ''"
    :current-value="currentUpdateField?.currentValue || ''"
    @confirm="handleUpdateConfirm"
  />
</template>

<script setup lang="ts">
import { computed, inject, ref, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
import {
  RegionTab,
  OSType,
  type PlatformConfig,
  type ChinaADNConfig,
  type ADNConfig,
  type ViewAppData,
} from '@/types/app';
import UpdateAppIdDialog from './UpdateAppIdDialog.vue';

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

// 应用详情数据
const appData = ref<ViewAppData | null>(null);
const loading = ref(false);

// 更新弹窗状态
const updateDialogVisible = ref(false);
const currentUpdateField = ref<{
  platformId: string;
  platformName: string;
  fieldKey: string;
  fieldLabel: string;
  currentValue: string;
} | null>(null);

// 获取当前区域，优先使用props传入的region，否则从父组件注入
const currentRegion = computed(() => {
  return props.region || inject('currentRegion', RegionTab.CHINA);
});

// 根据应用ID获取应用详情
const fetchAppDetails = async (appId: string) => {
  if (!appId) return;

  loading.value = true;
  try {
    // TODO: 调用实际的API接口获取应用详情
    // const response = await getAppDetails(appId);
    // appData.value = response.data;

    // 模拟API调用，实际使用时替换为真实API
    await new Promise((resolve) => setTimeout(resolve, 500));
    appData.value = {
      // 应用基础信息（从props.appId或其他方式获取）
      os: OSType.IOS, // 模拟数据，实际应从API获取

      // 聚浪引擎数据
      julangEngineAppId: 'JL2024001',

      // TalkingData 数据
      talkingDataAppId: '3E2F2...',

      // Taku 数据
      takuAppId: '3E2F2...',
      takuAppKey: '6s70R...',
      takuNativeUnitId: 'e76d2...',
      takuRewardUnitId: 'e76d2...',
      takuBannerUnitId: '', // 未填写，显示 "-"
      takuInterstitialUnitId: '', // 未填写，显示 "-"
      takuSplashUnitId: 'e76d2...',

      // App Store Connect 数据（仅iOS）
      appStoreConnectPrivateKey: '', // 未填写，显示 "-"
      appStoreConnectKeyId: '', // 未填写，显示 "-"
      appStoreConnectIssuerId: '', // 未填写，显示 "-"

      // 海外版平台数据
      adjustAppId: '',
      adjustDevKey: '',
      facebookAppId: '',
      facebookToken: '',
      facebookInstallReferrerKey: '25755...',
      maxSdkKey: '6s70R...',
      maxRewardUnitId: 'e76d2...',
      maxInterstitialUnitId: '',
      maxBannerUnitId: '',
      maxNativeUnitId: 'e76d2...',
      maxAdmobUnitId: 'ca-ap...',
      gameAnalyticsGameKey: '77d1f...',
      gameAnalyticsSecretKey: '164b8...',

      // 集成ADN选择情况
      integratedADN: ['Mintegral', 'Unity'], // 运营选择的可选媒体
    };
  } catch (error) {
    console.error('获取应用详情失败:', error);
    ElMessage.error('获取应用详情失败');
  } finally {
    loading.value = false;
  }
};

// 监听appId变化，自动获取应用详情
watch(
  () => props.appId,
  (newAppId) => {
    if (newAppId && props.modelValue) {
      fetchAppDetails(newAppId);
    }
  },
  { immediate: true }
);

// 监听抽屉显示状态，打开时获取数据
watch(
  () => props.modelValue,
  (isVisible) => {
    if (isVisible && props.appId) {
      fetchAppDetails(props.appId);
    }
  }
);

// 打开更新弹窗
const openUpdateDialog = (platformId: string, platformName: string, fieldKey: string, fieldLabel: string) => {
  const currentValue = getFieldValue(platformId, fieldKey);
  currentUpdateField.value = {
    platformId,
    platformName,
    fieldKey,
    fieldLabel,
    currentValue,
  };
  updateDialogVisible.value = true;
};

// 基础平台配置模板
const basePlatformConfigs: PlatformConfig[] = [
  {
    id: 'julangEngine',
    name: '聚浪引擎',
    region: [RegionTab.CHINA, RegionTab.OVERSEAS],
    fields: [
      {
        key: 'appId',
        label: 'App ID',
        value: '',
      },
    ],
  },
  {
    id: ' adjust',
    name: 'Adjust',
    region: [RegionTab.OVERSEAS],
    fields: [
      {
        key: 'appId',
        label: '应用ID/包名',
        value: '',
        update: true,
        updateCallback: () => openUpdateDialog(' adjust', 'Adjust', 'appId', '应用ID/包名'),
      },
      {
        key: 'devKey',
        label: 'Dev Key',
        value: '',
      },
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
    id: 'talkingData',
    name: 'TalkingData',
    region: [RegionTab.CHINA],
    fields: [{ key: 'appId', label: '应用ID', value: '3E2F2...' }],
  },
  {
    id: 'taku',
    name: 'Taku',
    region: [RegionTab.CHINA],
    fields: [
      { key: 'appId', label: 'App ID', value: '3E2F2...' },
      { key: 'appKey', label: 'App Key', value: '6s70R...' },
      { key: 'nativeUnitId', label: 'Native Unit ID', value: 'e76d2...' },
      { key: 'rewardUnitId', label: '激励 Unit ID', value: 'e76d2...' },
      { key: 'bannerUnitId', label: 'Banner Unit ID', value: '-' },
      { key: 'interstitialUnitId', label: '插屏 Unit ID', value: '-' },
      { key: 'splashUnitId', label: '开屏 Unit ID', value: 'e76d2...' },
    ],
  },
  {
    id: 'appStoreConnect',
    name: 'App Store Connect',
    region: [RegionTab.OVERSEAS],
    fields: [
      {
        key: 'privateKey',
        label: 'Private Key',
        value: '',
      },
      {
        key: 'keyId',
        label: 'Key ID',
        value: '',
      },
      {
        key: 'issuerId',
        label: 'Issuer ID',
        value: '',
      },
    ],
  },
];

// 动态平台配置，根据appData生成实际显示的值
const platformConfigs = computed(() => {
  return basePlatformConfigs.map((platform) => ({
    ...platform,
    fields: platform.fields.map((field) => ({
      ...field,
      value: getFieldValue(platform.id, field.key) || '-',
    })),
  }));
});

// 根据平台ID和字段key获取对应的值
const getFieldValue = (platformId: string, fieldKey: string): string => {
  if (!appData.value) return '';

  // 根据平台ID和字段key从appData中获取对应的值
  switch (platformId) {
    case 'julangEngine':
      if (fieldKey === 'appId') return appData.value.julangEngineAppId || '';
      break;
    case 'appStoreConnect':
      if (fieldKey === 'privateKey') return appData.value.appStoreConnectPrivateKey || '';
      if (fieldKey === 'keyId') return appData.value.appStoreConnectKeyId || '';
      if (fieldKey === 'issuerId') return appData.value.appStoreConnectIssuerId || '';
      break;
    case 'talkingData':
      if (fieldKey === 'appId') return appData.value.talkingDataAppId || '';
      break;
    case 'taku':
      switch (fieldKey) {
        case 'appId':
          return appData.value.takuAppId || '';
        case 'appKey':
          return appData.value.takuAppKey || '';
        case 'nativeUnitId':
          return appData.value.takuNativeUnitId || '';
        case 'rewardUnitId':
          return appData.value.takuRewardUnitId || '';
        case 'bannerUnitId':
          return appData.value.takuBannerUnitId || '';
        case 'interstitialUnitId':
          return appData.value.takuInterstitialUnitId || '';
        case 'splashUnitId':
          return appData.value.takuSplashUnitId || '';
      }
      break;
    // 海外版平台的数据获取逻辑
    case 'adjust':
      if (fieldKey === 'appId') return appData.value.adjustAppId || '';
      if (fieldKey === 'devKey') return appData.value.adjustDevKey || '';
      break;
    case 'facebook':
      if (fieldKey === 'appId') return appData.value.facebookAppId || '';
      if (fieldKey === 'token') return appData.value.facebookToken || '';
      if (fieldKey === 'installReferrerKey')
        return appData.value.facebookInstallReferrerKey || '';
      break;
    case 'max':
      switch (fieldKey) {
        case 'sdkKey':
          return appData.value.maxSdkKey || '';
        case 'rewardUnitId':
          return appData.value.maxRewardUnitId || '';
        case 'interstitialUnitId':
          return appData.value.maxInterstitialUnitId || '';
        case 'bannerUnitId':
          return appData.value.maxBannerUnitId || '';
        case 'nativeUnitId':
          return appData.value.maxNativeUnitId || '';
        case 'admobUnitId':
          return appData.value.maxAdmobUnitId || '';
      }
      break;
    case 'gameAnalytics':
      if (fieldKey === 'gameKey')
        return appData.value.gameAnalyticsGameKey || '';
      if (fieldKey === 'secretKey')
        return appData.value.gameAnalyticsSecretKey || '';
      break;
  }

  return '';
};

// 处理更新确认
const handleUpdateConfirm = (formData: { status: string; appId: string }) => {
  if (!currentUpdateField.value) return;

  const { platformId, fieldKey } = currentUpdateField.value;
  
  // 更新本地数据
  if (appData.value) {
    // 根据平台ID和字段key更新对应的值
    switch (platformId) {
      case ' adjust':
        if (fieldKey === 'appId') {
          appData.value.adjustAppId = formData.appId;
        }
        break;
      // 可以根据需要添加更多平台的更新逻辑
    }
  }

  // 重置当前更新字段
  currentUpdateField.value = null;
};



// 集成ADN配置
const integratedADNConfig: ADNConfig = {
  [RegionTab.CHINA]: {
    // 默认展示的媒体名称
    default: ['穿山甲', '优量汇', '快手', '百度'],
    // 更多媒体名称，根据内部运营选择情况展示
    optional: ['Mintegral', 'Unity', 'Sigmob'],
  },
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
  return platformConfigs.value.filter((platform) => {
    // 基础区域过滤
    if (!platform.region.includes(currentRegion.value)) {
      return false;
    }
    
    // App Store Connect 只在 iOS 应用时显示
    if (platform.id === 'appStoreConnect') {
      return appData.value?.os === OSType.IOS;
    }
    
    return true;
  });
});

// 根据区域获取集成ADN列表
const getIntegratedADN = (): string[] => {
  const config = integratedADNConfig[currentRegion.value];

  if (currentRegion.value === RegionTab.CHINA) {
    // 中国版：默认展示所有默认媒体名称，根据运营选择展示可选媒体名称
    const chinaConfig = config as ChinaADNConfig;
    const defaultADN = chinaConfig.default || [];
    const optionalADN = chinaConfig.optional || [];

    // 根据appData中的集成ADN选择情况来过滤可选媒体
    const selectedOptionalADN = optionalADN.filter((adn: string) => {
      if (!appData.value || !appData.value.integratedADN) {
        // 如果没有数据，默认不显示可选媒体
        return false;
      }

      // 检查该媒体是否被运营选择
      return appData.value.integratedADN.includes(adn);
    });

    return [...defaultADN, ...selectedOptionalADN];
  }

  return (config as string[]) || [];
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
