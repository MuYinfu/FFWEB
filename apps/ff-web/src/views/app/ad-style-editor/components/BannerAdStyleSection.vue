<template>
  <div class="banner-ad-style-section">
    <!-- 广告样式 -->
    <div class="section ad-style">
      <h3 class="section-title">广告样式</h3>

      <!-- 是否轮播 -->
      <div class="carousel-type">
        <h4 class="subsection-title">是否轮播</h4>
        <el-radio-group
          v-model="carouselType"
          @change="handleCarouselTypeChange"
        >
          <el-radio label="no">否</el-radio>
          <el-radio label="yes">是</el-radio>
        </el-radio-group>
      </div>

      <!-- 广告尺寸 -->
      <div class="ad-sizes">
        <h4 class="subsection-title">广告尺寸</h4>
        <div class="sizes-grid">
          <div
            v-for="size in availableSizes"
            :key="size.id"
            class="size-item"
            :class="{ selected: selectedSizes.includes(size.id) }"
            @click="toggleSize(size.id)"
          >
            <!-- 上部：图标和复选框 -->
            <div class="size-header">
              <div class="size-checkbox" @click.stop>
                <el-checkbox
                  :model-value="selectedSizes.includes(size.id)"
                  @change="toggleSize(size.id)"
                />
              </div>
              <div class="size-preview">
                <div 
                  class="size-icon" 
                  :style="{ width: size.iconWidth + 'px', height: size.iconHeight + 'px' }"
                >
                </div>
                <div class="size-name">{{ size.name }}</div>
              </div>
            </div>

            <!-- 尺寸详情 -->
            <div class="size-details">
              <div class="template-id">
                <span class="label">模版ID：</span>
                <template v-if="size.templateId">
                  <el-popover
                    placement="top"
                    :width="200"
                    trigger="hover"
                    :content="size.templateId"
                  >
                    <template #reference>
                      <span class="id-text">{{ size.templateId }}</span>
                    </template>
                  </el-popover>
                </template>
                <span v-else class="id-text">-</span>
                <el-button
                  link
                  size="small"
                  @click.stop="copyTemplateId(size.templateId)"
                  class="copy-btn"
                >
                  复制
                </el-button>
              </div>

              <div class="cpm-price" @click.stop>
                <span class="label">CPM底价：</span>
                <el-input-number
                  :model-value="sizePrices[size.id] || 0"
                  @update:model-value="updateSizePrice(size.id, $event)"
                  :min="0"
                  :precision="2"
                  :step="0.01"
                  size="small"
                  class="price-input"
                  @click.stop
                />
                <span class="unit">元</span>
              </div>

              <div class="size-specs">
                <div class="spec-item">
                  <span class="spec-label">素材大小：</span>
                  <span class="spec-value">{{ size.materialSize }}</span>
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
    default: 'banner',
  },
});

const emit = defineEmits(['update:selected-sizes', 'update:carousel-type']);

// 是否轮播
const carouselType = ref('no');

// 选中的尺寸
const selectedSizes = ref([]);

// 尺寸价格
const sizePrices = ref({});

// 计算图标尺寸
const calculateIconSize = (width, height) => {
  const maxWidth = 80;
  const maxHeight = 40;
  const ratio = width / height;

  let iconWidth, iconHeight;

  if (ratio > maxWidth / maxHeight) {
    // 宽度为主导
    iconWidth = maxWidth;
    iconHeight = maxWidth / ratio;
  } else {
    // 高度为主导
    iconHeight = maxHeight;
    iconWidth = maxHeight * ratio;
  }

  return {
    width: Math.round(iconWidth),
    height: Math.round(iconHeight),
  };
};

// 广告尺寸定义
const availableSizes = computed(() => {
  const sizes = [
    {
      id: 'size_300x150',
      name: '300*150dp/pt',
      display: '300×150',
      materialSize: '300*150dp/pt',
      width: 300,
      height: 150,
    },
    {
      id: 'size_300x200',
      name: '300*200dp/pt',
      display: '300×200',
      materialSize: '300*200dp/pt',
      width: 300,
      height: 200,
    },
    {
      id: 'size_300x250',
      name: '300*250dp/pt',
      display: '300×250',
      materialSize: '300*250dp/pt',
      width: 300,
      height: 250,
    },
    {
      id: 'size_300x130',
      name: '300*130dp/pt',
      display: '300×130',
      materialSize: '300*130dp/pt',
      width: 300,
      height: 130,
    },
    {
      id: 'size_300x45',
      name: '300*45dp/pt',
      display: '300×45',
      materialSize: '300*45dp/pt',
      width: 300,
      height: 45,
    },
    {
      id: 'size_300x75',
      name: '300*75dp/pt',
      display: '300×75',
      materialSize: '300*75dp/pt',
      width: 300,
      height: 75,
    },
    {
      id: 'size_300x50',
      name: '300*50dp/pt',
      display: '300×50',
      materialSize: '300*50dp/pt',
      width: 300,
      height: 50,
    },
    {
      id: 'size_345x194',
      name: '345*195dp/pt',
      display: '345×194',
      materialSize: '345*195dp/pt',
      width: 345,
      height: 194,
    },
  ];

  return sizes.map((size) => {
    const iconSize = calculateIconSize(size.width, size.height);
    return {
      ...size,
      templateId: generateTemplateId(size.id),
      iconWidth: iconSize.width,
      iconHeight: iconSize.height,
    };
  });
});

