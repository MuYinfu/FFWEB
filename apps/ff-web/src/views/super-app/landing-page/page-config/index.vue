<template>
  <div class="page-config-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">页面配置</h2>
    </div>

    <div class="config-content">
      <!-- 配置区 -->
      <div class="config-section">
        <div class="config-form">
          <div class="form-item">
            <label class="form-label">推荐栏目</label>
            <div class="form-control">
              <el-select
                v-model="configForm.columnId"
                placeholder="请选择栏目"
                class="form-select"
              >
                <el-option
                  v-for="column in columnOptions"
                  :key="column.id"
                  :label="column.name"
                  :value="column.id"
                />
              </el-select>
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">栏目名称</label>
            <div class="form-control">
              <el-input
                v-model="configForm.columnName"
                placeholder="请输入栏目名称"
                maxlength="2"
                show-word-limit
                @blur="validateColumnName"
              />
              <div v-if="columnNameError" class="error-message">
                {{ columnNameError }}
              </div>
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">栏目排序</label>
            <div class="form-control">
              <el-input-number
                v-model="configForm.columnSort"
                :min="1"
                :max="999"
                placeholder="请输入排序"
                @change="validateColumnSort"
              />
              <div v-if="columnSortError" class="error-message">
                {{ columnSortError }}
              </div>
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">品牌名称</label>
            <div class="form-control">
              <el-input
                v-model="configForm.brandName"
                placeholder="请输入品牌名称"
                maxlength="50"
                show-word-limit
              />
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">品牌排序</label>
            <div class="form-control">
              <el-input-number
                v-model="configForm.brandSort"
                :min="1"
                :max="999"
                placeholder="请输入排序"
              />
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">上线时间</label>
            <div class="form-control">
              <div class="time-range">
                <el-date-picker
                  v-model="configForm.startTime"
                  type="datetime"
                  placeholder="开始时间"
                  format="YYYY-MM-DD HH:mm:ss"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  :disabled-date="disabledStartDate"
                  @change="validateTimeRange"
                />
                <span class="time-separator">至</span>
                <el-date-picker
                  v-model="configForm.endTime"
                  type="datetime"
                  placeholder="结束时间"
                  format="YYYY-MM-DD HH:mm:ss"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  :disabled-date="disabledEndDate"
                  @change="validateTimeRange"
                />
              </div>
              <div v-if="timeRangeError" class="error-message">
                {{ timeRangeError }}
              </div>
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">标题文案</label>
            <div class="form-control">
              <el-input
                v-model="configForm.titleText"
                placeholder="请输入标题文案"
                maxlength="100"
                show-word-limit
              />
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">按钮文案</label>
            <div class="form-control">
              <el-input
                v-model="configForm.buttonText"
                placeholder="请输入按钮文案"
                maxlength="20"
                show-word-limit
              />
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">品牌图片</label>
            <div class="form-control">
              <el-upload
                class="image-uploader"
                action="#"
                :show-file-list="false"
                :before-upload="beforeImageUpload"
                :on-success="handleImageSuccess"
              >
                <img
                  v-if="configForm.brandImage"
                  :src="configForm.brandImage"
                  class="uploaded-image"
                />
                <el-icon v-else class="image-uploader-icon"><Plus /></el-icon>
              </el-upload>
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">跳转链接</label>
            <div class="form-control">
              <el-input
                v-model="configForm.jumpUrl"
                placeholder="请输入跳转链接"
                type="url"
              />
            </div>
          </div>

          <div class="form-item">
            <label class="form-label">页面链接</label>
            <div class="form-control">
              <el-input
                v-model="configForm.pageUrl"
                placeholder="请输入页面链接"
                type="url"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 预览区 -->
      <div class="preview-section">
        <div class="preview-header">
          <h3 class="preview-title">效果预览</h3>
        </div>
        <div class="preview-content">
          <!-- H5预览页面 -->
          <div class="h5-preview">
            <div class="h5-header">
              <div class="h5-title">超级APP</div>
            </div>
            <div class="h5-body">
              <div class="brand-card">
                <div class="brand-image">
                  <img
                    v-if="configForm.brandImage"
                    :src="configForm.brandImage"
                    alt="品牌图片"
                  />
                  <div v-else class="image-placeholder">品牌图片</div>
                </div>
                <div class="brand-info">
                  <div class="brand-title">
                    {{ configForm.titleText || '标题文案' }}
                  </div>
                  <div class="brand-button">
                    {{ configForm.buttonText || '按钮文案' }}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 操作按钮 -->
    <div class="action-section">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm" :disabled="!isFormValid">
        确认
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 栏目选项
const columnOptions = ref([
  { id: '1', name: '推荐' },
  { id: '2', name: '热门' },
  { id: '3', name: '新品' },
]);

