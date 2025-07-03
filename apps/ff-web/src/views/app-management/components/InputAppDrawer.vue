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

      <!-- AppsFlyer -->
      <div class="platform-section">
        <h3 class="platform-title">AppsFlyer</h3>
        <div class="id-item">
          <label class="id-label">应用ID/包名</label>
          <div class="id-value-container">
            <el-tooltip
              :content="formData.appsFlyer.appId"
              placement="bottom-start"
              :disabled="false"
            >
              <span class="id-value ellipsis-text">{{
                formData.appsFlyer.appId
              }}</span>
            </el-tooltip>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Dev Key</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.appsFlyerDevKey"
              v-model="formData.appsFlyer.devKey"
              placeholder="请输入AppsFlyer Dev Key"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('appsFlyerDevKey')"
              @blur="handleFieldBlur('appsFlyerDevKey')"
              @keyup.enter="handleFieldBlur('appsFlyerDevKey')"
            />
            <template v-else>
              <template v-if="formData.appsFlyer.devKey">
                <el-tooltip
                  :content="formData.appsFlyer.devKey"
                  placement="bottom-start"
                  :disabled="formData.appsFlyer.devKey.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.appsFlyer.devKey
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('appsFlyerDevKey')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.appsFlyer.devKey"
                placeholder="请输入AppsFlyer Dev Key"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('appsFlyerDevKey')"
                @blur="handleFieldBlur('appsFlyerDevKey')"
                @keyup.enter="handleFieldBlur('appsFlyerDevKey')"
              />
            </template>
          </div>
        </div>
      </div>

      <!-- Facebook -->
      <div class="platform-section">
        <h3 class="platform-title">Facebook</h3>
        <div class="id-item">
          <label class="id-label">App ID</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.facebookAppId"
              v-model="formData.facebook.appId"
              placeholder="请输入Facebook App ID"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('facebookAppId')"
              @blur="handleFieldBlur('facebookAppId')"
              @keyup.enter="handleFieldBlur('facebookAppId')"
            />
            <template v-else>
              <template v-if="formData.facebook.appId">
                <el-tooltip
                  :content="formData.facebook.appId"
                  placement="bottom-start"
                  :disabled="formData.facebook.appId.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.facebook.appId
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('facebookAppId')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.facebook.appId"
                placeholder="请输入Facebook App ID"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('facebookAppId')"
                @blur="handleFieldBlur('facebookAppId')"
                @keyup.enter="handleFieldBlur('facebookAppId')"
              />
            </template>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Token</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.facebookToken"
              v-model="formData.facebook.token"
              placeholder="请输入Facebook Token"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('facebookToken')"
              @blur="handleFieldBlur('facebookToken')"
              @keyup.enter="handleFieldBlur('facebookToken')"
            />
            <template v-else>
              <template v-if="formData.facebook.token">
                <el-tooltip
                  :content="formData.facebook.token"
                  placement="bottom-start"
                  :disabled="formData.facebook.token.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.facebook.token
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('facebookToken')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.facebook.token"
                placeholder="请输入Facebook Token"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('facebookToken')"
                @blur="handleFieldBlur('facebookToken')"
                @keyup.enter="handleFieldBlur('facebookToken')"
              />
            </template>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Install Referrer Decryption Key</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.facebookInstallReferrerKey"
              v-model="formData.facebook.installReferrerKey"
              placeholder="请输入Install Referrer Decryption Key"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('facebookInstallReferrerKey')"
              @blur="handleFieldBlur('facebookInstallReferrerKey')"
              @keyup.enter="handleFieldBlur('facebookInstallReferrerKey')"
            />
            <template v-else>
              <template v-if="formData.facebook.installReferrerKey">
                <el-tooltip
                  :content="formData.facebook.installReferrerKey"
                  placement="bottom-start"
                  :disabled="formData.facebook.installReferrerKey.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.facebook.installReferrerKey
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('facebookInstallReferrerKey')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.facebook.installReferrerKey"
                placeholder="请输入Install Referrer Decryption Key"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('facebookInstallReferrerKey')"
                @blur="handleFieldBlur('facebookInstallReferrerKey')"
                @keyup.enter="handleFieldBlur('facebookInstallReferrerKey')"
              />
            </template>
          </div>
        </div>
      </div>

      <!-- MAX -->
      <div class="platform-section">
        <h3 class="platform-title">MAX</h3>
        <div class="id-item">
          <label class="id-label">SDK Key</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.maxSdkKey"
              v-model="formData.max.sdkKey"
              placeholder="请输入MAX SDK Key"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('maxSdkKey')"
              @blur="handleFieldBlur('maxSdkKey')"
              @keyup.enter="handleFieldBlur('maxSdkKey')"
            />
            <template v-else>
              <template v-if="formData.max.sdkKey">
                <el-tooltip
                  :content="formData.max.sdkKey"
                  placement="bottom-start"
                  :disabled="formData.max.sdkKey.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.max.sdkKey
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('maxSdkKey')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.max.sdkKey"
                placeholder="请输入MAX SDK Key"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('maxSdkKey')"
                @blur="handleFieldBlur('maxSdkKey')"
                @keyup.enter="handleFieldBlur('maxSdkKey')"
              />
            </template>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">激励 Unit ID</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.maxRewardUnitId"
              v-model="formData.max.rewardUnitId"
              placeholder="请输入MAX 激励 Unit ID"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('maxRewardUnitId')"
              @blur="handleFieldBlur('maxRewardUnitId')"
              @keyup.enter="handleFieldBlur('maxRewardUnitId')"
            />
            <template v-else>
              <template v-if="formData.max.rewardUnitId">
                <el-tooltip
                  :content="formData.max.rewardUnitId"
                  placement="bottom-start"
                  :disabled="formData.max.rewardUnitId.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.max.rewardUnitId
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('maxRewardUnitId')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.max.rewardUnitId"
                placeholder="请输入MAX 激励 Unit ID"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('maxRewardUnitId')"
                @blur="handleFieldBlur('maxRewardUnitId')"
                @keyup.enter="handleFieldBlur('maxRewardUnitId')"
              />
            </template>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">插屏 Unit ID</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.maxInterstitialUnitId"
              v-model="formData.max.interstitialUnitId"
              placeholder="请输入MAX 插屏 Unit ID"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('maxInterstitialUnitId')"
              @blur="handleFieldBlur('maxInterstitialUnitId')"
              @keyup.enter="handleFieldBlur('maxInterstitialUnitId')"
            />
            <template v-else>
              <template v-if="formData.max.interstitialUnitId">
                <el-tooltip
                  :content="formData.max.interstitialUnitId"
                  placement="bottom-start"
                  :disabled="formData.max.interstitialUnitId.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.max.interstitialUnitId
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('maxInterstitialUnitId')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.max.interstitialUnitId"
                placeholder="请输入MAX 插屏 Unit ID"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('maxInterstitialUnitId')"
                @blur="handleFieldBlur('maxInterstitialUnitId')"
                @keyup.enter="handleFieldBlur('maxInterstitialUnitId')"
              />
            </template>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Banner Unit ID</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.maxBannerUnitId"
              v-model="formData.max.bannerUnitId"
              placeholder="请输入MAX Banner Unit ID"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('maxBannerUnitId')"
              @blur="handleFieldBlur('maxBannerUnitId')"
              @keyup.enter="handleFieldBlur('maxBannerUnitId')"
            />
            <template v-else>
              <template v-if="formData.max.bannerUnitId">
                <el-tooltip
                  :content="formData.max.bannerUnitId"
                  placement="bottom-start"
                  :disabled="formData.max.bannerUnitId.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.max.bannerUnitId
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('maxBannerUnitId')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.max.bannerUnitId"
                placeholder="请输入MAX Banner Unit ID"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('maxBannerUnitId')"
                @blur="handleFieldBlur('maxBannerUnitId')"
                @keyup.enter="handleFieldBlur('maxBannerUnitId')"
              />
            </template>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Native Unit ID</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.maxNativeUnitId"
              v-model="formData.max.nativeUnitId"
              placeholder="请输入MAX Native Unit ID"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('maxNativeUnitId')"
              @blur="handleFieldBlur('maxNativeUnitId')"
              @keyup.enter="handleFieldBlur('maxNativeUnitId')"
            />
            <template v-else>
              <template v-if="formData.max.nativeUnitId">
                <el-tooltip
                  :content="formData.max.nativeUnitId"
                  placement="bottom-start"
                  :disabled="formData.max.nativeUnitId.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.max.nativeUnitId
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('maxNativeUnitId')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.max.nativeUnitId"
                placeholder="请输入MAX Native Unit ID"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('maxNativeUnitId')"
                @blur="handleFieldBlur('maxNativeUnitId')"
                @keyup.enter="handleFieldBlur('maxNativeUnitId')"
              />
            </template>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Admob Unit ID</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.maxAdmobUnitId"
              v-model="formData.max.admobUnitId"
              placeholder="请输入MAX Admob Unit ID"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('maxAdmobUnitId')"
              @blur="handleFieldBlur('maxAdmobUnitId')"
              @keyup.enter="handleFieldBlur('maxAdmobUnitId')"
            />
            <template v-else>
              <template v-if="formData.max.admobUnitId">
                <el-tooltip
                  :content="formData.max.admobUnitId"
                  placement="bottom-start"
                  :disabled="formData.max.admobUnitId.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.max.admobUnitId
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('maxAdmobUnitId')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.max.admobUnitId"
                placeholder="请输入MAX Admob Unit ID"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('maxAdmobUnitId')"
                @blur="handleFieldBlur('maxAdmobUnitId')"
                @keyup.enter="handleFieldBlur('maxAdmobUnitId')"
              />
            </template>
          </div>
        </div>
      </div>

      <!-- GameAnalytics -->
      <div class="platform-section">
        <h3 class="platform-title">GameAnalytics</h3>
        <div class="id-item">
          <label class="id-label">Game Key</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.gameAnalyticsGameKey"
              v-model="formData.gameAnalytics.gameKey"
              placeholder="请输入Game Analytics Game Key"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('gameAnalyticsGameKey')"
              @blur="handleFieldBlur('gameAnalyticsGameKey')"
              @keyup.enter="handleFieldBlur('gameAnalyticsGameKey')"
            />
            <template v-else>
              <template v-if="formData.gameAnalytics.gameKey">
                <el-tooltip
                  :content="formData.gameAnalytics.gameKey"
                  placement="bottom-start"
                  :disabled="formData.gameAnalytics.gameKey.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.gameAnalytics.gameKey
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('gameAnalyticsGameKey')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.gameAnalytics.gameKey"
                placeholder="请输入Game Analytics Game Key"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('gameAnalyticsGameKey')"
                @blur="handleFieldBlur('gameAnalyticsGameKey')"
                @keyup.enter="handleFieldBlur('gameAnalyticsGameKey')"
              />
            </template>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Secret Key</label>
          <div class="id-value-container">
            <el-input
              v-if="editingFields.gameAnalyticsSecretKey"
              v-model="formData.gameAnalytics.secretKey"
              placeholder="请输入Game Analytics Secret Key"
              maxlength="50"
              show-word-limit
              @focus="handleFieldFocus('gameAnalyticsSecretKey')"
              @blur="handleFieldBlur('gameAnalyticsSecretKey')"
              @keyup.enter="handleFieldBlur('gameAnalyticsSecretKey')"
            />
            <template v-else>
              <template v-if="formData.gameAnalytics.secretKey">
                <el-tooltip
                  :content="formData.gameAnalytics.secretKey"
                  placement="bottom-start"
                  :disabled="formData.gameAnalytics.secretKey.length <= 5"
                >
                  <span class="id-value ellipsis-text">{{
                    formData.gameAnalytics.secretKey
                  }}</span>
                </el-tooltip>
                <el-button
                  type="primary"
                  size="small"
                  class="edit-button"
                  @click="handleEdit('gameAnalyticsSecretKey')"
                >
                  修改
                </el-button>
              </template>
              <el-input
                v-else
                v-model="formData.gameAnalytics.secretKey"
                placeholder="请输入Game Analytics Secret Key"
                maxlength="50"
                show-word-limit
                @focus="handleFieldFocus('gameAnalyticsSecretKey')"
                @blur="handleFieldBlur('gameAnalyticsSecretKey')"
                @keyup.enter="handleFieldBlur('gameAnalyticsSecretKey')"
              />
            </template>
          </div>
        </div>
      </div>

      <!-- 集成ADN -->
      <div class="platform-section">
        <h3 class="platform-title">集成ADN</h3>
        <div class="adn-container">
          <el-checkbox-group v-model="formData.integratedADN">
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
import { reactive, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
import type { AppIdFormData } from '@/types/app';

interface Props {
  modelValue: boolean;
  appId?: string;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'confirm', data: AppIdFormData): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 应用信息
const appInfo = reactive({
  icon: '/src/assets/app-icon.svg', // 默认应用图标
  name: 'App Name1',
  type: '小说阅读',
  os: 'iOS',
});

// 表单数据
const formData = reactive<AppIdFormData>({
  appsFlyer: {
    appId: 'id520754701', // 从创建应用时获取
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
  integratedADN: [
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
});

// 编辑状态管理
const editingFields = reactive({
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
});

// 可选ADN列表
const availableADNs = [
  { label: 'Facebook', value: 'facebook' },
  { label: 'Admob', value: 'Admob' },
  { label: 'IronSource', value: 'ironsource' },
  { label: 'Unity Ads', value: 'unityads' },
  { label: 'InMobi', value: 'inmobi' },
  { label: 'Pangle', value: 'pangle' },
  { label: 'DT Exchange', value: 'DT Exchange' },
  { label: 'Chartboost', value: 'chartboost' },
  { label: 'AppLovin', value: 'Applovin' },
  { label: 'Tapjoy', value: 'Tapjoy' },
  { label: 'Vungle/Liftoff', value: 'vungle/liftoff' },
];

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 处理编辑
const handleEdit = (field: keyof typeof editingFields) => {
  editingFields[field] = true;
};

// 存储失焦定时器
const blurTimers = reactive<Record<string, number | null>>({});

// 处理字段失焦
const handleFieldBlur = (field: keyof typeof editingFields) => {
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
const handleFieldFocus = (field: keyof typeof editingFields) => {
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
