<template>
  <div class="ad-config-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">广告配置</h2>
    </div>

    <div class="config-content">
      <!-- 配置区 -->
      <div class="config-section">
        <div class="config-form">
          <!-- 品牌名称 -->
          <div class="form-item">
            <label class="form-label">品牌名称</label>
            <el-select
              v-model="formData.brandId"
              placeholder="请选择品牌"
              class="form-input"
              @change="handleBrandChange"
            >
              <el-option
                v-for="brand in brandList"
                :key="brand.id"
                :label="brand.name"
                :value="brand.id"
              />
            </el-select>
          </div>

          <!-- 品牌行业 -->
          <div class="form-item">
            <label class="form-label">品牌行业</label>
            <el-input
              v-model="selectedBrandIndustry"
              placeholder="跟随品牌名称选择后自动展示"
              class="form-input"
              readonly
            />
          </div>

          <!-- 广告标题 -->
          <div class="form-item">
            <label class="form-label">广告标题</label>
            <el-input
              v-model="formData.title"
              placeholder="请输入广告标题"
              maxlength="10"
              show-word-limit
              class="form-input"
            />
          </div>

          <!-- 广告文案 -->
          <div class="form-item">
            <label class="form-label">广告文案</label>
            <el-input
              v-model="formData.content"
              placeholder="请输入广告文案"
              maxlength="10"
              show-word-limit
              class="form-input"
            />
          </div>

          <!-- 活动 -->
          <div class="form-item">
            <label class="form-label">活动</label>
            <el-select
              v-model="formData.activity"
              placeholder="请选择活动"
              class="form-input"
            >
              <el-option label="是" :value="ActivityType.YES" />
              <el-option label="否" :value="ActivityType.NO" />
            </el-select>
          </div>

          <!-- 资源位置 -->
          <div class="form-item">
            <label class="form-label">资源位置</label>
            <el-select
              v-model="formData.position"
              placeholder="请选择资源位置"
              class="form-input"
            >
              <el-option
                v-for="(label, value) in AdPositionMap"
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
              v-model="formData.exposureControl.limit"
              placeholder="请选择曝光频控"
              class="form-input"
            >
              <el-option label="5次/天/用户" :value="5" />
              <el-option label="8次/天/用户" :value="8" />
              <el-option label="10次/天/用户" :value="10" />
              <el-option label="不限" :value="0" />
            </el-select>
          </div>

          <!-- 同行频控 -->
          <div class="form-item">
            <label class="form-label">同行频控</label>
            <el-select
              v-model="formData.competitorControl.limit"
              placeholder="请选择同行频控"
              class="form-input"
            >
              <el-option label="3个广告位" :value="3" />
              <el-option label="5个广告位" :value="5" />
              <el-option label="10个广告位" :value="10" />
              <el-option label="不限" :value="0" />
            </el-select>
          </div>

          <!-- 投放日期 -->
          <div class="form-item">
            <label class="form-label">投放日期</label>
            <div class="date-range-container">
              <el-date-picker
                v-model="formData.startTime"
                type="datetime"
                placeholder="开始时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm:ss"
                class="date-picker"
              />
              <span class="date-separator">至</span>
              <el-date-picker
                v-model="formData.endTime"
                type="datetime"
                placeholder="结束时间"
                format="YYYY-MM-DD HH:mm"
                value-format="YYYY-MM-DD HH:mm:ss"
                class="date-picker"
              />
            </div>
          </div>

          <!-- 地域定向 -->
          <div class="form-item">
            <label class="form-label">地域定向</label>
            <el-radio-group
              v-model="formData.regionTarget.type"
              class="region-radio-group"
            >
              <el-radio value="unlimited">不限</el-radio>
              <el-radio value="region">按行政区域划分</el-radio>
            </el-radio-group>

            <!-- 地域选择区域 -->
            <div
              v-if="formData.regionTarget.type === 'region'"
              class="region-selection"
            >
              <CascadeSelector
                v-model="selectedRegions"
                :data="regionData"
                :multiple="true"
                @change="handleRegionChange"
              />
            </div>
          </div>

          <!-- 优先级 -->
          <div class="form-item">
            <label class="form-label">优先级</label>
            <el-select
              v-model="formData.priority"
              placeholder="请选择优先级"
              class="form-input"
            >
              <el-option
                v-for="level in priorityLevels"
                :key="level"
                :label="`${level}级`"
                :value="level"
              />
            </el-select>
          </div>

          <!-- 设备类型 -->
          <div class="form-item">
            <label class="form-label">设备类型</label>
            <el-select
              v-model="formData.deviceType"
              placeholder="请选择设备类型"
              class="form-input"
            >
              <el-option label="iOS" :value="DeviceType.IOS" />
              <el-option label="android" :value="DeviceType.ANDROID" />
              <el-option label="H5" value="H5" />
              <el-option label="不限" value="unlimited" />
            </el-select>
          </div>

          <!-- 广告类型 -->
          <div class="form-item">
            <label class="form-label">广告类型</label>
            <el-select
              v-model="formData.adType"
              placeholder="请选择广告类型"
              class="form-input"
            >
              <el-option
                v-for="(label, value) in AdTypeMap"
                :key="value"
                :label="label"
                :value="value"
              />
            </el-select>
          </div>

          <!-- 跳转链接 -->
          <div class="form-item">
            <label class="form-label">跳转链接</label>
            <el-input
              v-model="formData.jumpUrl"
              placeholder="请输入跳转链接"
              maxlength="200"
              show-word-limit
              class="form-input"
            />
          </div>

          <!-- 广告素材 -->
          <div class="form-item">
            <label class="form-label">广告素材</label>
            <div class="material-upload-container">
              <el-upload
                ref="uploadRef"
                class="material-uploader"
                :show-file-list="false"
                :before-upload="beforeUpload"
                :on-success="handleUploadSuccess"
                :on-remove="handleRemove"
                action="#"
                :auto-upload="false"
                :accept="materialAccept"
              >
                <div v-if="materialPreview" class="material-preview">
                  <img
                    v-if="formData.adType === AdType.IMAGE"
                    :src="materialPreview"
                    alt="广告素材"
                  />
                  <video
                    v-else-if="formData.adType === AdType.VIDEO"
                    :src="materialPreview"
                    controls
                  />
                  <div class="material-overlay">
                    <el-icon><Edit /></el-icon>
                  </div>
                </div>
                <div v-else class="material-placeholder">
                  <el-icon class="upload-icon"><Upload /></el-icon>
                  <div class="upload-text">
                    点击上传{{
                      formData.adType === AdType.IMAGE ? '图片' : '视频'
                    }}
                  </div>
                </div>
              </el-upload>
              <div class="upload-tips">
                <p v-if="formData.adType === AdType.IMAGE">
                  支持PNG、JPG、GIF格式<br />
                  图片尺寸：1080*1920px<br />
                  图片大小：≤2MB
                </p>
                <p v-else-if="formData.adType === AdType.VIDEO">
                  支持MP4、MOV格式<br />
                  视频尺寸：1080*1920px<br />
                  视频大小：≤10MB<br />
                  视频时长：≤30秒
                </p>
                <p v-else>请先选择广告类型</p>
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
                <div class="ad-preview" v-if="hasPreviewContent">
                  <div class="ad-card">
                    <div class="ad-material" v-if="materialPreview">
                      <img
                        v-if="formData.adType === AdType.IMAGE"
                        :src="materialPreview"
                        alt="广告素材"
                      />
                      <video
                        v-else-if="formData.adType === AdType.VIDEO"
                        :src="materialPreview"
                        muted
                      />
                    </div>
                    <div class="ad-info">
                      <div class="ad-title">
                        {{ formData.title || '广告标题' }}
                      </div>
                      <div class="ad-content">
                        {{ formData.content || '广告文案' }}
                      </div>
                      <div class="brand-info">
                        <span class="brand-name">{{
                          selectedBrandName || '品牌名称'
                        }}</span>
                        <span class="brand-industry">{{
                          selectedBrandIndustry || '行业'
                        }}</span>
                      </div>
                    </div>
                    <div class="ad-tag">广告</div>
                  </div>
                </div>
                <div v-else class="preview-placeholder">
                  <el-icon><Picture /></el-icon>
                  <p>请填写广告信息查看预览效果</p>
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
import { ref, reactive, computed, watch, onMounted } from 'vue';
import { useRouter } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import { Upload, Picture, Edit } from '@element-plus/icons-vue';
import type { UploadProps, UploadFile } from 'element-plus';
import CascadeSelector from '@/components/CascadeSelector.vue';
import { regionData } from '@/data/regions';
import {
  AdType,
  AdTypeMap,
  DeviceType,
  ActivityType,
  AdPosition,
  AdPositionMap,
  type CreateAdFormData,
  type ExposureControl,
  type CompetitorControl,
  type RegionTarget,
} from '@/types/advertisement';
import {
  BrandIndustryMap,
  BrandIndustry,
  BrandStatus,
  type BrandInfo,
} from '@/types/brand';

