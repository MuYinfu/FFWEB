<template>
  <div class="popup-config-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">弹窗配置</h2>
    </div>

    <div class="config-content">
      <!-- 配置区 -->
      <div class="config-section">
        <div class="config-form">
          <!-- 广告类型 -->
          <div class="form-item">
            <label class="form-label">广告类型</label>
            <div class="form-control">
              <el-select
                v-model="configForm.adType"
                placeholder="请选择广告类型"
                class="form-select"
              >
                <el-option label="弹窗-品转" value="popup-brand" />
                <el-option label="弹窗-独占" value="popup-exclusive" />
              </el-select>
            </div>
          </div>

          <!-- 广告标题 -->
          <div class="form-item">
            <label class="form-label">广告标题</label>
            <div class="form-control">
              <el-input
                v-model="configForm.adTitle"
                placeholder="请输入广告标题"
                maxlength="8"
                show-word-limit
                @input="validateAdTitle"
              />
              <div v-if="adTitleError" class="error-message">
                {{ adTitleError }}
              </div>
            </div>
          </div>

          <!-- 上线频道 -->
          <div class="form-item">
            <label class="form-label">上线频道</label>
            <div class="form-control">
              <el-select
                v-model="configForm.channel"
                placeholder="请选择上线频道"
                class="form-select"
              >
                <el-option
                  v-for="channel in channelOptions"
                  :key="channel.value"
                  :label="channel.label"
                  :value="channel.value"
                />
              </el-select>
            </div>
          </div>

          <!-- 上线时间 -->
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

          <!-- 展现频次 -->
          <div class="form-item">
            <label class="form-label">展现频次</label>
            <div class="form-control">
              <el-radio-group v-model="configForm.frequency">
                <el-radio value="1">1次</el-radio>
                <el-radio value="2">2次</el-radio>
                <el-radio value="3">3次</el-radio>
                <el-radio value="5">5次</el-radio>
              </el-radio-group>
            </div>
          </div>

          <!-- 频次频率 -->
          <div class="form-item">
            <label class="form-label">频次频率</label>
            <div class="form-control">
              <el-input-number
                v-model="configForm.frequencyRate"
                :min="0"
                :max="1140"
                placeholder="请输入频次频率"
                style="width: 200px"
              />
              <span class="unit-text">分钟</span>
              <div class="help-text">
                0：用户每次进入均弹窗；1140：每天只展示1次
              </div>
            </div>
          </div>

          <!-- 地域定向 -->
          <div class="form-item">
            <label class="form-label">地域定向</label>
            <div class="form-control">
              <el-select
                v-model="configForm.locationTarget"
                placeholder="请选择地域"
                multiple
                class="form-select"
              >
                <el-option
                  v-for="location in locationOptions"
                  :key="location.value"
                  :label="location.label"
                  :value="location.value"
                />
              </el-select>
            </div>
          </div>

          <!-- 性别定向 -->
          <div class="form-item">
            <label class="form-label">性别定向</label>
            <div class="form-control">
              <el-radio-group v-model="configForm.genderTarget">
                <el-radio value="male">男性</el-radio>
                <el-radio value="female">女性</el-radio>
                <el-radio value="unlimited">不限</el-radio>
              </el-radio-group>
            </div>
          </div>

          <!-- 年龄定向 -->
          <div class="form-item">
            <label class="form-label">年龄定向</label>
            <div class="form-control">
              <el-checkbox-group
                v-model="configForm.ageTarget"
                @change="handleAgeChange"
              >
                <el-checkbox value="unlimited" :disabled="ageUnlimitedDisabled"
                  >不限</el-checkbox
                >
                <el-checkbox value="18-24" :disabled="ageOptionsDisabled"
                  >18-24岁</el-checkbox
                >
                <el-checkbox value="25-39" :disabled="ageOptionsDisabled"
                  >25-39岁</el-checkbox
                >
                <el-checkbox value="40-49" :disabled="ageOptionsDisabled"
                  >40-49岁</el-checkbox
                >
                <el-checkbox value="50+" :disabled="ageOptionsDisabled"
                  >50岁以上</el-checkbox
                >
              </el-checkbox-group>
            </div>
          </div>

          <!-- 设备属性 -->
          <div class="form-item">
            <label class="form-label">设备属性</label>
            <div class="form-control">
              <el-radio-group v-model="configForm.deviceType">
                <el-radio value="android">Android</el-radio>
                <el-radio value="ios">iOS</el-radio>
                <el-radio value="unlimited">不限</el-radio>
              </el-radio-group>
            </div>
          </div>

          <!-- 累计付费 -->
          <div class="form-item">
            <label class="form-label">累计付费</label>
            <div class="form-control">
              <el-select
                v-model="configForm.paymentLevel"
                placeholder="请选择累计付费"
                class="form-select"
              >
                <el-option label="0～1000" value="0-1000" />
                <el-option label="1001～2000" value="1001-2000" />
                <el-option label="2001～5000" value="2001-5000" />
                <el-option label="5001～10000" value="5001-10000" />
                <el-option label="10001及以上" value="10001+" />
              </el-select>
            </div>
          </div>

          <!-- 兴趣定向 -->
          <div class="form-item">
            <label class="form-label">兴趣定向</label>
            <div class="form-control">
              <el-select
                v-model="configForm.interestTarget"
                placeholder="请选择兴趣定向"
                multiple
                class="form-select"
              >
                <el-option
                  v-for="interest in interestOptions"
                  :key="interest.value"
                  :label="interest.label"
                  :value="interest.value"
                />
              </el-select>
            </div>
          </div>

          <!-- 弹窗图片 -->
          <div class="form-item">
            <label class="form-label">弹窗图片</label>
            <div class="form-control">
              <el-upload
                class="image-uploader"
                action="#"
                :show-file-list="false"
                :before-upload="beforeImageUpload"
                :on-success="handleImageSuccess"
                accept=".png,.jpg,.gif,.jpeg"
              >
                <img
                  v-if="configForm.popupImage"
                  :src="configForm.popupImage"
                  class="uploaded-image"
                />
                <el-icon v-else class="image-uploader-icon"><Plus /></el-icon>
              </el-upload>
              <div class="upload-tips">
                支持png、jpg、gif、jpeg格式，安卓480*200px，iOS518*200px，小于5MB
              </div>
            </div>
          </div>

          <!-- 跳转链接 -->
          <div class="form-item">
            <label class="form-label">跳转链接</label>
            <div class="form-control">
              <el-input
                v-model="configForm.jumpLink"
                placeholder="请输入跳转链接"
                maxlength="20"
                show-word-limit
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
              <div class="h5-user">姓名</div>
            </div>
            <div class="h5-sidebar">
              <div class="sidebar-item">广告弹窗</div>
              <div class="sidebar-item">落地页面</div>
              <div class="sidebar-item">栏目列表</div>
              <div class="sidebar-item">栏目配置</div>
              <div class="sidebar-item">页面列表</div>
              <div class="sidebar-item">页面配置</div>
            </div>
            <div class="h5-main">
              <!-- 弹窗预览 -->
              <div v-if="showPopupPreview" class="popup-preview">
                <div class="popup-overlay">
                  <div class="popup-content">
                    <div class="popup-image">
                      <img
                        v-if="configForm.popupImage"
                        :src="configForm.popupImage"
                        alt="弹窗图片"
                      />
                      <div v-else class="image-placeholder">弹窗图片</div>
                    </div>
                    <div class="popup-title">
                      {{ configForm.adTitle || '广告标题' }}
                    </div>
                    <div class="popup-close">×</div>
                  </div>
                </div>
              </div>
              <!-- 主页面内容 -->
              <div class="main-content">
                <div class="content-placeholder">首页内容区域</div>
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
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { Plus } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';