// 生成模版ID
const generateTemplateId = (sizeId) => {
  const industry = props.appInfo?.industry || 'unknown';
  const os = props.appInfo?.os || 'unknown';
  const adType = props.adType || 'banner';
  const carouselTypeStr = carouselType.value || 'no';
  const sizeStr = sizeId.replace('size_', '').replace('x', '_');

  return `${industry}_${os}_${adType}_${carouselTypeStr}_${sizeStr}_${Date.now()}`;
};

// 切换尺寸选择
const toggleSize = (sizeId) => {
  const index = selectedSizes.value.indexOf(sizeId);
  if (index > -1) {
    selectedSizes.value.splice(index, 1);
    // 移除对应的价格
    delete sizePrices.value[sizeId];
  } else {
    selectedSizes.value.push(sizeId);
    // 设置默认价格
    if (!sizePrices.value[sizeId]) {
      sizePrices.value[sizeId] = '0.00';
    }
  }

  emitUpdates();
};

// 更新尺寸价格
const updateSizePrice = (sizeId, price) => {
  // 确保价格格式正确
  const numPrice = parseFloat(price);
  if (!isNaN(numPrice) && numPrice >= 0) {
    sizePrices.value[sizeId] = numPrice.toFixed(2);
  } else if (price === '' || price === null || price === undefined) {
    sizePrices.value[sizeId] = '0.00';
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
  emit('update:selected-sizes', {
    selectedSizes: selectedSizes.value,
    sizePrices: sizePrices.value,
    carouselType: carouselType.value,
  });
  emit('update:carousel-type', carouselType.value);
};

// 处理轮播类型变化
const handleCarouselTypeChange = (type) => {
  carouselType.value = type;
  // 清空选中的尺寸和价格
  selectedSizes.value = [];
  sizePrices.value = {};
  emitUpdates();
};

// 监听轮播类型变化
watch(carouselType, () => {
  // 清空选中的尺寸和价格
  selectedSizes.value = [];
  sizePrices.value = {};
  emitUpdates();
});

// 获取选中的尺寸数据（供父组件调用）
const getSelectedSizeData = () => {
  const selectedData = selectedSizes.value.map((sizeId) => {
    const size = availableSizes.value.find((s) => s.id === sizeId);
    return {
      templateId: size?.templateId,
      sizeName: size?.name,
      materialSize: size?.materialSize,
      cpmPrice: sizePrices.value[sizeId] || '0.00',
      carouselType: carouselType.value,
    };
  });

  return {
    carouselType: carouselType.value,
    selectedSizes: selectedData,
    hasSelectedSizes: selectedSizes.value.length > 0,
  };
};

// 暴露方法给父组件
defineExpose({
  getSelectedSizeData,
});
</script>

<style lang="scss" scoped>
.banner-ad-style-section {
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

  .carousel-type {
    margin-bottom: 24px;
  }

  .carousel-type :deep(.el-radio-group) {
    display: flex;
    gap: 16px;
  }

  .carousel-type :deep(.el-radio) {
    margin-right: 0;
  }

  .ad-sizes {
    .sizes-grid {
      display: grid;
      grid-template-columns: repeat(auto-fill, minmax(280px, 1fr));
      gap: 16px;
      margin-bottom: 16px;
    }

    .size-item {
      position: relative;
      border: 2px solid #e4e7ed;
      border-radius: 8px;
      padding: 16px;
      cursor: pointer;
      transition: all 0.3s ease;
      background: #ffffff;
      display: flex;
      flex-direction: column;
      min-height: 200px;

      &:hover {
        border-color: #409eff;
        box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);

        .size-preview .size-icon {
          background: #409eff !important;
          color: #ffffff !important;
        }
      }

      &.selected {
        border-color: #409eff;
        background: #f0f9ff;
        box-shadow: 0 2px 8px rgba(64, 158, 255, 0.3);

        .size-preview .size-icon {
          background: #409eff !important;
          color: #ffffff !important;
        }
      }

      .size-header {
        position: relative;
        flex-shrink: 0;
        margin-bottom: 16px;

        .size-checkbox {
          position: absolute;
          top: 0;
          right: 0;
          z-index: 10;
        }
      }

      .size-preview {
        text-align: center;

        .size-icon {
          margin: 0 auto 8px;
          border-radius: 4px;
          display: flex;
          align-items: center;
          justify-content: center;
          background: #e4e7ed;
          color: #909399;
          transition: all 0.3s ease;

          .size-display {
            font-size: 10px;
            font-weight: 500;
          }
        }

        .size-name {
          font-size: 14px;
          font-weight: 500;
          color: #303133;
        }
      }

      .size-details {
        flex: 1;
        display: flex;
        flex-direction: column;
        justify-content: flex-end;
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

        .size-specs {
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
}
</style>