// 配置表单
const configForm = reactive({
  columnId: '',
  columnName: '',
  columnSort: 1,
  brandName: '',
  brandSort: 1,
  startTime: '',
  endTime: '',
  titleText: '',
  buttonText: '',
  brandImage: '',
  jumpUrl: '',
  pageUrl: '',
});

// 错误状态
const columnNameError = ref('');
const columnSortError = ref('');
const timeRangeError = ref('');

// 模拟线上栏目数据（实际项目中应从API获取）
const onlineColumns = ref([
  { name: '推荐', sort: 1 },
  { name: '热门', sort: 2 },
  { name: '新品', sort: 3 },
]);

// 校验栏目名称
const validateColumnName = () => {
  columnNameError.value = '';
  if (configForm.columnName) {
    const exists = onlineColumns.value.some(col => col.name === configForm.columnName);
    if (exists) {
      columnNameError.value = '栏目名称已存在，请确认';
    }
  }
};

// 校验栏目排序
const validateColumnSort = () => {
  columnSortError.value = '';
  if (configForm.columnSort) {
    // 确保排序值不超过999
    if (configForm.columnSort > 999) {
      configForm.columnSort = 999;
    }
    const exists = onlineColumns.value.some(col => col.sort === configForm.columnSort);
    if (exists) {
      columnSortError.value = '该排序已有其他栏目，请确认';
    }
  }
};

// 禁用开始时间（不能早于当前时间）
const disabledStartDate = (time: Date) => {
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000;
};

// 禁用结束时间（不能早于开始时间）
const disabledEndDate = (time: Date) => {
  if (!configForm.startTime) {
    return time.getTime() < Date.now() - 24 * 60 * 60 * 1000;
  }
  return time.getTime() < new Date(configForm.startTime).getTime();
};

// 校验时间范围
const validateTimeRange = () => {
  timeRangeError.value = '';
  if (configForm.startTime && configForm.endTime) {
    const startTime = new Date(configForm.startTime);
    const endTime = new Date(configForm.endTime);
    if (startTime >= endTime) {
      timeRangeError.value = '结束时间不能早于或等于开始时间';
    }
  }
};

// 图片上传前验证
const beforeImageUpload = (file: File) => {
  const isJPG = file.type === 'image/jpeg' || file.type === 'image/png';
  const isLt2M = file.size / 1024 / 1024 < 2;

  if (!isJPG) {
    ElMessage.error('上传图片只能是 JPG/PNG 格式!');
  }
  if (!isLt2M) {
    ElMessage.error('上传图片大小不能超过 2MB!');
  }
  return isJPG && isLt2M;
};

// 图片上传成功
const handleImageSuccess = (
  _response: { url: string },
  file: { raw: File }
) => {
  configForm.brandImage = URL.createObjectURL(file.raw);
};

// 取消操作
const handleCancel = () => {
  router.back();
};

// 表单验证状态
const isFormValid = computed(() => {
  return (
    configForm.columnId &&
    configForm.columnName &&
    configForm.columnSort &&
    configForm.brandName &&
    configForm.startTime &&
    configForm.endTime &&
    new Date(configForm.startTime) < new Date(configForm.endTime) &&
    !columnNameError.value &&
    !columnSortError.value &&
    !timeRangeError.value
  );
});

// 确认操作
const handleConfirm = () => {
  if (!isFormValid.value) {
    ElMessage.warning('请完善所有必填信息');
    return;
  }

  // 实际项目中这里会调用API保存数据
  ElMessage.success('保存成功');
  router.push('/super-app/landing-page/page-list');
};
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

// 页面特定混合器
@mixin area-padding($padding: 16px 24px) {
  padding: $padding;
}

@mixin border-bottom {
  border-bottom: 1px solid $border-color-app;
}