const router = useRouter();

// 配置表单
const configForm = reactive({
  adType: '',
  adTitle: '',
  channel: '',
  startTime: '',
  endTime: '',
  frequency: '1',
  frequencyRate: 0,
  locationTarget: [],
  genderTarget: 'unlimited',
  ageTarget: ['unlimited'],
  deviceType: 'unlimited',
  paymentLevel: '',
  interestTarget: [],
  popupImage: '',
  jumpLink: '',
});

// 错误状态
const adTitleError = ref('');
const timeRangeError = ref('');

// 选项数据
const channelOptions = ref([
  { label: '阅读', value: 'reading' },
  { label: '视频', value: 'video' },
  { label: '游戏', value: 'game' },
  { label: '购物', value: 'shopping' },
]);

const locationOptions = ref([
  { label: '北京', value: 'beijing' },
  { label: '上海', value: 'shanghai' },
  { label: '广州', value: 'guangzhou' },
  { label: '深圳', value: 'shenzhen' },
  { label: '杭州', value: 'hangzhou' },
]);

const interestOptions = ref([
  { label: '阅读', value: 'reading' },
  { label: '音乐', value: 'music' },
  { label: '运动', value: 'sports' },
  { label: '旅游', value: 'travel' },
  { label: '美食', value: 'food' },
]);

