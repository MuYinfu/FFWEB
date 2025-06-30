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
      <!-- AppsFlyer -->
      <div class="platform-section">
        <h3 class="platform-title">AppsFlyer</h3>
        <div class="id-item">
          <label class="id-label">应用ID/包名</label>
          <div class="id-value-container">
            <el-tooltip
              :content="appData.appsFlyer.appId"
              placement="bottom-start"
              :disabled="false"
            >
              <span class="id-value ellipsis-text">{{
                appData.appsFlyer.appId
              }}</span>
            </el-tooltip>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.appsFlyer.appId)"
            >
              复制
            </el-button>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Dev Key</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="
                appData.appsFlyer.devKey && appData.appsFlyer.devKey !== '-'
              "
              :content="appData.appsFlyer.devKey"
              placement="bottom-start"
              :disabled="appData.appsFlyer.devKey.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.appsFlyer.devKey)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ appData.appsFlyer.devKey }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.appsFlyer.devKey)"
            >
              复制
            </el-button>
          </div>
        </div>
      </div>

      <!-- Facebook -->
      <div class="platform-section">
        <h3 class="platform-title">Facebook</h3>
        <div class="id-item">
          <label class="id-label">App ID</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="appData.facebook.appId && appData.facebook.appId !== '-'"
              :content="appData.facebook.appId"
              placement="bottom-start"
              :disabled="appData.facebook.appId.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.facebook.appId)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ appData.facebook.appId }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.facebook.appId)"
            >
              复制
            </el-button>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Token</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="appData.facebook.token && appData.facebook.token !== '-'"
              :content="appData.facebook.token"
              placement="bottom-start"
              :disabled="appData.facebook.token.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.facebook.token)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ appData.facebook.token }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.facebook.token)"
            >
              复制
            </el-button>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Install Referrer Decryption Key</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="
                appData.facebook.installReferrerKey &&
                appData.facebook.installReferrerKey !== '-'
              "
              :content="appData.facebook.installReferrerKey"
              placement="bottom-start"
              :disabled="appData.facebook.installReferrerKey.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.facebook.installReferrerKey)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{
              appData.facebook.installReferrerKey
            }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.facebook.installReferrerKey)"
            >
              复制
            </el-button>
          </div>
        </div>
      </div>

      <!-- MAX -->
      <div class="platform-section">
        <h3 class="platform-title">MAX</h3>
        <div class="id-item">
          <label class="id-label">SDK Key</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="appData.max.sdkKey && appData.max.sdkKey !== '-'"
              :content="appData.max.sdkKey"
              placement="bottom-start"
              :disabled="appData.max.sdkKey.length <= 5"
            >
              <span class="id-value">{{ truncateId(appData.max.sdkKey) }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ appData.max.sdkKey }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.max.sdkKey)"
            >
              复制
            </el-button>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">激励 Unit ID</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="
                appData.max.rewardUnitId && appData.max.rewardUnitId !== '-'
              "
              :content="appData.max.rewardUnitId"
              placement="bottom-start"
              :disabled="appData.max.rewardUnitId.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.max.rewardUnitId)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ appData.max.rewardUnitId }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.max.rewardUnitId)"
            >
              复制
            </el-button>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">插屏 Unit ID</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="
                appData.max.interstitialUnitId &&
                appData.max.interstitialUnitId !== '-'
              "
              :content="appData.max.interstitialUnitId"
              placement="bottom-start"
              :disabled="appData.max.interstitialUnitId.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.max.interstitialUnitId)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{
              appData.max.interstitialUnitId
            }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.max.interstitialUnitId)"
            >
              复制
            </el-button>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Banner Unit ID</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="
                appData.max.bannerUnitId && appData.max.bannerUnitId !== '-'
              "
              :content="appData.max.bannerUnitId"
              placement="bottom-start"
              :disabled="appData.max.bannerUnitId.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.max.bannerUnitId)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ appData.max.bannerUnitId }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.max.bannerUnitId)"
            >
              复制
            </el-button>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Native Unit ID</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="
                appData.max.nativeUnitId && appData.max.nativeUnitId !== '-'
              "
              :content="appData.max.nativeUnitId"
              placement="bottom-start"
              :disabled="appData.max.nativeUnitId.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.max.nativeUnitId)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ appData.max.nativeUnitId }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.max.nativeUnitId)"
            >
              复制
            </el-button>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Admob App ID</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="appData.max.admobAppId && appData.max.admobAppId !== '-'"
              :content="appData.max.admobAppId"
              placement="bottom-start"
              :disabled="appData.max.admobAppId.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.max.admobAppId)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{ appData.max.admobAppId }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.max.admobAppId)"
            >
              复制
            </el-button>
          </div>
        </div>
      </div>

      <!-- GameAnalytics -->
      <div class="platform-section">
        <h3 class="platform-title">GameAnalytics</h3>
        <div class="id-item">
          <label class="id-label">Game Key</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="
                appData.gameAnalytics.gameKey &&
                appData.gameAnalytics.gameKey !== '-'
              "
              :content="appData.gameAnalytics.gameKey"
              placement="bottom-start"
              :disabled="appData.gameAnalytics.gameKey.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.gameAnalytics.gameKey)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{
              appData.gameAnalytics.gameKey
            }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.gameAnalytics.gameKey)"
            >
              复制
            </el-button>
          </div>
        </div>
        <div class="id-item">
          <label class="id-label">Secret Key</label>
          <div class="id-value-container">
            <el-tooltip
              v-if="
                appData.gameAnalytics.secretKey &&
                appData.gameAnalytics.secretKey !== '-'
              "
              :content="appData.gameAnalytics.secretKey"
              placement="bottom-start"
              :disabled="appData.gameAnalytics.secretKey.length <= 5"
            >
              <span class="id-value">{{
                truncateId(appData.gameAnalytics.secretKey)
              }}</span>
            </el-tooltip>
            <span v-else class="id-value">{{
              appData.gameAnalytics.secretKey
            }}</span>
            <el-button
              type="primary"
              size="small"
              class="copy-button"
              @click="copyToClipboard(appData.gameAnalytics.secretKey)"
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
            v-for="adn in appData.integratedADN"
            :key="adn"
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
import { reactive, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';

interface Props {
  modelValue: boolean;
  appId?: string;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 模拟应用数据
const appData = reactive({
  appsFlyer: {
    appId: 'ss.xxxx.xxx.xxx',
    devKey: '9dgaM...',
  },
  facebook: {
    appId: '-',
    token: '-',
    installReferrerKey: '25755...',
  },
  max: {
    sdkKey: '6s70R...',
    rewardUnitId: 'e76d2...',
    interstitialUnitId: '-',
    bannerUnitId: '-',
    nativeUnitId: 'e76d2...',
    admobAppId: 'ca-ap...',
  },
  gameAnalytics: {
    gameKey: '77d1f...',
    secretKey: '164b8...',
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

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 截断ID显示
const truncateId = (id: string): string => {
  if (!id || id === '-' || id.length <= 5) {
    return id;
  }
  return id.substring(0, 5) + '...';
};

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
.custom-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 0;
  background: #fff;

  .drawer-title {
    font-size: 18px;
    font-weight: 600;
    color: #303133;
  }

  .close-button {
    padding: 8px;

    &:hover {
      background-color: #f5f7fa;
      border-radius: 4px;
    }
  }
}

.drawer-content {
  padding: 20px;
  overflow-y: auto;
}

.platform-section {
  margin-bottom: 32px;

  &:last-child {
    margin-bottom: 0;
  }
}

.platform-title {
  font-size: 16px;
  font-weight: 600;
  color: #303133;
  margin: 0 0 16px 0;
  padding-bottom: 8px;
  border-bottom: 1px solid #e4e7ed;
}

.id-item {
  display: flex;
  align-items: center;
  margin-bottom: 16px;

  &:last-child {
    margin-bottom: 0;
  }
}

.id-label {
  width: 200px;
  font-size: 14px;
  color: #606266;
  flex-shrink: 0;
}

.id-value-container {
  display: flex;
  align-items: center;
  gap: 12px;
  flex: 1;
  justify-content: space-between;
  min-width: 0;

  .id-value {
    flex: 1;
    margin-right: 12px;
    min-width: 0;
  }

  .el-tooltip__trigger {
    flex: 1;
    min-width: 0;
  }
}

.id-value {
  font-size: 14px;
  color: #303133;
  font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;

  &.full-text {
    word-break: break-all;
  }

  &.ellipsis-text {
    white-space: nowrap;
    overflow: hidden;
    text-overflow: ellipsis;
    max-width: 100%;
    display: inline-block;
  }
}

.copy-button {
  font-size: 12px;
  padding: 4px 8px;
  height: 24px;
  flex-shrink: 0;
}

.adn-container {
  display: flex;
  flex-wrap: wrap;
  gap: 8px;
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
