<template>
  <div class="brand-config-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">品牌配置</h2>
    </div>

    <div class="config-content">
      <!-- 配置区 -->
      <div class="config-section">
        <div class="config-form">
          <!-- 品牌名称 -->
          <div class="form-item">
            <label class="form-label">品牌名称</label>
            <el-input
              v-model="formData.name"
              placeholder="请输入品牌名称"
              maxlength="10"
              show-word-limit
              class="form-input"
            />
          </div>

          <!-- 品牌行业 -->
          <div class="form-item">
            <label class="form-label">品牌行业</label>
            <el-select
              v-model="formData.industry"
              placeholder="请选择品牌行业"
              class="form-input"
            >
              <el-option
                v-for="(label, value) in BrandIndustryMap"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </div>

          <!-- 曝光频控 -->
          <div class="form-item">
            <label class="form-label">曝光频控</label>
            <el-select
              v-model="formData.exposureFrequency"
              placeholder="请选择曝光频控"
              class="form-input"
            >
              <el-option label="1次/天/用户" :value="1" />
              <el-option label="3次/天/用户" :value="3" />
              <el-option label="5次/天/用户" :value="5" />
              <el-option label="10次/天/用户" :value="10" />
              <el-option label="不限" :value="0" />
            </el-select>
          </div>

          <!-- 品牌logo -->
          <div class="form-item">
            <label class="form-label">品牌logo</label>
            <div class="logo-upload-container">
              <el-upload
                ref="uploadRef"
                class="logo-uploader"
                :show-file-list="false"
                :before-upload="beforeUpload"
                :on-success="handleUploadSuccess"
                :on-remove="handleRemove"
                action="#"
                :auto-upload="false"
                accept=".png,.gif,.webp,.svg"
              >
                <div v-if="logoPreview" class="logo-preview">
                  <img :src="logoPreview" alt="品牌logo" />
                  <div class="logo-overlay">
                    <el-icon><Edit /></el-icon>
                  </div>
                </div>
                <div v-else class="logo-placeholder">
                  <el-icon class="upload-icon"><Upload /></el-icon>
                  <div class="upload-text">点击上传logo</div>
                </div>
              </el-upload>
              <div class="upload-tips">
                <p>支持PNG、GIF、WebP、SVG格式</p>
                <p>图片尺寸：500*500px</p>
                <p>图片大小：≤500KB</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 效果预览 -->
      <div class="preview-section">
        <div class="preview-header">
          <h3 class="preview-title">效果预览</h3>
        </div>
        <div class="preview-content">
          <div class="preview-container">
            <div class="preview-phone">
              <div class="phone-header">
                <div class="status-bar">
                  <span class="time">9:41</span>
                  <div class="signal-icons">
                    <span class="signal"></span>
                    <span class="wifi"></span>
                    <span class="battery"></span>
                  </div>
                </div>
              </div>
              <div class="phone-content">
                <div class="ad-preview" v-if="formData.name || logoPreview">
                  <div class="brand-card">
                    <div class="brand-logo" v-if="logoPreview">
                      <img :src="logoPreview" :alt="formData.name" />
                    </div>
                    <div class="brand-info">
                      <div class="brand-name">
                        {{ formData.name || '品牌名称' }}
                      </div>
                      <div class="brand-industry">
                        {{ getBrandIndustryLabel() }}
                      </div>
                    </div>
                    <div class="ad-tag">广告</div>
                  </div>
                </div>
                <div v-else class="preview-placeholder">
                  <el-icon><Picture /></el-icon>
                  <p>请填写品牌信息查看预览效果</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部操作按钮 -->
    <div class="footer-actions">
      <el-button @click="handleCancel">取消</el-button>
      <el-button type="primary" @click="handleConfirm" :disabled="!isFormValid">
        确认
      </el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Upload, Picture, Edit } from '@element-plus/icons-vue';
import type { UploadProps, UploadFile } from 'element-plus';
import {
  BrandIndustry,
  BrandIndustryMap,
  // type ExposureFrequency,
} from '@/types/brand';