@mixin card-shadow {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-config-container {
  background: $bg-white;
  border-radius: $border-radius-xs;
  overflow: hidden;
  height: 100%;
  display: flex;
  flex-direction: column;

  .page-header {
    @include area-padding;
    @include border-bottom;
    background: $bg-white;

    .page-title {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: $text-dark;
    }
  }

  .config-content {
    flex: 1;
    display: flex;
    gap: 24px;
    padding: 24px;
    background: $bg-white;

    .config-section {
      flex: 1;
      background: $bg-white;
      border-radius: $border-radius-xs;
      @include card-shadow;
      padding: 24px;

      .config-form {
        .form-item {
          margin-bottom: 24px;

          .form-label {
            display: block;
            margin-bottom: 8px;
            font-weight: 500;
            color: $text-dark;
            font-size: 14px;
          }

          .form-control {
              .form-select {
                width: 100%;
              }

              .error-message {
                color: $color-danger;
                font-size: 12px;
                margin-top: 4px;
                line-height: 1.4;
              }

              .time-range {
                display: flex;
                align-items: center;
                gap: 12px;

                .time-separator {
                  color: $text-secondary;
                  font-size: 14px;
                }

                .el-date-editor {
                  flex: 1;
                }
              }

            .image-uploader {
              .uploaded-image {
                width: 100px;
                height: 100px;
                object-fit: cover;
                border-radius: $border-radius-xs;
              }

              .image-uploader-icon {
                font-size: 28px;
                color: $text-secondary;
                width: 100px;
                height: 100px;
                border: 2px dashed $border-color-app;
                border-radius: $border-radius-xs;
                display: flex;
                align-items: center;
                justify-content: center;
                cursor: pointer;
                transition: all 0.3s;

                &:hover {
                  border-color: $primary-color;
                  color: $primary-color;
                }
              }
            }
          }
        }
      }
    }

    .preview-section {
      width: 400px;
      background: $bg-white;
      border-radius: $border-radius-xs;
      @include card-shadow;
      padding: 24px;

      .preview-header {
        margin-bottom: 16px;

        .preview-title {
          margin: 0;
          font-size: 16px;
          font-weight: 600;
          color: $text-dark;
        }
      }

      .preview-content {
        .h5-preview {
          border-radius: $border-radius-xs;
          @include card-shadow;
          overflow: hidden;
          background: $bg-lighter;
          height: 500px;
          position: relative;

          .h5-header {
            background: $primary-color;
            color: white;
            padding: 12px 16px;
            text-align: center;
            font-weight: 600;

            .h5-title {
              font-size: 16px;
            }
          }

          .h5-body {
            padding: 16px;

            .brand-card {
              background: $bg-white;
              border-radius: $border-radius-xs;
              padding: 16px;
              @include card-shadow;
              display: flex;
              align-items: center;
              gap: 12px;

              .brand-image {
                width: 60px;
                height: 60px;
                border-radius: $border-radius-xs;
                overflow: hidden;
                flex-shrink: 0;

                img {
                  width: 100%;
                  height: 100%;
                  object-fit: cover;
                }

                .image-placeholder {
                  width: 100%;
                  height: 100%;
                  background: $bg-lighter;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  font-size: 12px;
                  color: $text-secondary;
                }
              }

              .brand-info {
                flex: 1;

                .brand-title {
                  font-size: 14px;
                  font-weight: 500;
                  color: $text-dark;
                  margin-bottom: 8px;
                }

                .brand-button {
                  background: $primary-color;
                  color: white;
                  padding: 4px 12px;
                  border-radius: 12px;
                  font-size: 12px;
                  display: inline-block;
                }
              }
            }
          }
        }
      }
    }
  }

  .action-section {
    @include area-padding;
    @include border-bottom;
    background: $bg-white;
    display: flex;
    justify-content: center;
    gap: 16px;
    border-top: 1px solid $border-color-app;
    border-bottom: none;
  }
}

// 响应式设计
@include tablet {
  .page-config-container {
    .page-header {
      @include area-padding(12px 20px);
    }

    .config-content {
      flex-direction: column;
      gap: 16px;
      padding: 12px 20px;
    }

    .preview-section {
      width: 100%;
    }

    .action-section {
      @include area-padding(12px 20px);
    }
  }
}

@include mobile {
  .page-config-container {
    .page-header {
      @include area-padding(12px 16px);
    }

    .config-content {
      padding: 12px 16px;
      flex-direction: column;
      gap: 12px;
    }

    .config-section,
    .preview-section {
      padding: 16px;
    }

    .preview-section {
      .h5-preview {
        height: 400px;
      }
    }

    .action-section {
      @include area-padding(12px 16px);
    }
  }
}

@include small-mobile {
  .page-config-container {
    .page-header {
      @include area-padding(8px 12px);
    }

    .config-content {
      padding: 8px 12px;
    }

    .config-section,
    .preview-section {
      padding: 12px;
    }

    .action-section {
      @include area-padding(8px 12px);
    }
  }
}
</style>
