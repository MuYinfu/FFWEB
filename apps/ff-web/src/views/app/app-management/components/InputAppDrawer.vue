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
                :ref="(el: unknown) => setInputRef(field.editingKey, el)"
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
                  :ref="(el: unknown) => setInputRef(field.editingKey, el)"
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
              :value="adn.value"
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
import { reactive, computed, inject, nextTick } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
import {
  RegionTab,
  type AppIdFormData,
  type InputPlatformConfig,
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
  return platformConfigs.value.filter((config: InputPlatformConfig) => {
    // 基础区域过滤
    if (!config.region.includes(currentRegion.value)) {
      return false;
    }
    
    // App Store Connect 只在 iOS 应用时显示
    if (config.id === 'appStoreConnect') {
      return appInfo.os === 'iOS';
    }
    
    return true;
  });
});

// 应用信息
const appInfo = reactive({
  icon: new URL('@/assets/app-icon.svg', import.meta.url).href, // 默认应用图标
  name: 'App Name1',
  type: '小说阅读',
  os: 'iOS',
});

// 平台配置数据模板（非响应式）
const platformConfigsTemplate: InputPlatformConfig[] = [
  {
    id: 'adjust',
    name: 'Adjust',
    region: [RegionTab.OVERSEAS],
    fields: [
      {
        key: 'appId',
        label: '应用ID/包名',
        placeholder: '请输入adjust 应用ID',
        maxlength: 50,
        editingKey: 'adjustAppId',
      },
      {
        key: 'devKey',
        label: 'Dev Key',
        placeholder: '请输入Adjust应用识别码',
        maxlength: 50,
        editingKey: 'adjustDevKey',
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
    id: 'appStoreConnect',
    name: 'App Store Connect',
    region: [RegionTab.OVERSEAS],
    fields: [
      {
        key: 'privateKey',
        label: 'Private Key',
        placeholder: '请输入App Store Connect Private Key',
        maxlength: 500,
        editingKey: 'appStoreConnectPrivateKey',
      },
      {
        key: 'keyId',
        label: 'Key ID',
        placeholder: '请输入App Store Connect Key ID',
        maxlength: 50,
        editingKey: 'appStoreConnectKeyId',
      },
      {
        key: 'issuerId',
        label: 'Issuer ID',
        placeholder: '请输入App Store Connect Issuer ID',
        maxlength: 50,
        editingKey: 'appStoreConnectIssuerId',
      },
    ],
  },
  {
    id: 'talkingData',
    name: 'TalkingData',
    region: [RegionTab.CHINA],
    fields: [
      {
        key: 'appId',
        label: '应用ID',
        placeholder: '请输入TalkingData 应用ID',
        maxlength: 50,
        editingKey: 'talkingDataAppId',
      },
    ],
  },
  {
    id: 'taku',
    name: 'Taku',
    region: [RegionTab.CHINA],
    fields: [
      {
        key: 'appId',
        label: 'App ID',
        placeholder: '请输入Taku App ID',
        maxlength: 50,
        editingKey: 'takuAppId',
      },
      {
        key: 'appKey',
        label: 'App Key',
        placeholder: '请输入Taku App Key',
        maxlength: 50,
        editingKey: 'takuAppKey',
      },
      {
        key: 'nativeUnitId',
        label: 'Native Unit ID',
        placeholder: '请输入Taku Native Unit ID',
        maxlength: 50,
        editingKey: 'takuNativeUnitId',
      },
      {
        key: 'rewardUnitId',
        label: '激励 Unit ID',
        placeholder: '请输入Taku 激励 Unit ID',
        maxlength: 50,
        editingKey: 'takuRewardUnitId',
      },
      {
        key: 'bannerUnitId',
        label: 'Banner Unit ID',
        placeholder: '请输入Taku Banner Unit ID',
        maxlength: 50,
        editingKey: 'takuBannerUnitId',
      },
      {
        key: 'interstitialUnitId',
        label: '插屏 Unit ID',
        placeholder: '请输入Taku 插屏 Unit ID',
        maxlength: 50,
        editingKey: 'takuInterstitialUnitId',
      },
      {
        key: 'splashUnitId',
        label: '开屏 Unit ID',
        placeholder: '请输入Taku 开屏 Unit ID',
        maxlength: 50,
        editingKey: 'takuSplashUnitId',
      },
    ],
  },
];

// 使用计算属性来获取平台配置，避免在setup阶段创建大量响应式数据
const platformConfigs = computed(() => platformConfigsTemplate);

// 创建初始表单数据的工厂函数
const createInitialFormData = (): AppIdFormData => ({
  adjust: {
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
  appStoreConnect: {
    privateKey: '',
    keyId: '',
    issuerId: '',
  },
  // 中国区域平台数据
  talkingData: {
    appId: '',
  },
  taku: {
    appId: '',
    appKey: '',
    nativeUnitId: '',
    rewardUnitId: '',
    bannerUnitId: '',
    interstitialUnitId: '',
    splashUnitId: '',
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
  integratedADNChina: ['pangle', 'gdt', 'kuaishou', 'baidu'],
});

// 表单数据（延迟初始化）
const formData = reactive<AppIdFormData>(createInitialFormData());

// 编辑状态管理（使用更简洁的初始化方式）
const editingFields = reactive<Record<string, boolean>>({});

// 输入框 ref 管理
const inputRefs = reactive<Record<string, unknown>>({});

// 设置输入框 ref
const setInputRef = (field: string, el: unknown) => {
  if (el) {
    inputRefs[field] = el;
  }
};

// 处理字段聚焦时自动聚焦输入框
const focusInput = async (field: string) => {
  await nextTick();
  const inputEl = inputRefs[field];
  if (
    inputEl &&
    typeof inputEl === 'object' &&
    inputEl !== null &&
    'focus' in inputEl &&
    typeof (inputEl as { focus: () => void }).focus === 'function'
  ) {
    (inputEl as { focus: () => void }).focus();
  }
};

// ADN列表常量（非响应式）
const OVERSEAS_ADNS = [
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
] as const;

const CHINA_ADNS = [
  { label: '穿山甲', value: 'pangle' },
  { label: '优量汇', value: 'gdt' },
  { label: '快手', value: 'kuaishou' },
  { label: '百度', value: 'baidu' },
  { label: 'Mintegral', value: 'mintegral' },
  { label: 'Unity', value: 'unity' },
  { label: 'Sigmob', value: 'sigmob' },
] as const;

// 根据当前区域获取可选ADN列表
const availableADNs = computed(() => {
  return currentRegion.value === RegionTab.CHINA ? CHINA_ADNS : OVERSEAS_ADNS;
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
  console.log('获取字段值', platformId, fieldKey);
  const platform = (formData as AppIdFormData)[platformId as AppIdPlatformKey];
  if (platform && typeof platform === 'object' && !Array.isArray(platform)) {
    return (platform as Record<string, string>)[fieldKey] || '';
  }
  return '';
};

// 设置字段值的辅助函数
const setFieldValue = (
  platformId: string,
  fieldKey: string,
  value: string
): void => {
  const platform = (formData as AppIdFormData)[platformId as AppIdPlatformKey];
  if (platform && typeof platform === 'object' && !Array.isArray(platform)) {
    (platform as Record<string, string>)[fieldKey] = value;
  }
};

// 处理编辑
const handleEdit = (field: string) => {
  editingFields[field] = true;
  // 延迟聚焦，确保输入框已渲染
  focusInput(field);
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
  // 确保输入框获得焦点
  nextTick(() => {
    const inputEl = inputRefs[field];
    if (
      inputEl &&
      typeof inputEl === 'object' &&
      inputEl !== null &&
      'focus' in inputEl &&
      typeof (inputEl as { focus: () => void }).focus === 'function'
    ) {
      (inputEl as { focus: () => void }).focus();
    }
  });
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