const router = useRouter();

// 表单数据
const formData = reactive({
  name: '',
  industry: '' as BrandIndustry | '',
  exposureFrequency: 0, // 0表示不限，其他数字表示每日次数
  logo: '',
});

// 行业选项
// const industryOptions = Object.entries(BrandIndustryMap).map(([value, label]) => ({
//   label,
//   value: value as BrandIndustry
// }))

// 上传相关
const uploadRef = ref();
const logoPreview = ref('');

// 文件上传前的校验
const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  // 检查文件格式
  const allowedTypes = [
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
  ];
  if (!allowedTypes.includes(file.type)) {
    ElMessage.error('只支持PNG、GIF、WebP、SVG格式的图片');
    return false;
  }

  // 检查文件大小
  const maxSize = 500 * 1024; // 500KB
  if (file.size > maxSize) {
    ElMessage.error('图片大小不能超过500KB');
    return false;
  }

  return true;
};

// 文件上传成功
const handleUploadSuccess = (file: UploadFile) => {
  if (file.raw) {
    const reader = new FileReader();
    reader.onload = (e) => {
      logoPreview.value = e.target?.result as string;
      formData.logo = logoPreview.value;
    };
    reader.readAsDataURL(file.raw);
  }
};

// 删除上传的文件
const handleRemove = () => {
  logoPreview.value = '';
  formData.logo = '';
};

// 表单验证
const validateForm = () => {
  if (!formData.name.trim()) {
    ElMessage.error('请输入品牌名称');
    return false;
  }

  if (formData.name.length > 10) {
    ElMessage.error('品牌名称最多支持10个汉字');
    return false;
  }

  if (!formData.industry) {
    ElMessage.error('请选择品牌行业');
    return false;
  }

  if (
    formData.exposureFrequency === undefined ||
    formData.exposureFrequency === null
  ) {
    ElMessage.error('请选择曝光频控');
    return false;
  }

  if (!formData.logo) {
    ElMessage.error('请上传品牌logo');
    return false;
  }

  return true;
};

// 确认创建
const handleConfirm = async () => {
  if (!validateForm()) return;

  try {
    // 构建曝光频控对象
    // const exposureFrequency: ExposureFrequency = {
    //   type: 'daily',
    //   limit: formData.exposureFrequency,
    // };

    // const brandData = {
    //   name: formData.name,
    //   industry: formData.industry as BrandIndustry,
    //   logo: formData.logo,
    //   exposureFrequency,
    // };

    // 这里应该调用API创建品牌
    // await createBrand(brandData)

    ElMessage.success('品牌创建成功');
    router.push('/brand-advertising/brand-list');
  } catch (error) {
    ElMessage.error('品牌创建失败');
  }
};

// 取消操作
const handleCancel = () => {
  ElMessageBox.confirm('确定要取消吗？未保存的数据将丢失', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      router.push('/brand-advertising/brand-list');
    })
    .catch(() => {
      // 用户取消
    });
};

// 获取品牌行业标签
const getBrandIndustryLabel = () => {
  return formData.industry ? BrandIndustryMap[formData.industry] : '行业';
};

// 表单验证状态
const isFormValid = computed(() => {
  return (
    formData.name.trim() &&
    formData.industry &&
    formData.exposureFrequency !== undefined &&
    formData.logo
  );
});
</script>

<style scoped lang="scss">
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

.brand-config-container {
  background: $bg-white;
  border-radius: $border-radius-xs;
  overflow: hidden;
  display: flex;
  flex-direction: column;
}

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
}

