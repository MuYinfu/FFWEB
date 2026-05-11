<template>
  <div class="reward-ad-style-section">
    <div class="section">
      <h3 class="section-title">广告样式</h3>
      <p class="section-note">
        注：配置CPM底价后，返回广告内容；未配置，默认不返回
      </p>

      <div class="screen-orientation">
        <h4 class="subsection-title">屏幕方向</h4>
        <el-tabs
          v-model="activeOrientation"
          @tab-change="handleOrientationChange"
        >
          <el-tab-pane label="竖屏" name="reward_portrait_video">
            <div class="orientation-config">
              <!-- 模版ID -->
              <div class="template-id-section">
                <label class="field-label">模版ID：</label>
                <div class="template-id-container">
                  <span class="template-id">{{ portraitTemplateId }}</span>
                  <el-button
                    type="primary"
                    size="small"
                    class="copy-btn"
                    @click="copyTemplateId(portraitTemplateId)"
                  >
                    复制
                  </el-button>
                </div>
              </div>

              <!-- CPM底价 -->
              <div class="cpm-price">
                <label class="field-label">CPM底价：</label>
                <div class="price-input-container">
                  <el-input
                    v-model="portraitCpmPrice"
                    type="number"
                    :min="0"
                    :step="0.01"
                    placeholder="0.00"
                    class="price-input"
                    @input="handlePriceInput('portrait', $event)"
                  />
                  <span class="unit">元</span>
                </div>
              </div>
            </div>
          </el-tab-pane>

          <el-tab-pane label="横屏" name="reward_landscape_video">
            <div class="orientation-config">
              <!-- 模版ID -->
              <div class="template-id-section">
                <label class="field-label">模版ID：</label>
                <div class="template-id-container">
                  <span class="template-id">{{ landscapeTemplateId }}</span>
                  <el-button
                    type="primary"
                    size="small"
                    class="copy-btn"
                    @click="copyTemplateId(landscapeTemplateId)"
                  >
                    复制
                  </el-button>
                </div>
              </div>

              <!-- CPM底价 -->
              <div class="cpm-price">
                <label class="field-label">CPM底价：</label>
                <div class="price-input-container">
                  <el-input
                    v-model="landscapeCpmPrice"
                    type="number"
                    :min="0"
                    :step="0.01"
                    placeholder="0.00"
                    class="price-input"
                    @input="handlePriceInput('landscape', $event)"
                  />
                  <span class="unit">元</span>
                </div>
              </div>
            </div>
          </el-tab-pane>
        </el-tabs>
      </div>

      <!-- CPM提示 -->
      <div class="cpm-tip">
        <el-alert
          title="为获得较高广告填充，建议CPM底价不超过200元，如未填写，默认为0.00元"
          type="info"
          :closable="false"
          show-icon
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { copyTextExecCommand } from '@/utils/copyTextExecCommand';

// Props
interface Props {
  appInfo: {
    id: string;
    name: string;
    logo: string;
    industry: string;
    os: string;
  };
  adType: string;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  'update:orientation': [orientation: string];
  'update:config': [config: Record<string, unknown>];
}>();

// 响应式数据
const activeOrientation = ref('reward_portrait_video');
const portraitCpmPrice = ref('');
const landscapeCpmPrice = ref('');

// 计算属性 - 模版ID
const portraitTemplateId = computed(() => {
  return generateTemplateId('portrait');
});

const landscapeTemplateId = computed(() => {
  return generateTemplateId('landscape');
});

// 生成模版ID
const generateTemplateId = (orientation: string) => {
  const industry = props.appInfo.industry || '未知行业';
  const os = props.appInfo.os || 'iOS';
  const adType = 'reward';

  return `${industry}_${os}_${adType}_${orientation}`;
};

// 复制模版ID
const copyTemplateId = (templateId: string) => {
  if (copyTextExecCommand(templateId)) {
    ElMessage.success('模版ID已复制到剪贴板');
  } else {
    ElMessage.error('复制失败，请手动复制');
  }
};

// 处理屏幕方向切换
const handleOrientationChange = (TabPaneName: string) => {
  activeOrientation.value = TabPaneName;
  emit('update:orientation', TabPaneName);
};

onMounted(() => {
  activeOrientation.value = 'reward_portrait_video';
  emit('update:orientation', 'reward_portrait_video');
  // 初始化时发送配置更新
  emitConfigUpdate();
});

