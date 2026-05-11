<template>
  <div class="interstitial-ad-style-section">
    <!-- 广告样式 -->
    <div class="section ad-style">
      <h3 class="section-title">广告样式</h3>

      <!-- 素材类型 -->
      <div class="material-type">
        <h4 class="subsection-title">素材类型</h4>
        <el-tabs v-model="materialType" @tab-change="handleMaterialTypeChange">
          <el-tab-pane label="全屏" name="fullscreen" />
          <el-tab-pane label="半屏" name="halfscreen" />
        </el-tabs>
      </div>

      <!-- 素材模版 -->
      <div class="material-templates">
        <h4 class="subsection-title">素材模版</h4>
        <div class="templates-grid">
          <div
            v-for="template in availableTemplates"
            :key="template.id"
            class="template-item"
            :class="{ selected: selectedTemplates.includes(template.id) }"
            @click="toggleTemplate(template.id)"
          >
            <!-- 右上角复选框 -->
            <div class="template-checkbox" @click.stop>
              <el-checkbox
                :model-value="selectedTemplates.includes(template.id)"
                @change="toggleTemplate(template.id)"
              />
            </div>

            <div class="template-preview">
              <div class="template-icon" :class="template.iconClass">
                <img
                  :src="template.iconSrc"
                  :alt="template.name"
                  class="icon-default"
                />
                <img
                  :src="template.iconSrcHover"
                  :alt="template.name"
                  class="icon-hover"
                />
              </div>
              <div class="template-name">{{ template.name }}</div>
            </div>

            <!-- 模版详情 -->
            <div class="template-details">
              <div class="template-id">
                <span class="label">模版ID：</span>
                <template v-if="template.templateId">
                  <el-popover
                    placement="top"
                    :width="200"
                    trigger="hover"
                    :content="template.templateId"
                  >
                    <template #reference>
                      <span class="id-text">{{ template.templateId }}</span>
                    </template>
                  </el-popover>
                </template>
                <span v-else class="id-text">-</span>
                <el-button
                  link
                  size="small"
                  @click.stop="copyTemplateId(template.templateId)"
                  class="copy-btn"
                >
                  复制
                </el-button>
              </div>

              <div class="cpm-price" @click.stop>
                <span class="label">CPM底价：</span>
                <el-input-number
                  :model-value="templatePrices[template.id] || 0"
                  @update:model-value="updateTemplatePrice(template.id, $event)"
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
                  <span class="spec-label">模版宽高比：</span>
                  <span class="spec-value">{{ template.ratio }}</span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">素材类型：</span>
                  <span class="spec-value">{{ template.type }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="cpm-tip">
          <el-alert
            title="为获得较高广告填充，建议CPM底价不超过150元，如未填写，默认为0.00元"
            type="info"
            :closable="false"
            show-icon
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script setup>
import { ref, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { copyTextExecCommand } from '@/utils/copyTextExecCommand';

const props = defineProps({
  appInfo: {
    type: Object,
    default: () => ({}),
  },
  adType: {
    type: String,
    default: 'interstitial',
  },
});

const emit = defineEmits(['update:selected-templates', 'update:material-type']);

// 素材类型
const materialType = ref('fullscreen');

// 选中的模版
const selectedTemplates = ref([]);

// 模版价格
const templatePrices = ref({});

// 模版定义
const templateDefinitions = {
  fullscreen: [
    {
      id: 'portrait_image',
      name: '竖版图片',
      ratio: '模版宽高比9:16',
      iconClass: 'portrait-image-icon',
      type: 'portrait_image',
    },
    {
      id: 'portrait_video',
      name: '竖版视频',
      ratio: '模版宽高比9:16',
      iconClass: 'portrait-video-icon',
      type: 'portrait_video',
    },
    {
      id: 'portrait_mixed',
      name: '竖版图片+视频',
      ratio: '模版宽高比9:16',
      iconClass: 'portrait-mixed-icon',
      type: 'portrait_mixed',
    },
    {
      id: 'landscape_image',
      name: '横版图片',
      ratio: '模版宽高比16:9',
      iconClass: 'landscape-image-icon',
      type: 'landscape_image',
    },
    {
      id: 'landscape_video',
      name: '横版视频',
      ratio: '模版宽高比16:9',
      iconClass: 'landscape-video-icon',
      type: 'landscape_video',
    },
    {
      id: 'landscape_mixed',
      name: '横版图片+视频',
      ratio: '模版宽高比16:9',
      iconClass: 'landscape-mixed-icon',
      type: 'landscape_mixed',
    },
  ],
  halfscreen: [
    {
      id: 'half_portrait_image',
      name: '竖版图片',
      ratio: '模版宽高比9:16',
      iconClass: 'portrait-image-icon',
      type: 'portrait_image',
    },
    {
      id: 'half_portrait_video',
      name: '竖版视频',
      ratio: '模版宽高比9:16',
      iconClass: 'portrait-video-icon',
      type: 'portrait_video',
    },
    {
      id: 'half_portrait_mixed',
      name: '竖版图片+视频',
      ratio: '模版宽高比9:16',
      iconClass: 'portrait-mixed-icon',
      type: 'portrait_mixed',
    },
    {
      id: 'half_landscape_image',
      name: '横版图片',
      ratio: '模版宽高比16:9',
      iconClass: 'landscape-image-icon',
      type: 'landscape_image',
    },
    {
      id: 'half_landscape_video',
      name: '横版视频',
      ratio: '模版宽高比16:9',
      iconClass: 'landscape-video-icon',
      type: 'landscape_video',
    },
    {
      id: 'half_landscape_mixed',
      name: '横版图片+视频',
      ratio: '模版宽高比16:9',
      iconClass: 'landscape-mixed-icon',
      type: 'landscape_mixed',
    },
  ],
};

// 当前可用模版
const availableTemplates = computed(() => {
  const templates = templateDefinitions[materialType.value] || [];
  return templates.map((template) => {
    const iconConfig = getTemplateIcon(template.type);
    return {
      ...template,
      ...iconConfig,
      templateId: generateTemplateId(template.type),
    };
  });
});

// 获取模板图标
const getTemplateIcon = (templateType) => {
  const iconMap = {
    portrait_image: {
      iconSrc: new URL('@/assets/image/ad-style/interstitial-portrait-default.svg', import.meta.url).href,
      iconSrcHover: new URL('@/assets/image/ad-style/interstitial-portrait-hover.svg', import.meta.url).href,
    },
    portrait_video: {
      iconSrc: new URL('@/assets/image/ad-style/interstitial-portrait-default.svg', import.meta.url).href,
      iconSrcHover: new URL('@/assets/image/ad-style/interstitial-portrait-hover.svg', import.meta.url).href,
    },
    portrait_mixed: {
      iconSrc: new URL('@/assets/image/ad-style/interstitial-portrait-default.svg', import.meta.url).href,
      iconSrcHover: new URL('@/assets/image/ad-style/interstitial-portrait-hover.svg', import.meta.url).href,
    },
    landscape_image: {
      iconSrc: new URL('@/assets/image/ad-style/interstitial-landscape-default.svg', import.meta.url).href,
      iconSrcHover: new URL('@/assets/image/ad-style/interstitial-landscape-hover.svg', import.meta.url).href,
    },
    landscape_video: {
      iconSrc: new URL('@/assets/image/ad-style/interstitial-landscape-default.svg', import.meta.url).href,
      iconSrcHover: new URL('@/assets/image/ad-style/interstitial-landscape-hover.svg', import.meta.url).href,
    },
    landscape_mixed: {
      iconSrc: new URL('@/assets/image/ad-style/interstitial-landscape-default.svg', import.meta.url).href,
      iconSrcHover: new URL('@/assets/image/ad-style/interstitial-landscape-hover.svg', import.meta.url).href,
    },
  };
  return iconMap[templateType] || {
    iconSrc: new URL('@/assets/image/ad-style/interstitial-portrait-default.svg', import.meta.url).href,
    iconSrcHover: new URL('@/assets/image/ad-style/interstitial-portrait-hover.svg', import.meta.url).href,
  };
};

// 生成模版ID
const generateTemplateId = (templateType) => {
  const industry = props.appInfo?.industry || 'unknown';
  const os = props.appInfo?.os || 'unknown';
  const adType = props.adType || 'interstitial';
  const materialTypeStr = materialType.value || 'fullscreen';

  return `${industry}_${os}_${adType}_${materialTypeStr}_${templateType}_${Date.now()}`;
};

// 切换模版选择
const toggleTemplate = (templateId) => {
  const index = selectedTemplates.value.indexOf(templateId);
  if (index > -1) {
    selectedTemplates.value.splice(index, 1);
    // 移除对应的价格
    delete templatePrices.value[templateId];
  } else {
    selectedTemplates.value.push(templateId);
    // 设置默认价格
    if (!templatePrices.value[templateId]) {
      templatePrices.value[templateId] = '0.00';
    }
  }

  emitUpdates();
};

// 更新模版价格
const updateTemplatePrice = (templateId, price) => {
  // 确保价格格式正确
  const numPrice = parseFloat(price);
  if (!isNaN(numPrice) && numPrice >= 0) {
    templatePrices.value[templateId] = numPrice.toFixed(2);
  } else if (price === '' || price === null || price === undefined) {
    templatePrices.value[templateId] = '0.00';
  }

  emitUpdates();
};

// 复制模版ID
const copyTemplateId = (templateId) => {
  if (copyTextExecCommand(String(templateId ?? ''))) {
    ElMessage.success('模版ID已复制到剪贴板');
  } else {
    ElMessage.error('复制失败，请手动复制');
  }
};

// 发送更新事件
const emitUpdates = () => {
  emit('update:selected-templates', {
    selectedTemplates: selectedTemplates.value,
    templatePrices: templatePrices.value,
    materialType: materialType.value,
  });
  emit('update:material-type', materialType.value);
};

// 处理素材类型变化
const handleMaterialTypeChange = (type) => {
  materialType.value = type;
  // 清空选中的模版和价格
  selectedTemplates.value = [];
  templatePrices.value = {};
  emitUpdates();
};

// 监听素材类型变化
watch(materialType, () => {
  // 清空选中的模版和价格
  selectedTemplates.value = [];
  templatePrices.value = {};
  emitUpdates();
});

// 获取选中的模版数据（供父组件调用）
const getSelectedTemplateData = () => {
  const selectedData = selectedTemplates.value.map((templateId) => {
    const template = availableTemplates.value.find((t) => t.id === templateId);
    return {
      templateId: template?.templateId,
      templateType: template?.type,
      templateName: template?.name,
      cpmPrice: templatePrices.value[templateId] || '0.00',
      materialType: materialType.value,
    };
  });

  return {
    materialType: materialType.value,
    selectedTemplates: selectedData,
    hasSelectedTemplates: selectedTemplates.value.length > 0,
  };
};

// 暴露方法给父组件
defineExpose({
  getSelectedTemplateData,
});
</script>

<style lang="scss" scoped>
.interstitial-ad-style-section {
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

  .material-type {
    margin-bottom: 24px;
  }

  .material-templates {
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
          overflow: hidden;
          position: relative;

          .icon-default {
            width: 100%;
            height: 100%;
            object-fit: contain;
            transition: opacity 0.3s ease;
          }

          .icon-hover {
            width: 100%;
            height: 100%;
            object-fit: contain;
            position: absolute;
            top: 0;
            left: 0;
            opacity: 0;
            transition: opacity 0.3s ease;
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

  .template-item:hover .template-icon .icon-hover {
    opacity: 1 !important;
  }

  .template-item:hover .template-icon .icon-default {
    opacity: 0 !important;
  }

  .template-item.selected .template-icon .icon-hover {
    opacity: 1 !important;
  }

  .template-item.selected .template-icon .icon-default {
    opacity: 0 !important;
  }
}
</style>
