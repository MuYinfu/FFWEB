<template>
  <div class="ad-style-section">
    <!-- 广告样式 -->
    <div class="section ad-style">
      <h3 class="section-title">广告样式</h3>

      <!-- 素材类型 -->
      <div class="material-type">
        <h4 class="subsection-title">素材类型</h4>
        <el-tabs
          v-model="activeMaterialType"
          @tab-change="handleMaterialTypeChange"
        >
          <el-tab-pane label="图文" name="image-text" />
          <el-tab-pane label="视频" name="video" />
          <el-tab-pane label="图文+视频" name="image-text-video" />
        </el-tabs>
      </div>

      <!-- 素材模版 -->
      <div class="material-templates">
        <h4 class="subsection-title">素材模版</h4>
        <div class="templates-grid">
          <div
            v-for="template in currentTemplates"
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
              <div class="template-icon">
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

            <!-- 模版详情 - 默认显示 -->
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
                  v-model="template.cpmPrice"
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
                  <span class="spec-label">模版最小宽高比：</span>
                  <span class="spec-value">{{ template.minAspectRatio }}</span>
                </div>
                <div class="spec-item">
                  <span class="spec-label">素材宽高比：</span>
                  <span class="spec-value">{{
                    template.materialAspectRatio
                  }}</span>
                </div>
              </div>
            </div>
          </div>
        </div>

        <div class="cpm-tip">
          <el-alert
            title="为获得较高广告填充，建议CPM底价不超过50元，如未填写，默认为0.00元"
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
import { ref, computed, defineProps, defineEmits } from 'vue';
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
interface Emits {
  (e: 'update:selectedTemplates', value: string[]): void;
  (e: 'update:materialType', value: string): void;
}

const emit = defineEmits<Emits>();

// 素材类型
const activeMaterialType = ref('image-text');

// 模版定义
interface Template {
  id: string;
  name: string;
  icon: string;
  iconClass: string;
  iconSrc: string;
  iconSrcHover: string;
  templateId: string;
  cpmPrice: number;
  minAspectRatio: string;
  materialAspectRatio: string;
  materialTypes: string[];
}

const allTemplates: Template[] = [
  {
    id: 'top-text-bottom-image',
    name: '上文下图',
    icon: 'el-icon-document',
    iconClass: 'top-text-bottom-image',
    iconSrc: new URL(
      '@/assets/image/ad-style/feed-text-top-image-bottom-default.svg',
      import.meta.url
    ).href,
    iconSrcHover: new URL(
      '@/assets/image/ad-style/feed-text-top-image-bottom-hover.svg',
      import.meta.url
    ).href,
    templateId: '1111',
    cpmPrice: 0.0,
    minAspectRatio: '0.9',
    materialAspectRatio: '1.52/1.78',
    materialTypes: ['image-text', 'image-text-video'],
  },
  {
    id: 'top-image-bottom-text',
    name: '上图下文',
    icon: 'el-icon-picture',
    iconClass: 'top-image-bottom-text',
    iconSrc: new URL(
      '@/assets/image/ad-style/feed-image-top-text-bottom-default.svg',
      import.meta.url
    ).href,
    iconSrcHover: new URL(
      '@/assets/image/ad-style/feed-image-top-text-bottom-hover.svg',
      import.meta.url
    ).href,
    templateId: '',
    cpmPrice: 0.0,
    minAspectRatio: '0.9',
    materialAspectRatio: '1.52/1.78',
    materialTypes: ['image-text', 'video', 'image-text-video'],
  },
  {
    id: 'text-overlay',
    name: '文字浮层',
    icon: 'el-icon-edit',
    iconClass: 'text-overlay',
    iconSrc: new URL(
      '@/assets/image/ad-style/feed-text-overlay-default.svg',
      import.meta.url
    ).href,
    iconSrcHover: new URL(
      '@/assets/image/ad-style/feed-text-overlay-hover.svg',
      import.meta.url
    ).href,
    templateId: '',
    cpmPrice: 0.0,
    minAspectRatio: '1',
    materialAspectRatio: '1.52/1.78',
    materialTypes: ['image-text', 'video', 'image-text-video'],
  },
  {
    id: 'vertical',
    name: '竖版',
    icon: 'el-icon-mobile',
    iconClass: 'vertical',
    iconSrc: new URL(
      '@/assets/image/ad-style/feed-vertical-layout-default.svg',
      import.meta.url
    ).href,
    iconSrcHover: new URL(
      '@/assets/image/ad-style/feed-vertical-layout-hover.svg',
      import.meta.url
    ).href,
    templateId: '',
    cpmPrice: 0.0,
    minAspectRatio: '0.5',
    materialAspectRatio: '1.52/1.78/0.55/0.56',
    materialTypes: ['image-text', 'video', 'image-text-video'],
  },
  // {
  //   id: 'horizontal',
  //   name: '横屏',
  //   icon: 'el-icon-monitor',
  //   iconClass: 'horizontal',
  //   iconSrc: new URL('@/assets/image/ad-style/feed-horizontal-layout-default.svg', import.meta.url).href,
  //   iconSrcHover: new URL('@/assets/image/ad-style/feed-horizontal-layout-hover.svg', import.meta.url).href,
  //   templateId: '',
  //   cpmPrice: 0.0,
  //   minAspectRatio: '1.78',
  //   materialAspectRatio: '1.78',
  //   materialTypes: ['image-text', 'video', 'image-text-video'],
  // },
  {
    id: 'left-image-right-text',
    name: '左图右文',
    icon: 'el-icon-tickets',
    iconClass: 'left-image-right-text',
    iconSrc: new URL(
      '@/assets/image/ad-style/feed-image-left-text-right-default.svg',
      import.meta.url
    ).href,
    iconSrcHover: new URL(
      '@/assets/image/ad-style/feed-image-left-text-right-hover.svg',
      import.meta.url
    ).href,
    templateId: '',
    cpmPrice: 0.0,
    minAspectRatio: '2.4',
    materialAspectRatio: '1.52',
    materialTypes: ['image-text', 'image-text-video'],
  },
  {
    id: 'left-text-right-image',
    name: '左文右图',
    icon: 'el-icon-document-copy',
    iconClass: 'left-text-right-image',
    iconSrc: new URL(
      '@/assets/image/ad-style/feed-text-left-image-right-default.svg',
      import.meta.url
    ).href,
    iconSrcHover: new URL(
      '@/assets/image/ad-style/feed-text-left-image-right-hover.svg',
      import.meta.url
    ).href,
    templateId: '',
    cpmPrice: 0.0,
    minAspectRatio: '2.4',
    materialAspectRatio: '1.52',
    materialTypes: ['image-text', 'image-text-video'],
  },
  {
    id: 'three-images',
    name: '三图',
    icon: 'el-icon-picture-outline',
    iconClass: 'three-images',
    iconSrc: new URL(
      '@/assets/image/ad-style/feed-three-images-default.svg',
      import.meta.url
    ).href,
    iconSrcHover: new URL(
      '@/assets/image/ad-style/feed-three-images-hover.svg',
      import.meta.url
    ).href,
    templateId: '',
    cpmPrice: 0.0,
    minAspectRatio: '2',
    materialAspectRatio: '1.52',
    materialTypes: ['image-text', 'image-text-video'],
  },
];