// 年龄选择逻辑
const ageUnlimitedDisabled = computed(() => {
  return configForm.ageTarget.some((age) => age !== 'unlimited');
});

const ageOptionsDisabled = computed(() => {
  return configForm.ageTarget.includes('unlimited');
});

const handleAgeChange = (value: string[]) => {
  if (value.includes('unlimited')) {
    configForm.ageTarget = ['unlimited'];
  } else if (value.length === 0) {
    configForm.ageTarget = ['unlimited'];
  }
};

// 预览显示控制
const showPopupPreview = computed(() => {
  return configForm.adType && configForm.adTitle;
});

// 表单验证
const validateAdTitle = () => {
  adTitleError.value = '';
  if (configForm.adTitle && configForm.adTitle.length > 8) {
    adTitleError.value = '广告标题最多支持8个汉字';
  }
};

// 时间验证
const disabledStartDate = (time: Date) => {
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000;
};

const disabledEndDate = (time: Date) => {
  if (!configForm.startTime) return false;
  return time.getTime() < new Date(configForm.startTime).getTime();
};

const validateTimeRange = () => {
  timeRangeError.value = '';
  if (configForm.startTime && configForm.endTime) {
    const start = new Date(configForm.startTime);
    const end = new Date(configForm.endTime);
    if (end <= start) {
      timeRangeError.value = '结束时间不能早于开始时间';
    }
  }
};

// 图片上传
const beforeImageUpload = (file: File) => {
  const isValidType = [
    'image/png',
    'image/jpg',
    'image/jpeg',
    'image/gif',
  ].includes(file.type);
  const isLt5M = file.size / 1024 / 1024 < 5;

  if (!isValidType) {
    ElMessage.error('只支持png、jpg、gif、jpeg格式的图片');
    return false;
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过5MB');
    return false;
  }
  return true;
};

const handleImageSuccess = (_response: unknown, file: File) => {
  // 模拟上传成功，实际项目中应处理真实的上传响应
  const reader = new FileReader();
  reader.onload = (e) => {
    configForm.popupImage = e.target?.result as string;
  };
  reader.readAsDataURL(file);
};

// 表单验证状态
const isFormValid = computed(() => {
  return (
    configForm.adType &&
    configForm.adTitle &&
    configForm.channel &&
    configForm.startTime &&
    configForm.endTime &&
    !adTitleError.value &&
    !timeRangeError.value
  );
});

// 操作方法
const handleCancel = () => {
  router.push('/super-app/ad-popup/config-list');
};

const handleConfirm = () => {
  if (!isFormValid.value) {
    ElMessage.warning('请完善必填信息');
    return;
  }

  // 模拟提交
  ElMessage.success('配置保存成功');
  router.push('/super-app/ad-popup/config-list');
};

// 初始化数据
onMounted(() => {
  // 模拟从API获取频道和兴趣选项
  // 实际项目中应调用真实的API
});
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