// 处理价格输入
const handlePriceInput = (orientation: string, value: string) => {
  // 限制小数点后两位
  const numValue = parseFloat(value);
  if (!isNaN(numValue)) {
    const formattedValue = numValue.toFixed(2);
    if (orientation === 'portrait') {
      portraitCpmPrice.value = formattedValue;
    } else {
      landscapeCpmPrice.value = formattedValue;
    }
  }

  // 发送配置更新
  emitConfigUpdate();
};

// 发送配置更新
const emitConfigUpdate = () => {
  const config = {
    orientation: activeOrientation.value,
    portraitConfig: {
      templateId: portraitTemplateId.value,
      cpmPrice: parseFloat(portraitCpmPrice.value) || 0,
      enabled: true, // 激励视频广告竖屏方向始终启用
    },
    landscapeConfig: {
      templateId: landscapeTemplateId.value,
      cpmPrice: parseFloat(landscapeCpmPrice.value) || 0,
      enabled: true, // 激励视频广告横屏方向始终启用
    },
  };

  emit('update:config', config);
};

// 获取配置数据（供父组件调用）
const getConfigData = () => {
  const config = {
    orientation: activeOrientation.value,
    portraitConfig: {
      templateId: portraitTemplateId.value,
      cpmPrice: parseFloat(portraitCpmPrice.value) || 0,
      enabled:
        !!portraitCpmPrice.value && parseFloat(portraitCpmPrice.value) > 0,
    },
    landscapeConfig: {
      templateId: landscapeTemplateId.value,
      cpmPrice: parseFloat(landscapeCpmPrice.value) || 0,
      enabled:
        !!landscapeCpmPrice.value && parseFloat(landscapeCpmPrice.value) > 0,
    },
  };

  const hasValidConfig =
    config.portraitConfig.enabled || config.landscapeConfig.enabled;

  return {
    hasValidConfig,
    config,
  };
};

// 监听价格变化
watch([portraitCpmPrice, landscapeCpmPrice], () => {
  emitConfigUpdate();
});

// 暴露方法给父组件
defineExpose({
  getConfigData,
});
</script>

<style scoped lang="scss">
.reward-ad-style-section {
  width: 100%;

  .section {
    background: #fff;
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    .section-title {
      font-size: 18px;
      font-weight: 600;
      color: #303133;
      margin: 0 0 8px 0;
      border-bottom: 2px solid #409eff;
      padding-bottom: 8px;
    }

    .section-note {
      font-size: 12px;
      color: #909399;
      margin: 0 0 24px 0;
    }

    .subsection-title {
      font-size: 14px;
      font-weight: 500;
      color: #606266;
      margin: 0 0 16px 0;
    }

    .screen-orientation {
      margin-bottom: 24px;

      :deep(.el-tabs__header) {
        margin: 0 0 24px 0;
      }

      :deep(.el-tabs__nav-wrap::after) {
        background-color: #e4e7ed;
      }

      :deep(.el-tabs__item) {
        font-size: 14px;
        color: #606266;

        &.is-active {
          color: #409eff;
          font-weight: 500;
        }
      }
    }

    .orientation-config {
      display: flex;
      flex-direction: column;
      gap: 20px;
    }

    .template-id-section,
    .cpm-price {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .field-label {
      font-size: 14px;
      color: #606266;
      min-width: 80px;
      font-weight: 500;
    }

    .template-id-container {
      display: flex;
      align-items: center;
      gap: 12px;
    }

    .template-id {
      font-size: 14px;
      color: #409eff;
      font-family: 'Monaco', 'Menlo', 'Ubuntu Mono', monospace;
      background: #f0f9ff;
      padding: 4px 8px;
      border-radius: 4px;
      border: 1px solid #b3d8ff;
    }

    .copy-btn {
      height: 28px;
      padding: 0 12px;
      font-size: 12px;
    }

    .price-input-container {
      display: flex;
      align-items: center;
      gap: 8px;
    }

    .price-input {
      width: 120px;

      :deep(.el-input__inner) {
        text-align: right;
      }
    }

    .unit {
      font-size: 14px;
      color: #606266;
    }

    .cpm-tip {
      margin-top: 16px;
    }
  }
}
</style>