const router = useRouter();

// 表单数据
const formData = reactive<CreateAdFormData>({
  brandId: '',
  title: '',
  content: '',
  adType: AdType.IMAGE,
  activity: ActivityType.NO,
  deviceType: DeviceType.IOS,
  position: AdPosition.BANNER,
  exposureControl: {
    type: 'daily',
    limit: 5,
  } as ExposureControl,
  competitorControl: {
    enabled: true,
    limit: 3,
  } as CompetitorControl,
  startTime: '',
  endTime: '',
  regionTarget: {
    type: 'unlimited',
    provinces: [],
    cities: [],
  } as RegionTarget,
  priority: 1,
  jumpUrl: '',
  material: null,
});

// 品牌列表
const brandList = ref<BrandInfo[]>([]);
const selectedBrandName = ref('');
const selectedBrandIndustry = ref('');

// 优先级选项
const priorityLevels = Array.from({ length: 10 }, (_, i) => i + 1);

// 地域相关
const selectedRegions = ref<string[]>([]);

// 上传相关
const uploadRef = ref();
const materialPreview = ref('');

// 计算属性
const materialAccept = computed(() => {
  if (formData.adType === AdType.IMAGE) {
    return '.png,.jpg,.jpeg,.gif';
  } else if (formData.adType === AdType.VIDEO) {
    return '.mp4,.mov';
  }
  return '';
});

