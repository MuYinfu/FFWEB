<template>
  <el-drawer
    v-model="visible"
    title="输入应用ID"
    :show-close="false"
    size="600px"
    direction="rtl"
    @close="handleClose"
  >
    <template #header>
      <div class="custom-drawer-header">
        <span class="drawer-title">输入应用ID</span>
        <el-button class="close-button" link @click="handleClose">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </template>

    <div class="drawer-content">
      <!-- 应用信息 -->
      <div class="platform-section">
        <h3 class="platform-title">应用信息</h3>
        <div class="app-info">
          <div class="app-info-item">
            <div class="app-icon">
              <img :src="appInfo.icon" :alt="appInfo.name" />
            </div>
            <div class="app-details">
              <div class="app-name">{{ appInfo.name }}</div>
              <div class="app-meta">
                <span class="app-type">{{ appInfo.type }}</span>
                <span class="app-os">{{ appInfo.os }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 动态平台配置 -->
      <div
        v-for="platform in filteredPlatformConfigs"
        :key="platform.id"
        class="platform-section"
      >
        <h3 class="platform-title">{{ platform.name }}</h3>
        <div v-for="field in platform.fields" :key="field.key" class="id-item">
          <label class="id-label">{{ field.label }}</label>
          <div class="id-value-container">
            <!-- 只读字段 -->
            <template v-if="field.readonly">
              <el-tooltip
                :content="getFieldValue(platform.id, field.key)"
                placement="bottom-start"
                :disabled="false"
              >
                <span class="id-value ellipsis-text">{{
                  getFieldValue(platform.id, field.key)
                }}</span>
              </el-tooltip>
            </template>
            <!-- 可编辑字段 -->
            <template v-else>
              <el-input
                v-if="editingFields[field.editingKey]"
                :model-value="getFieldValue(platform.id, field.key)"
                :placeholder="field.placeholder"
                :maxlength="field.maxlength"
                show-word-limit
                @input="
                  (value: string) =>
                    setFieldValue(platform.id, field.key, value)
                "
                @focus="handleFieldFocus(field.editingKey)"
                @blur="handleFieldBlur(field.editingKey)"
                @keyup.enter="handleFieldBlur(field.editingKey)"
              />
              <template v-else>
                <template v-if="getFieldValue(platform.id, field.key)">
                  <el-tooltip
                    :content="getFieldValue(platform.id, field.key)"
                    placement="bottom-start"
                    :disabled="
                      getFieldValue(platform.id, field.key).length <= 5
                    "
                  >
                    <span class="id-value ellipsis-text">{{
                      getFieldValue(platform.id, field.key)
                    }}</span>
                  </el-tooltip>
                  <el-button
                    type="primary"
                    size="small"
                    class="edit-button"
                    @click="handleEdit(field.editingKey)"
                  >
                    修改
                  </el-button>
                </template>
                <el-input
                  v-else
                  :model-value="getFieldValue(platform.id, field.key)"
                  :placeholder="field.placeholder"
                  :maxlength="field.maxlength"
                  show-word-limit
                  @input="
                    (value: string) =>
                      setFieldValue(platform.id, field.key, value)
                  "
                  @focus="handleFieldFocus(field.editingKey)"
                  @blur="handleFieldBlur(field.editingKey)"
                  @keyup.enter="handleFieldBlur(field.editingKey)"
                />
              </template>
            </template>
          </div>
        </div>
      </div>

      <!-- 集成ADN -->
      <div class="platform-section">
        <h3 class="platform-title">集成ADN</h3>
        <div class="adn-container">
          <el-checkbox-group v-model="currentIntegratedADN">
            <el-checkbox
              v-for="adn in availableADNs"
              :key="adn.value"
              :label="adn.value"
              class="adn-checkbox"
            >
              {{ adn.label }}
            </el-checkbox>
          </el-checkbox-group>
        </div>
      </div>
    </div>

    <!-- 底部按钮 -->
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { reactive, computed, inject } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
import {
  RegionTab,
  type AppIdFormData,
  type InputPlatformConfig,
  type PlatformData,
  type AppIdPlatformKey,
} from '@/types/app';

interface Props {
  modelValue: boolean;
  appId?: string;
  region?: RegionTab;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'confirm', data: AppIdFormData): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 当前区域
const currentRegion = computed(() => {
  return props.region || inject('currentRegion', RegionTab.OVERSEAS);
});

// 根据当前区域过滤平台配置
const filteredPlatformConfigs = computed(() => {
  return platformConfigs.filter((config) =>
    config.region.includes(currentRegion.value)
  );
});

// 应用信息
const appInfo = reactive({
  icon: '/src/assets/app-icon.svg', // 默认应用图标
  name: 'App Name1',
  type: '小说阅读',
  os: 'iOS',
});

// 统一的平台配置数据
const platformConfigs = reactive<InputPlatformConfig[]>([
  {
    id: 'appsFlyer',
    name: 'AppsFlyer',
    region: [RegionTab.OVERSEAS],
    fields: [
      {
        key: 'appId',
        label: '应用ID/包名',
        placeholder: '请输入AppsFlyer 应用ID',
        maxlength: 50,
        readonly: true,
        editingKey: 'appsFlyerAppId',
      },
      {
        key: 'devKey',
        label: 'Dev Key',
        placeholder: '请输入AppsFlyer Dev Key',
        maxlength: 50,
        editingKey: 'appsFlyerDevKey',
      },
    ],
  },
  {
    id: 'facebook',
    name: 'Facebook',
    region: [RegionTab.OVERSEAS],
    fields: [
      {
        key: 'appId',
        label: 'App ID',
        placeholder: '请输入Facebook App ID',
        maxlength: 50,
        editingKey: 'facebookAppId',
      },
      {
        key: 'token',
        label: 'Token',
        placeholder: '请输入Facebook Token',
        maxlength: 50,
        editingKey: 'facebookToken',
      },
      {
        key: 'installReferrerKey',
        label: 'Install Referrer Decryption Key',
        placeholder: '请输入Install Referrer Decryption Key',
        maxlength: 50,
        editingKey: 'facebookInstallReferrerKey',
      },
    ],
  },
  {
    id: 'max',
    name: 'MAX',
    region: [RegionTab.OVERSEAS],
    fields: [
      {
        key: 'sdkKey',
        label: 'SDK Key',
        placeholder: '请输入MAX SDK Key',
        maxlength: 50,
        editingKey: 'maxSdkKey',
      },
      {
        key: 'rewardUnitId',
        label: '激励视频 Unit ID',
        placeholder: '请输入MAX 激励视频 Unit ID',
        maxlength: 50,
        editingKey: 'maxRewardUnitId',
      },
      {
        key: 'interstitialUnitId',
        label: '插屏 Unit ID',
        placeholder: '请输入MAX 插屏 Unit ID',
        maxlength: 50,
        editingKey: 'maxInterstitialUnitId',
      },
      {
        key: 'bannerUnitId',
        label: 'Banner Unit ID',
        placeholder: '请输入MAX Banner Unit ID',
        maxlength: 50,
        editingKey: 'maxBannerUnitId',
      },
      {
        key: 'nativeUnitId',
        label: 'Native Unit ID',
        placeholder: '请输入MAX Native Unit ID',
        maxlength: 50,
        editingKey: 'maxNativeUnitId',
      },
      {
        key: 'admobUnitId',
        label: 'Admob App ID',
        placeholder: '请输入Admob App ID',
        maxlength: 50,
        editingKey: 'maxAdmobUnitId',
      },
    ],
  },
  {
    id: 'gameAnalytics',
    name: 'GameAnalytics',
    region: [RegionTab.OVERSEAS],
    fields: [
      {
        key: 'gameKey',
        label: 'Game Key',
        placeholder: '请输入GameAnalytics Game Key',
        maxlength: 50,
        editingKey: 'gameAnalyticsGameKey',
      },
      {
        key: 'secretKey',
        label: 'Secret Key',
        placeholder: '请输入GameAnalytics Secret Key',
        maxlength: 50,
        editingKey: 'gameAnalyticsSecretKey',
      },
    ],
  },
  {
    id: 'pangle',
    name: '穿山甲',
    region: [RegionTab.CHINA],
    fields: [
      {
        key: 'appId',
        label: 'App ID',
        placeholder: '请输入穿山甲 App ID',
        maxlength: 50,
        editingKey: 'pangleAppId',
      },
      {
        key: 'rewardUnitId',
        label: '激励视频 Unit ID',
        placeholder: '请输入穿山甲激励视频 Unit ID',
        maxlength: 50,
        editingKey: 'pangleRewardUnitId',
      },
      {
        key: 'interstitialUnitId',
        label: '插屏 Unit ID',
        placeholder: '请输入穿山甲插屏 Unit ID',
        maxlength: 50,
        editingKey: 'pangleInterstitialUnitId',
      },
      {
        key: 'bannerUnitId',
        label: 'Banner Unit ID',
        placeholder: '请输入穿山甲 Banner Unit ID',
        maxlength: 50,
        editingKey: 'pangleBannerUnitId',
      },
    ],
  },
  {
    id: 'gdt',
    name: '优量汇',
    region: [RegionTab.CHINA],
    fields: [
      {
        key: 'appId',
        label: 'App ID',
        placeholder: '请输入优量汇 App ID',
        maxlength: 50,
        editingKey: 'gdtAppId',
      },
      {
        key: 'rewardUnitId',
        label: '激励视频 Unit ID',
        placeholder: '请输入优量汇激励视频 Unit ID',
        maxlength: 50,
        editingKey: 'gdtRewardUnitId',
      },
    ],
  },
  {
    id: 'kuaishou',
    name: '快手',
    region: [RegionTab.CHINA],
    fields: [
      {
        key: 'appId',
        label: 'App ID',
        placeholder: '请输入快手 App ID',
        maxlength: 50,
        editingKey: 'kuaishouAppId',
      },
      {
        key: 'rewardUnitId',
        label: '激励视频 Unit ID',
        placeholder: '请输入快手激励视频 Unit ID',
        maxlength: 50,
        editingKey: 'kuaishouRewardUnitId',
      },
    ],
  },
  {
    id: 'baidu',
    name: '百度',
    region: [RegionTab.CHINA],
    fields: [
      {
        key: 'appId',
        label: 'App ID',
        placeholder: '请输入百度 App ID',
        maxlength: 50,
        editingKey: 'baiduAppId',
      },
    ],
  },
]);

// 表单数据
const formData = reactive<AppIdFormData>({
  appsFlyer: {
    appId: props.appId || 'id520754701', // 从创建应用时获取
    devKey: '',
  },
  facebook: {
    appId: '',
    token: '',
    installReferrerKey: '',
  },
  max: {
    sdkKey: '',
    rewardUnitId: '',
    interstitialUnitId: '',
    bannerUnitId: '',
    nativeUnitId: '',
    admobUnitId: '',
  },
  gameAnalytics: {
    gameKey: '',
    secretKey: '',
  },
  // 中国区域平台数据
  pangle: {
    appId: '',
    rewardUnitId: '',
    interstitialUnitId: '',
    bannerUnitId: '',
  },
  gdt: {
    appId: '',
    rewardUnitId: '',
  },
  kuaishou: {
    appId: '',
    rewardUnitId: '',
  },
  baidu: {
    appId: '',
  },
  integratedADN: [
    'facebook',
    'Admob',
    'ironsource',
    'unityads',
    'inmobi',
    'DT Exchange',
    'chartboost',
    'Applovin',
    'Tapjoy',
    'vungle/liftoff',
  ],
  integratedADNChina: ['pangle', 'gdt'],
});

// 编辑状态管理
const editingFields = reactive<Record<string, boolean>>({
  // 海外平台
  appsFlyerDevKey: false,
  facebookAppId: false,
  facebookToken: false,
  facebookInstallReferrerKey: false,
  maxSdkKey: false,
  maxRewardUnitId: false,
  maxInterstitialUnitId: false,
  maxBannerUnitId: false,
  maxNativeUnitId: false,
  maxAdmobUnitId: false,
  gameAnalyticsGameKey: false,
  gameAnalyticsSecretKey: false,
  // 中国区域平台
  pangleAppId: false,
  pangleRewardUnitId: false,
  pangleInterstitialUnitId: false,
  pangleBannerUnitId: false,
  gdtAppId: false,
  gdtRewardUnitId: false,
  kuaishouAppId: false,
  kuaishouRewardUnitId: false,
  baiduAppId: false,
});

// 海外ADN列表
const overseasADNs = [
  { label: 'Facebook', value: 'facebook' },
  { label: 'Admob', value: 'Admob' },
  { label: 'IronSource', value: 'ironsource' },
  { label: 'Unity Ads', value: 'unityads' },
  { label: 'InMobi', value: 'inmobi' },
  { label: 'DT Exchange', value: 'DT Exchange' },
  { label: 'Chartboost', value: 'chartboost' },
  { label: 'AppLovin', value: 'Applovin' },
  { label: 'Tapjoy', value: 'Tapjoy' },
  { label: 'Vungle/Liftoff', value: 'vungle/liftoff' },
];

// 中国ADN列表
const chinaADNs = [
  { label: '穿山甲', value: 'pangle' },
  { label: '优量汇', value: 'gdt' },
  { label: '快手', value: 'kuaishou' },
  { label: '百度', value: 'baidu' },
  { label: '米盟', value: 'mintegral' },
  { label: 'Sigmob', value: 'sigmob' },
];

// 根据当前区域获取可选ADN列表
const availableADNs = computed(() => {
  return currentRegion.value === RegionTab.CHINA ? chinaADNs : overseasADNs;
});

// 当前区域的集成ADN数据
const currentIntegratedADN = computed({
  get: () => {
    return currentRegion.value === RegionTab.CHINA
      ? formData.integratedADNChina || []
      : formData.integratedADN;
  },
  set: (value: string[]) => {
    if (currentRegion.value === RegionTab.CHINA) {
      formData.integratedADNChina = value;
    } else {
      formData.integratedADN = value;
    }
  },
});

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 获取字段值的辅助函数
const getFieldValue = (platformId: string, fieldKey: string): string => {
  const platform = (formData as AppIdFormData)[platformId as AppIdPlatformKey];
  if (platform && typeof platform === 'object' && !Array.isArray(platform)) {
    return (platform as Record<string, string>)[fieldKey] || '';
  }
  return '';
};

// 设置字段值的辅助函数
const setFieldValue = (platformId: string, fieldKey: string, value: string): void => {
  const platform = (formData as AppIdFormData)[platformId as AppIdPlatformKey];
  if (platform && typeof platform === 'object' && !Array.isArray(platform)) {
    (platform as Record<string, string>)[fieldKey] = value;
  }
};

// 处理编辑
const handleEdit = (field: string) => {
  editingFields[field] = true;
};

// 存储失焦定时器
const blurTimers = reactive<Record<string, number | null>>({});

// 处理字段失焦
const handleFieldBlur = (field: string) => {
  console.log('失焦', field);
  // 清除之前的定时器
  if (blurTimers[field]) {
    clearTimeout(blurTimers[field]!);
  }
  // 延迟处理失焦事件，避免在快速输入时意外退出编辑模式
  blurTimers[field] = setTimeout(() => {
    editingFields[field] = false;
    blurTimers[field] = null;
  }, 150);
};

// 处理字段聚焦
const handleFieldFocus = (field: string) => {
  console.log('聚焦', field);
  // 清除失焦定时器，确保不会意外退出编辑模式
  if (blurTimers[field]) {
    clearTimeout(blurTimers[field]!);
    blurTimers[field] = null;
  }
  editingFields[field] = true;
};

// 处理关闭
const handleClose = () => {
  visible.value = false;
};

// 处理确认
const handleConfirm = () => {
  emit('confirm', formData);
  ElMessage.success('应用ID信息已保存');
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

// 应用信息样式
.app-info {
  .app-info-item {
    @include display-flex;
    align-items: center;
    gap: $spacing-large;
  }

  .app-icon {
    width: 60px;
    height: 60px;
    border-radius: $border-radius-small;
    overflow: hidden;
    flex-shrink: 0;

    img {
      width: 100%;
      height: 100%;
      object-fit: cover;
    }
  }

  .app-details {
    flex: 1;
  }

  .app-name {
    font-size: 16px;
    font-weight: 600;
    color: $text-dark;
    margin-bottom: $spacing-small;
  }

  .app-meta {
    @include display-flex;
    gap: $spacing-large;
    font-size: 14px;
    color: $text-medium;

    .app-type,
    .app-os {
      padding: 2px $spacing-small;
      background: $bg-light;
      border-radius: $border-radius-tiny;
    }
  }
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

  &.ellipsis-text {
    @include text-ellipsis;
    max-width: 100%;
    display: inline-block;
  }

  &.placeholder {
    color: $text-placeholder;
    font-style: italic;
  }
}

.edit-button {
  font-size: 12px;
  padding: $border-radius-tiny $spacing-small;
  height: 24px;
  flex-shrink: 0;
}

// ADN样式
.adn-container {
  .el-checkbox-group {
    @include display-flex;
    flex-wrap: wrap;
    gap: $spacing-large;
  }

  .adn-checkbox {
    margin: 0;
    white-space: nowrap;
  }
}

// 底部按钮
.drawer-footer {
  @include display-flex;
  justify-content: flex-end;
  gap: $spacing-medium;
  padding: $spacing-large $spacing-xl 0 $spacing-xl;
  border-top: 1px solid $border-color;
  background: $bg-white;
}

:deep(.el-drawer__header) {
  margin-bottom: 0;
  padding: 0;
}

:deep(.el-drawer__body) {
  padding: 0;
  display: flex;
  flex-direction: column;
}

:deep(.el-drawer__footer) {
  margin-top: auto;
  padding: 0;
}

:deep(.el-tooltip__trigger) {
  cursor: pointer;
}

:deep(.el-input) {
  flex: 1;
}
</style>