// 当前素材类型对应的模版
const currentTemplates = computed(() => {
  return allTemplates.filter((template) =>
    template.materialTypes.includes(activeMaterialType.value)
  );
});

// 选中的模版
const selectedTemplates = ref<string[]>([]);

// 处理素材类型切换
const handleMaterialTypeChange = (tabName: string) => {
  // 清空当前选择，因为不同素材类型支持的模版不同
  selectedTemplates.value = [];
  emit('update:selectedTemplates', selectedTemplates.value);
  emit('update:materialType', tabName);
};

// 切换模版选择
const toggleTemplate = (templateId: string) => {
  const index = selectedTemplates.value.indexOf(templateId);
  if (index > -1) {
    selectedTemplates.value.splice(index, 1);
  } else {
    selectedTemplates.value.push(templateId);
    // 生成模版ID
    const template = allTemplates.find((t) => t.id === templateId);
    if (template && !template.templateId) {
      template.templateId = generateTemplateId(templateId);
    }
  }
  emit('update:selectedTemplates', selectedTemplates.value);
};

// 生成模版ID
const generateTemplateId = (templateId: string) => {
  const industry = props.appInfo.industry;
  const os = props.appInfo.os;
  const adTypeCode = props.adType;
  const materialTypeCode = activeMaterialType.value.replace('-', '');
  const templateCode = templateId.replace(/-/g, '');

  return `${industry}_${os}_${adTypeCode}_${materialTypeCode}_${templateCode}`;
};

// 复制模版ID
const copyTemplateId = (templateId: string) => {
  if (copyTextExecCommand(templateId)) {
    ElMessage.success('模版ID已复制到剪贴板');
  } else {
    ElMessage.error('复制失败，请手动复制');
  }
};

// 获取选中的模版数据
const getSelectedTemplateData = () => {
  return selectedTemplates.value.map((id) => {
    const template = allTemplates.find((t) => t.id === id);
    return {
      templateId: template?.templateId,
      cpmPrice: template?.cpmPrice || 0.0,
    };
  });
};

// 暴露方法给父组件
defineExpose({
  selectedTemplates,
  activeMaterialType,
  getSelectedTemplateData,
});
</script>

<style scoped lang="scss">
.ad-style-section {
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
    transition: all 0.3s ease;
    background: #ffffff;
    cursor: pointer;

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

  .template-name {
    font-size: 14px;
    font-weight: 500;
    color: #303133;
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
</style>