const hasPreviewContent = computed(() => {
  return (
    formData.title ||
    formData.content ||
    materialPreview.value ||
    selectedBrandName.value
  );
});

const isFormValid = computed(() => {
  return (
    formData.brandId &&
    formData.title.trim() &&
    formData.content.trim() &&
    formData.adType &&
    formData.activity &&
    formData.deviceType &&
    formData.position &&
    formData.startTime &&
    formData.endTime &&
    formData.priority &&
    formData.jumpUrl.trim() &&
    materialPreview.value
  );
});

// 方法
const loadBrandList = async () => {
  // 模拟品牌数据
  brandList.value = [
    {
      id: '1',
      name: '追觅科技',
      industry: BrandIndustry.HOME_APPLIANCES,
      status: BrandStatus.ACTIVE,
      logo: '',
      exposureFrequency: { type: 'daily', limit: 5 },
      createTime: '',
      updateTime: '',
    },
    {
      id: '2',
      name: '小米科技',
      industry: BrandIndustry.TECHNOLOGY,
      status: BrandStatus.ACTIVE,
      logo: '',
      exposureFrequency: { type: 'daily', limit: 5 },
      createTime: '',
      updateTime: '',
    },
    {
      id: '3',
      name: '华为技术',
      industry: BrandIndustry.TECHNOLOGY,
      status: BrandStatus.ACTIVE,
      logo: '',
      exposureFrequency: { type: 'daily', limit: 5 },
      createTime: '',
      updateTime: '',
    },
  ];
};

const handleBrandChange = (brandId: string) => {
  const selectedBrand = brandList.value.find((brand) => brand.id === brandId);
  if (selectedBrand) {
    selectedBrandName.value = selectedBrand.name;
    selectedBrandIndustry.value = BrandIndustryMap[selectedBrand.industry];
  }
};

const handleRegionChange = (
  value: string | string[],
  _selectedItems: { label: string; value: string; level: number }[]
) => {
  const values = Array.isArray(value) ? value : [value];
  selectedRegions.value = values;
  formData.regionTarget.regions = values;
};

const beforeUpload: UploadProps['beforeUpload'] = (file) => {
  if (formData.adType === AdType.IMAGE) {
    const allowedTypes = ['image/png', 'image/jpeg', 'image/jpg', 'image/gif'];
    if (!allowedTypes.includes(file.type)) {
      ElMessage.error('只支持PNG、JPG、GIF格式的图片');
      return false;
    }

    const maxSize = 2 * 1024 * 1024; // 2MB
    if (file.size > maxSize) {
      ElMessage.error('图片大小不能超过2MB');
      return false;
    }
  } else if (formData.adType === AdType.VIDEO) {
    const allowedTypes = ['video/mp4', 'video/quicktime'];
    if (!allowedTypes.includes(file.type)) {
      ElMessage.error('只支持MP4、MOV格式的视频');
      return false;
    }

    const maxSize = 10 * 1024 * 1024; // 10MB
    if (file.size > maxSize) {
      ElMessage.error('视频大小不能超过10MB');
      return false;
    }
  }

  return true;
};

const handleUploadSuccess = (file: UploadFile) => {
  if (file.raw) {
    const reader = new FileReader();
    reader.onload = (e) => {
      materialPreview.value = e.target?.result as string;
      formData.material = file.raw || null;
    };
    reader.readAsDataURL(file.raw);
  }
};

const handleRemove = () => {
  materialPreview.value = '';
  formData.material = null;
};