.config-section {
  flex: 1;
  background: $bg-white;
  border-radius: $border-radius-xs;
  padding: 24px;
  @include card-shadow;

  .config-form {
    .form-item {
      margin-bottom: 24px;

      .form-label {
        display: block;
        margin-bottom: 8px;
        font-weight: 500;
        color: $text-dark;
        font-size: $font-size-medium;
      }

      .form-control {
        .form-input {
          width: 100%;
        }
      }
    }

    .logo-upload-container {
      @include display-flex;
      gap: $spacing-medium;

      .logo-uploader {
        .logo-preview {
          position: relative;
          width: 120px;
          height: 120px;
          border-radius: $border-radius-small;
          overflow: hidden;
          border: 2px dashed $border-color;
          cursor: pointer;

          &:hover .logo-overlay {
            opacity: 1;
          }

          img {
            width: 100%;
            height: 100%;
            object-fit: cover;
          }

          .logo-overlay {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            background: rgba(0, 0, 0, 0.5);
            @include display-flex;
            align-items: center;
            justify-content: center;
            opacity: 0;
            transition: opacity 0.3s;

            .el-icon {
              color: $bg-white;
              font-size: 24px;
            }
          }
        }

        .logo-placeholder {
          width: 120px;
          height: 120px;
          border: 2px dashed $border-color;
          border-radius: $border-radius-small;
          @include display-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          cursor: pointer;
          transition: border-color 0.3s;

          &:hover {
            border-color: $primary-color;
          }

          .upload-icon {
            font-size: 32px;
            color: $text-light;
            margin-bottom: $spacing-small;
          }

          .upload-text {
            font-size: 12px;
            color: $text-medium;
          }
        }
      }

      .upload-tips {
        flex: 1;

        p {
          font-size: 12px;
          color: $text-medium;
          margin: 0 0 4px 0;
          line-height: 1.4;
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

  .preview-header {
    padding: 20px 24px;
    border-bottom: 1px solid $border-color;

    .preview-title {
      font-size: $font-size-large;
      font-weight: 600;
      color: $text-dark;
      margin: 0;
    }
  }

  .preview-content {
    padding: 24px;
  }

  .preview-container {
    @include display-flex;
    justify-content: center;

    .preview-phone {
      width: 280px;
      height: 500px;
      background: #000;
      border-radius: 20px;
      padding: 8px;
      position: relative;

      .phone-header {
        background: $bg-white;
        border-radius: 12px 12px 0 0;
        padding: 8px 16px;

        .status-bar {
          @include display-flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          font-weight: 600;

          .time {
            color: $text-dark;
          }

          .signal-icons {
            @include display-flex;
            gap: 4px;

            .signal,
            .wifi,
            .battery {
              width: 16px;
              height: 10px;
              background: $text-dark;
              border-radius: 2px;
            }
          }
        }
      }

      .phone-content {
        background: $bg-light;
        height: calc(100% - 40px);
        border-radius: 0 0 12px 12px;
        padding: $spacing-medium;
        overflow: hidden;

        .ad-preview {
          .brand-card {
            background: $bg-white;
            border-radius: $border-radius-small;
            padding: $spacing-medium;
            @include card-shadow;
            @include display-flex;
            align-items: center;
            gap: $spacing-small;
            position: relative;

            .brand-logo {
              width: 48px;
              height: 48px;
              border-radius: $border-radius-tiny;
              overflow: hidden;
              flex-shrink: 0;

              img {
                width: 100%;
                height: 100%;
                object-fit: cover;
              }
            }

            .brand-info {
              flex: 1;

              .brand-name {
                font-size: 14px;
                font-weight: 600;
                color: $text-dark;
                margin-bottom: 2px;
              }

              .brand-industry {
                font-size: 12px;
                color: $text-medium;
              }
            }

            .ad-tag {
              position: absolute;
              top: 8px;
              right: 8px;
              background: $color-warning;
              color: $bg-white;
              font-size: 10px;
              padding: 2px 6px;
              border-radius: 2px;
            }
          }
        }

        .preview-placeholder {
          height: 100%;
          @include display-flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: $text-light;

          .el-icon {
            font-size: 48px;
            margin-bottom: $spacing-small;
          }

          p {
            font-size: 12px;
            margin: 0;
          }
        }
      }
    }
  }
}

.footer-actions {
  @include area-padding;
  background: $bg-white;
  display: flex;
  justify-content: center;
  gap: 16px;
  border-top: 1px solid $border-color-app;
}
</style>