.popup-config-container {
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
          .form-select {
            width: 100%;
          }

          .time-range {
            display: flex;
            align-items: center;
            gap: 12px;

            .time-separator {
              color: $text-secondary;
            }
          }

          .unit-text {
            margin-left: 8px;
            color: $text-secondary;
          }

          .help-text {
            margin-top: 4px;
            font-size: $font-size-small;
            color: $text-secondary;
          }

          .upload-tips {
            margin-top: 8px;
            font-size: $font-size-small;
            color: $text-secondary;
          }

          .error-message {
            margin-top: 4px;
            color: $color-danger;
            font-size: $font-size-small;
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
      }
    }

    .preview-content {
      padding: 24px;

      .h5-preview {
        width: 350px;
        height: 600px;
        border: 1px solid $border-color;
        border-radius: 12px;
        overflow: hidden;
        position: relative;
        background: #f5f5f5;

        .h5-header {
          height: 60px;
          background: $color-primary;
          color: white;
          display: flex;
          align-items: center;
          justify-content: space-between;
          padding: 0 16px;

          .h5-title {
            font-weight: 600;
          }

          .h5-user {
            font-size: $font-size-small;
          }
        }

        .h5-sidebar {
          width: 100px;
          background: white;
          position: absolute;
          left: 0;
          top: 60px;
          bottom: 0;
          border-right: 1px solid $border-color;
          padding: 16px 0;

          .sidebar-item {
            padding: 8px 12px;
            font-size: $font-size-small;
            color: $text-secondary;
            cursor: pointer;
            border-bottom: 1px solid $border-light;

            &.active {
              background: $info-bg;
              color: $color-primary;
            }
          }
        }

        .h5-main {
          margin-left: 100px;
          height: calc(100% - 60px);
          position: relative;
          background: white;

          .popup-preview {
            position: absolute;
            top: 0;
            left: 0;
            right: 0;
            bottom: 0;
            z-index: 10;

            .popup-overlay {
              position: absolute;
              top: 0;
              left: 0;
              right: 0;
              bottom: 0;
              background: rgba(0, 0, 0, 0.5);
              display: flex;
              align-items: center;
              justify-content: center;

              .popup-content {
                background: white;
                border-radius: 8px;
                padding: 16px;
                position: relative;
                max-width: 200px;
                text-align: center;

                .popup-image {
                  margin-bottom: 12px;

                  img {
                    width: 160px;
                    height: 67px;
                    object-fit: cover;
                    border-radius: 4px;
                  }

                  .image-placeholder {
                    width: 160px;
                    height: 67px;
                    background: $bg-light;
                    border: 1px dashed $border-color;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: $text-secondary;
                    font-size: $font-size-small;
                    border-radius: 4px;
                  }
                }

                .popup-title {
                  font-size: $font-size-medium;
                  color: $text-dark;
                  margin-bottom: 8px;
                }

                .popup-close {
                  position: absolute;
                  top: 8px;
                  right: 8px;
                  width: 20px;
                  height: 20px;
                  background: $bg-light;
                  border-radius: 50%;
                  display: flex;
                  align-items: center;
                  justify-content: center;
                  cursor: pointer;
                  font-size: 14px;
                  color: $text-secondary;
                }
              }
            }
          }

          .main-content {
            padding: 24px;
            height: 100%;

            .content-placeholder {
              height: 200px;
              background: $bg-light;
              border: 1px dashed $border-color;
              display: flex;
              align-items: center;
              justify-content: center;
              color: $text-secondary;
              border-radius: 4px;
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

// 图片上传样式
.image-uploader {
  :deep(.el-upload) {
    border: 1px dashed $border-color;
    border-radius: 6px;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: border-color 0.2s;

    &:hover {
      border-color: $color-primary;
    }
  }

  .image-uploader-icon {
    font-size: 28px;
    color: $text-placeholder;
    width: 178px;
    height: 178px;
    text-align: center;
    line-height: 178px;
  }

  .uploaded-image {
    width: 178px;
    height: 178px;
    display: block;
    object-fit: cover;
  }
}

// 响应式设计
@include tablet {
  .popup-config-container {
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
  .popup-config-container {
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
  .popup-config-container {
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