const validateForm = () => {
  if (!formData.brandId) {
    ElMessage.error('请选择品牌名称');
    return false;
  }

  if (!formData.title.trim()) {
    ElMessage.error('请输入广告标题');
    return false;
  }

  if (formData.title.length > 10) {
    ElMessage.error('广告标题最多支持10个汉字');
    return false;
  }

  if (!formData.content.trim()) {
    ElMessage.error('请输入广告文案');
    return false;
  }

  if (formData.content.length > 10) {
    ElMessage.error('广告文案最多支持10个汉字');
    return false;
  }

  if (!formData.startTime || !formData.endTime) {
    ElMessage.error('请选择投放日期');
    return false;
  }

  if (new Date(formData.startTime) >= new Date(formData.endTime)) {
    ElMessage.error('结束时间必须大于开始时间');
    return false;
  }

  if (!formData.jumpUrl.trim()) {
    ElMessage.error('请输入跳转链接');
    return false;
  }

  if (formData.jumpUrl.length > 200) {
    ElMessage.error('跳转链接最多支持200个字符');
    return false;
  }

  if (!materialPreview.value) {
    ElMessage.error('请上传广告素材');
    return false;
  }

  return true;
};

const handleConfirm = async () => {
  if (!validateForm()) return;

  try {
    // 这里应该调用API创建广告
    // await createAd(formData)

    ElMessage.success('广告创建成功');
    router.push('/brand-advertising/ad-list');
  } catch (error) {
    ElMessage.error('广告创建失败');
  }
};

const handleCancel = () => {
  ElMessageBox.confirm('确定要取消吗？未保存的数据将丢失', '提示', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  })
    .then(() => {
      router.push('/brand-advertising/ad-list');
    })
    .catch(() => {
      // 用户取消
    });
};

// 监听广告类型变化，清空素材
watch(
  () => formData.adType,
  () => {
    materialPreview.value = '';
    formData.material = null;
  }
);

// 监听地域定向类型变化
watch(
  () => formData.regionTarget.type,
  (newType) => {
    if (newType === 'unlimited') {
      selectedRegions.value = [];
      formData.regionTarget.regions = [];
    }
  }
);

onMounted(() => {
  loadBrandList();
  // 同步地域选择状态
  if (formData.regionTarget.regions) {
    selectedRegions.value = formData.regionTarget.regions;
  }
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

.ad-config-container {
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

      .form-input {
        width: 100%;
      }

      .date-range-container {
        display: flex;
        align-items: center;
        gap: 12px;

        .date-picker {
          flex: 1;
        }

        .date-separator {
          color: $text-medium;
          font-size: $font-size-medium;
        }
      }

      .region-radio-group {
        margin-bottom: 16px;
      }

      .region-selection {
        margin-top: 16px;
      }

      .material-upload-container {
        display: flex;
        gap: 16px;

        .material-uploader {
          .material-preview {
            position: relative;
            width: 160px;
            height: 120px;
            border-radius: $border-radius-small;
            overflow: hidden;
            border: 2px dashed $border-color;
            cursor: pointer;

            &:hover .material-overlay {
              opacity: 1;
            }

            img,
            video {
              width: 100%;
              height: 100%;
              object-fit: cover;
            }

            .material-overlay {
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: rgba(0, 0, 0, 0.5);
              display: flex;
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

          .material-placeholder {
            width: 160px;
            height: 120px;
            border: 2px dashed $border-color;
            border-radius: $border-radius-small;
            display: flex;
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
              margin-bottom: 8px;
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
            margin: 0;
            line-height: 1.6;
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
    display: flex;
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
          display: flex;
          justify-content: space-between;
          align-items: center;
          font-size: 12px;
          font-weight: 600;

          .time {
            color: $text-dark;
          }

          .signal-icons {
            display: flex;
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
        padding: 16px;
        overflow: hidden;

        .ad-preview {
          .ad-card {
            background: $bg-white;
            border-radius: $border-radius-small;
            padding: 12px;
            @include card-shadow;
            position: relative;

            .ad-material {
              width: 100%;
              height: 160px;
              border-radius: $border-radius-tiny;
              overflow: hidden;
              margin-bottom: 12px;

              img,
              video {
                width: 100%;
                height: 100%;
                object-fit: cover;
              }
            }

            .ad-info {
              .ad-title {
                font-size: 14px;
                font-weight: 600;
                color: $text-dark;
                margin-bottom: 4px;
              }

              .ad-content {
                font-size: 12px;
                color: $text-medium;
                margin-bottom: 8px;
              }

              .brand-info {
                display: flex;
                align-items: center;
                gap: 8px;

                .brand-name {
                  font-size: 12px;
                  font-weight: 500;
                  color: $text-dark;
                }

                .brand-industry {
                  font-size: 10px;
                  color: $text-light;
                  background: $bg-light;
                  padding: 2px 6px;
                  border-radius: 2px;
                }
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
          display: flex;
          flex-direction: column;
          align-items: center;
          justify-content: center;
          color: $text-light;

          .el-icon {
            font-size: 48px;
            margin-bottom: 12px;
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
