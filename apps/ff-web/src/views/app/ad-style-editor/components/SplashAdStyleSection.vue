<template>
  <div class="splash-ad-style-section">
    <!-- 广告样式 -->
    <div class="section ad-style">
      <h3 class="section-title">广告样式</h3>

      <!-- 屏幕方向 -->
      <div class="orientation-type">
        <h4 class="subsection-title">屏幕方向</h4>
        <el-tabs
          v-model="activeOrientation"
          @tab-change="handleOrientationChange"
        >
          <el-tab-pane label="竖屏" name="portrait" />
          <el-tab-pane label="横屏" name="landscape" />
        </el-tabs>
      </div>

      <!-- 素材模版 -->
      <div class="material-templates">
        <h4 class="subsection-title">素材模版</h4>
        <div class="templates-grid">
          <div
            class="template-item selected"
          >
            <!-- 右上角复选框 -->
            <div class="template-checkbox">
              <el-checkbox
                :model-value="true"
                disabled
              />
            </div>

            <div class="template-preview">
              <div class="template-icon" :class="currentTemplate.iconClass">
                <i :class="currentTemplate.icon"></i>
              </div>
              <div class="template-name">{{ currentTemplate.name }}</div>
            </div>

            <!-- 模版详情 -->
            <div class="template-details">
              <div class="template-id">
                <span class="label">模版ID：</span>
                <template v-if="currentTemplate.templateId">
                  <el-popover
                    placement="top"
                    :width="200"
                    trigger="hover"
                    :content="currentTemplate.templateId"
                  >
                    <template #reference>
                      <span class="id-text">{{ currentTemplate.templateId }}</span>
                    </template>
                  </el-popover>
                </template>
                <span v-else class="id-text">-</span>
                <el-button
                  link
                  size="small"
                  @click.stop="copyTemplateId(currentTemplate.templateId)"
                  class="copy-btn"
                >
                  复制
                </el-button>
              </div>

              <div class="cpm-price">
                <span class="label">CPM底价：</span>
                <el-input-number
                  v-model="currentCpmPrice"
                  :min="0"
                  :precision="2"
                  :step="0.01"
                  size="small"
                  class="price-input"
                  @click.stop
                />
                <span class="unit">元</span>
              </div>

              <div class="template-specs">
                <div class="spec-item">
                  <span class="spec-label">屏幕方向：</span>
                  <span class="spec-value">{{ currentTemplate.orientation }}</span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">模版类型：</span>
                  <span class="spec-value">{{ currentTemplate.type }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="cpm-tip">
          <el-alert
            title="为获得较高广告填充，建议CPM底价不超过300元，如未填写，默认为0.00元"
            type="info"
            :closable="false"
            show-icon
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';

// Props
interface Props {
  appInfo: {
    id: string;
    name: string;
    industry: string;
    os: string;
  };
  adType: string;
}

const props = defineProps<Props>();

// Emits
const emit = defineEmits<{
  'update:orientation': [orientation: string];
  'update:config': [config: SplashAdConfig];
}>();

// 屏幕方向
const activeOrientation = ref('portrait');

// CPM底价
const portraitCpmPrice = ref<number>(0.00);
const landscapeCpmPrice = ref<number>(0.00);

// 模版定义
interface Template {
  id: string;
  name: string;
  icon: string;
  iconClass: string;
  templateId: string;
  orientation: string;
  type: string;
}

const templateDefinitions: Record<string, Template> = {
  portrait: {
    id: 'splash-portrait',
    name: '开屏竖屏',
    icon: 'el-icon-mobile',
    iconClass: 'splash-portrait',
    templateId: '',
    orientation: '竖屏',
    type: '开屏广告'
  },
  landscape: {
    id: 'splash-landscape',
    name: '开屏横屏',
    icon: 'el-icon-monitor',
    iconClass: 'splash-landscape',
    templateId: '',
    orientation: '横屏',
    type: '开屏广告'
  }
};

// 当前模版
const currentTemplate = computed(() => {
  const template = templateDefinitions[activeOrientation.value];
  return {
    ...template,
    templateId: generateTemplateId(activeOrientation.value)
  };
});

// 当前CPM价格
const currentCpmPrice = computed({
  get: () => activeOrientation.value === 'portrait' ? portraitCpmPrice.value : landscapeCpmPrice.value,
  set: (value: number) => {
    if (activeOrientation.value === 'portrait') {
      portraitCpmPrice.value = value;
    } else {
      landscapeCpmPrice.value = value;
    }
  }
});

// 开屏广告配置接口
interface SplashAdConfig {
  orientation: string;
  portraitConfig: {
    templateId: string;
    cpmPrice: number;
    enabled: boolean;
  };
  landscapeConfig: {
    templateId: string;
    cpmPrice: number;
    enabled: boolean;
  };
}

// 生成模版ID
const generateTemplateId = (orientation: string) => {
  const industry = props.appInfo.industry;
  const os = props.appInfo.os;
  const adTypeCode = props.adType;
  
  return `${industry}_${os}_${adTypeCode}_${orientation}`;
};

// 竖屏模版ID
const portraitTemplateId = computed(() => {
  return generateTemplateId('portrait');
});

// 横屏模版ID
const landscapeTemplateId = computed(() => {
  return generateTemplateId('landscape');
});

// 处理屏幕方向切换
const handleOrientationChange = (orientation: string) => {
  emit('update:orientation', orientation);
};

// 复制模版ID
const copyTemplateId = async (templateId: string) => {
  try {
    await navigator.clipboard.writeText(templateId);
    ElMessage.success('模版ID已复制到剪贴板');
  } catch (err) {
    ElMessage.error('复制失败');
  }
};

// 获取当前配置数据
const getCurrentConfig = (): SplashAdConfig => {
  return {
    orientation: activeOrientation.value,
    portraitConfig: {
      templateId: portraitTemplateId.value,
      cpmPrice: portraitCpmPrice.value,
      enabled: portraitCpmPrice.value > 0,
    },
    landscapeConfig: {
      templateId: landscapeTemplateId.value,
      cpmPrice: landscapeCpmPrice.value,
      enabled: landscapeCpmPrice.value > 0,
    },
  };
};

// 监听配置变化
watch(
  [activeOrientation, portraitCpmPrice, landscapeCpmPrice],
  () => {
    emit('update:config', getCurrentConfig());
  },
  { deep: true }
);

// 暴露给父组件的方法
defineExpose({
  getCurrentConfig,
  activeOrientation,
  portraitCpmPrice,
  landscapeCpmPrice,
});
</script>

<style scoped lang="scss">
.splash-ad-style-section {
  .section {
    background: #ffffff;
    border-radius: 8px;
    padding: 24px;
    margin-bottom: 0;
    box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);

    &:not(:last-child) {
      margin-bottom: 16px;
    }

    .section-title {
      margin: 0 0 16px 0;
      color: #303133;
      font-size: 18px;
      font-weight: 600;
      border-bottom: 2px solid #409eff;
      padding-bottom: 8px;
    }
  }

  .subsection-title {
    margin: 0 0 12px 0;
    color: #606266;
    font-size: 16px;
    font-weight: 500;
  }

  .orientation-type {
    margin-bottom: 24px;
  }

  .templates-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
    gap: 16px;
    margin-bottom: 16px;
  }

  .template-item {
    position: relative;
    border: 2px solid #e4e7ed;
    border-radius: 8px;
    padding: 16px;
    cursor: pointer;
    transition: all 0.3s ease;
    background: #ffffff;

    &:hover {
      border-color: #409eff;
      box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
    }

    &.selected {
      border-color: #409eff;
      background: #f0f9ff;
      box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);
    }

    .template-checkbox {
      position: absolute;
      top: 8px;
      right: 8px;
      z-index: 10;
    }

    .template-preview {
      text-align: center;
      margin-bottom: 16px;

      .template-icon {
        width: 48px;
        height: 48px;
        margin: 0 auto 8px;
        border-radius: 8px;
        display: flex;
        align-items: center;
        justify-content: center;
        font-size: 24px;
        color: #ffffff;

        &.splash-portrait {
          background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        }
        &.splash-landscape {
          background: linear-gradient(135deg, #f093fb 0%, #f5576c 100%);
        }
      }

      .template-name {
        font-size: 14px;
        font-weight: 500;
        color: #303133;
      }
    }

    .template-details {
      .template-id {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;

        .label {
          color: #606266;
          font-size: 14px;
          min-width: 80px;
        }

        .id-text {
          color: #409eff;
          background: #f0f9ff;
          padding: 2px 6px;
          border-radius: 4px;
          flex: 1;
          max-width: 150px;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          cursor: pointer;
        }

        .copy-btn {
          font-size: 12px;
        }
      }

      .cpm-price {
        display: flex;
        align-items: center;
        gap: 8px;
        margin-bottom: 12px;

        .label {
          color: #606266;
          font-size: 14px;
          min-width: 80px;
        }

        .price-input {
          width: 120px;
        }

        .unit {
          color: #909399;
          font-size: 14px;
        }
      }

      .template-specs {
        .spec-item {
          display: flex;
          justify-content: space-between;
          margin-bottom: 4px;
          font-size: 12px;

          .spec-label {
            color: #909399;
          }

          .spec-value {
            color: #606266;
            font-family: 'Courier New', monospace;
          }
        }
      }
    }
  }

  .cpm-tip {
    margin-top: 16px;
  }
}
</style>