<template>
  <el-drawer
    v-model="visible"
    size="600px"
    direction="rtl"
    :before-close="handleClose"
    :show-close="false"
    class="create-app-drawer"
  >
    <!-- 自定义头部插槽 -->
    <template #header>
      <div class="custom-drawer-header">
        <span class="drawer-title">新建应用</span>
        <el-button link class="close-button" @click="handleClose">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </template>
    <div class="drawer-content">
      <el-form
        ref="formRef"
        :model="formData"
        :rules="formRules"
        label-width="80px"
        class="create-app-form"
      >
        <!-- 国家地区 -->
        <el-form-item label="国家地区" prop="region" required>
          <el-radio-group v-model="formData.region">
            <el-radio :value="RegionTab.CHINA">中国</el-radio>
            <el-radio :value="RegionTab.OVERSEAS">海外</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- 应用图标 -->
        <el-form-item label="应用图标" prop="icon" required>
          <div class="icon-upload-container">
            <el-upload
              ref="uploadRef"
              class="icon-uploader"
              :show-file-list="false"
              :before-upload="beforeIconUpload"
              :on-success="handleIconSuccess"
              :on-error="handleIconError"
              action="#"
              :auto-upload="false"
            >
              <div v-if="formData.icon" class="icon-preview">
                <img :src="formData.icon" alt="应用图标" />
                <div class="icon-overlay">
                  <el-icon><Edit /></el-icon>
                </div>
              </div>
              <div v-else class="icon-placeholder">
                <el-icon class="icon-plus"><Plus /></el-icon>
                <div class="upload-text">点击上传图标</div>
              </div>
            </el-upload>
            <div class="upload-tips">
              <p>支持JPEG、PNG、JPG格式</p>
              <p>图片大小不超过500K</p>
            </div>
          </div>
        </el-form-item>

        <!-- 应用名称 -->
        <el-form-item label="应用名称" prop="appName" required>
          <el-input
            v-model="formData.appName"
            placeholder="请输入应用名称"
            maxlength="50"
            show-word-limit
            @blur="checkAppNameExists"
          />
          <div v-if="appNameError" class="error-message">
            {{ appNameError }}
          </div>
        </el-form-item>

        <!-- 应用类型 -->
        <el-form-item label="应用类型" prop="appType" required>
          <el-select v-model="formData.appType" placeholder="请选择应用类型">
            <el-option label="游戏" :value="AppType.GAME" />
            <el-option label="阅读" :value="AppType.READING" />
            <el-option label="娱乐影音" :value="AppType.ENTERTAINMENT" />
            <el-option label="金融" :value="AppType.FINANCE" />
            <el-option label="在线教育" :value="AppType.EDUCATION" />
            <el-option label="电信增值" :value="AppType.TELECOM" />
            <el-option label="出行-网约车" :value="AppType.RIDE_HAILING" />
            <el-option label="出行-酒旅" :value="AppType.TRAVEL" />
            <el-option label="出行-航空" :value="AppType.AVIATION" />
          </el-select>
        </el-form-item>

        <!-- OS选择 -->
        <el-form-item label="OS" prop="os" required>
          <el-radio-group v-model="formData.os" @change="handleOSChange">
            <el-radio :value="OSType.IOS">iOS</el-radio>
            <el-radio :value="OSType.ANDROID">Android</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- iOS配置 -->
        <template v-if="formData.os === OSType.IOS">
          <!-- 上架状态 -->
          <el-form-item label="上架状态" prop="iosStatus" required>
            <el-radio-group
              v-model="formData.iosStatus"
              @change="handleIOSStatusChange"
            >
              <el-radio value="published">App Store已上架</el-radio>
              <el-radio value="pending">App Store待批准/未发布</el-radio>
            </el-radio-group>
          </el-form-item>

          <!-- App Store已上架配置 -->
          <template v-if="formData.iosStatus === 'published'">
            <el-form-item label="AppStore URL" prop="appStoreUrl" required>
              <el-input
                v-model="formData.appStoreUrl"
                placeholder="https://apps.apple.com/us/app-name/id123…"
                maxlength="200"
                @blur="checkAppStoreUrl"
              />
              <div v-if="appStoreUrlError" class="error-message">
                {{ appStoreUrlError }}
              </div>
            </el-form-item>
          </template>

          <!-- App Store待批准/未发布配置 -->
          <template v-if="formData.iosStatus === 'pending'">
            <el-form-item label="国家" prop="country" required>
              <el-select
                v-model="formData.country"
                placeholder="请选择app将上架的国家/地区"
              >
                <el-option label="美国" value="US" />
                <el-option label="英国" value="GB" />
                <el-option label="加拿大" value="CA" />
                <el-option label="澳大利亚" value="AU" />
                <el-option label="德国" value="DE" />
                <el-option label="法国" value="FR" />
                <el-option label="日本" value="JP" />
                <el-option label="韩国" value="KR" />
                <!-- 更多国家选项 -->
              </el-select>
            </el-form-item>

            <el-form-item label="App ID" prop="appId" required>
              <el-input
                v-model="formData.appId"
                placeholder="1234567890"
                maxlength="12"
                @blur="checkAppId"
              />
              <div v-if="appIdError" class="error-message">
                {{ appIdError }}
              </div>
            </el-form-item>
          </template>

          <!-- iOS通用配置 -->
          <el-form-item label="货币类型" prop="currency" required>
            <el-select v-model="formData.currency" placeholder="请选择货币类型">
              <el-option label="美元 (USD)" value="USD" />
              <el-option label="欧元 (EUR)" value="EUR" />
              <el-option label="英镑 (GBP)" value="GBP" />
              <el-option label="日元 (JPY)" value="JPY" />
              <el-option label="人民币 (CNY)" value="CNY" />
            </el-select>
          </el-form-item>

          <el-form-item label="时区" prop="timezone" required>
            <el-select v-model="formData.timezone" placeholder="请选择时区">
              <el-option label="UTC-8 (太平洋时间)" value="UTC-8" />
              <el-option label="UTC-5 (东部时间)" value="UTC-5" />
              <el-option label="UTC+0 (格林威治时间)" value="UTC+0" />
              <el-option label="UTC+8 (北京时间)" value="UTC+8" />
              <el-option label="UTC+9 (东京时间)" value="UTC+9" />
            </el-select>
          </el-form-item>
        </template>

        <!-- Android配置 -->
        <template v-if="formData.os === OSType.ANDROID">
          <!-- 上架状态 -->
          <el-form-item label="上架状态" prop="androidStatus" required>
            <el-radio-group
              v-model="formData.androidStatus"
              @change="handleAndroidStatusChange"
            >
              <el-radio value="googleplay-published"
                >Google Play已上架</el-radio
              >
              <el-radio value="googleplay-pending"
                >Google Play待批准/未发布</el-radio
              >
              <el-radio value="thirdparty">三方应用商店上架</el-radio>
            </el-radio-group>
          </el-form-item>

          <!-- Google Play已上架配置 -->
          <template v-if="formData.androidStatus === 'googleplay-published'">
            <el-form-item label="GooglePlay URL" prop="googlePlayUrl" required>
              <el-input
                v-model="formData.googlePlayUrl"
                placeholder="https://play.google.com/store/apps/details/?…"
                maxlength="200"
                @blur="checkGooglePlayUrl"
              />
              <div v-if="googlePlayUrlError" class="error-message">
                {{ googlePlayUrlError }}
              </div>
            </el-form-item>
          </template>

          <!-- Google Play待批准/未发布配置 -->
          <template v-if="formData.androidStatus === 'googleplay-pending'">
            <el-form-item label="安卓包名" prop="packageName" required>
              <el-input
                v-model="formData.packageName"
                placeholder="com.publisher.name"
                maxlength="50"
                @blur="checkPackageName"
              />
              <div v-if="packageNameError" class="error-message">
                {{ packageNameError }}
              </div>
            </el-form-item>
          </template>

          <!-- 三方应用商店上架配置 -->
          <template v-if="formData.androidStatus === 'thirdparty'">
            <el-form-item label="安卓包名" prop="packageName" required>
              <el-input
                v-model="formData.packageName"
                placeholder="com.publisher.name"
                maxlength="50"
                @blur="checkPackageName"
              />
              <div v-if="packageNameError" class="error-message">
                {{ packageNameError }}
              </div>
            </el-form-item>

            <el-form-item label="渠道名称" prop="channelName" required>
              <el-input
                v-model="formData.channelName"
                placeholder="Huawei"
                maxlength="50"
              />
            </el-form-item>

            <el-form-item label="App URL" prop="appUrl" required>
              <el-input
                v-model="formData.appUrl"
                placeholder="https://www.download…"
                maxlength="200"
                @blur="checkAppUrl"
              />
              <div v-if="appUrlError" class="error-message">
                {{ appUrlError }}
              </div>
            </el-form-item>
          </template>

          <!-- Android通用配置 -->
          <el-form-item label="货币类型" prop="currency" required>
            <el-select v-model="formData.currency" placeholder="请选择货币类型">
              <el-option label="美元 (USD)" value="USD" />
              <el-option label="欧元 (EUR)" value="EUR" />
              <el-option label="英镑 (GBP)" value="GBP" />
              <el-option label="日元 (JPY)" value="JPY" />
              <el-option label="人民币 (CNY)" value="CNY" />
            </el-select>
          </el-form-item>

          <el-form-item label="时区" prop="timezone" required>
            <el-select v-model="formData.timezone" placeholder="请选择时区">
              <el-option label="UTC-8 (太平洋时间)" value="UTC-8" />
              <el-option label="UTC-5 (东部时间)" value="UTC-5" />
              <el-option label="UTC+0 (格林威治时间)" value="UTC+0" />
              <el-option label="UTC+8 (北京时间)" value="UTC+8" />
              <el-option label="UTC+9 (东京时间)" value="UTC+9" />
            </el-select>
          </el-form-item>
        </template>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleSubmit" :loading="submitting">
          确认
        </el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, computed, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Plus, Edit, Close } from '@element-plus/icons-vue';
import type { FormInstance, FormRules, UploadProps } from 'element-plus';
import {
  AppType,
  OSType,
  RegionTab,
  type CreateAppFormData,
} from '@/types/app';

interface Props {
  modelValue: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'success', data: CreateAppFormData): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const formRef = ref<FormInstance>();
const uploadRef = ref();
const submitting = ref(false);

// 错误信息状态
const appNameError = ref('');
const appStoreUrlError = ref('');
const appIdError = ref('');
const googlePlayUrlError = ref('');
const packageNameError = ref('');
const appUrlError = ref('');

// 表单数据
const formData = reactive<CreateAppFormData>({
  region: RegionTab.OVERSEAS, // 默认选择海外
  icon: '',
  appName: '',
  appType: '' as AppType,
  os: '' as OSType,
  // iOS相关
  iosStatus: '',
  appStoreUrl: '',
  country: '',
  appId: '',
  // Android相关
  androidStatus: '',
  googlePlayUrl: '',
  packageName: '',
  channelName: '',
  appUrl: '',
  // 通用
  currency: '',
  timezone: '',
});

// 表单验证规则
const formRules = computed<FormRules>(() => {
  const rules: FormRules = {
    region: [{ required: true, message: '请选择国家地区', trigger: 'change' }],
    icon: [{ required: true, message: '请上传应用图标', trigger: 'change' }],
    appName: [
      { required: true, message: '请输入应用名称', trigger: 'blur' },
      { max: 50, message: '应用名称不能超过50个字符', trigger: 'blur' },
    ],
    appType: [{ required: true, message: '请选择应用类型', trigger: 'change' }],
    os: [{ required: true, message: '请选择OS', trigger: 'change' }],
    currency: [
      { required: true, message: '请选择货币类型', trigger: 'change' },
    ],
    timezone: [{ required: true, message: '请选择时区', trigger: 'change' }],
  };

  // iOS相关验证
  if (formData.os === OSType.IOS) {
    rules.iosStatus = [
      { required: true, message: '请选择上架状态', trigger: 'change' },
    ];

    if (formData.iosStatus === 'published') {
      rules.appStoreUrl = [
        { required: true, message: '请输入AppStore URL', trigger: 'blur' },
        { max: 200, message: 'URL不能超过200个字符', trigger: 'blur' },
      ];
    }

    if (formData.iosStatus === 'pending') {
      rules.country = [
        { required: true, message: '请选择国家', trigger: 'change' },
      ];
      rules.appId = [
        { required: true, message: '请输入App ID', trigger: 'blur' },
        { max: 12, message: 'App ID不能超过12个字符', trigger: 'blur' },
      ];
    }
  }

  // Android相关验证
  if (formData.os === OSType.ANDROID) {
    rules.androidStatus = [
      { required: true, message: '请选择上架状态', trigger: 'change' },
    ];

    if (formData.androidStatus === 'googleplay-published') {
      rules.googlePlayUrl = [
        { required: true, message: '请输入GooglePlay URL', trigger: 'blur' },
        { max: 200, message: 'URL不能超过200个字符', trigger: 'blur' },
      ];
    }

    if (
      formData.androidStatus === 'googleplay-pending' ||
      formData.androidStatus === 'thirdparty'
    ) {
      rules.packageName = [
        { required: true, message: '请输入安卓包名', trigger: 'blur' },
        { max: 50, message: '包名不能超过50个字符', trigger: 'blur' },
      ];
    }

    if (formData.androidStatus === 'thirdparty') {
      rules.channelName = [
        { required: true, message: '请输入渠道名称', trigger: 'blur' },
        { max: 50, message: '渠道名称不能超过50个字符', trigger: 'blur' },
      ];
      rules.appUrl = [
        { required: true, message: '请输入App URL', trigger: 'blur' },
        { max: 200, message: 'URL不能超过200个字符', trigger: 'blur' },
      ];
    }
  }

  return rules;
});

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 图标上传前验证
const beforeIconUpload: UploadProps['beforeUpload'] = (file) => {
  const isValidType = ['image/jpeg', 'image/jpg', 'image/png'].includes(
    file.type
  );
  const isValidSize = file.size / 1024 < 500; // 500K

  if (!isValidType) {
    ElMessage.error('图片格式必须是 JPEG、PNG、JPG!');
    return false;
  }
  if (!isValidSize) {
    ElMessage.error('图片大小应小于500K!');
    return false;
  }

  // 模拟上传，实际项目中应该上传到服务器
  const reader = new FileReader();
  reader.onload = (e) => {
    formData.icon = e.target?.result as string;
  };
  reader.readAsDataURL(file);

  return false; // 阻止自动上传
};

// 图标上传成功
const handleIconSuccess = () => {
  ElMessage.success('图标上传成功');
};

// 图标上传失败
const handleIconError = () => {
  ElMessage.error('图标上传失败');
};

// OS变化处理
const handleOSChange = () => {
  // 清空相关字段
  formData.iosStatus = '';
  formData.androidStatus = '';
  formData.appStoreUrl = '';
  formData.country = '';
  formData.appId = '';
  formData.googlePlayUrl = '';
  formData.packageName = '';
  formData.channelName = '';
  formData.appUrl = '';
  formData.currency = '';
  formData.timezone = '';

  // 清空错误信息
  clearErrors();
};

// iOS状态变化处理
const handleIOSStatusChange = () => {
  formData.appStoreUrl = '';
  formData.country = '';
  formData.appId = '';
  clearErrors();
};

// Android状态变化处理
const handleAndroidStatusChange = () => {
  formData.googlePlayUrl = '';
  formData.packageName = '';
  formData.channelName = '';
  formData.appUrl = '';
  clearErrors();
};

// 清空错误信息
const clearErrors = () => {
  appNameError.value = '';
  appStoreUrlError.value = '';
  appIdError.value = '';
  googlePlayUrlError.value = '';
  packageNameError.value = '';
  appUrlError.value = '';
};

// 检查应用名称是否存在
const checkAppNameExists = async () => {
  if (!formData.appName) return;

  // 模拟API调用
  try {
    // const exists = await checkAppNameAPI(formData.appName);
    const exists = Math.random() > 0.7; // 模拟30%概率重名

    if (exists) {
      appNameError.value = '该应用名称已被使用，请确认后重新输入！';
    } else {
      appNameError.value = '';
    }
  } catch (error) {
    console.error('检查应用名称失败:', error);
  }
};

// 检查AppStore URL
const checkAppStoreUrl = async () => {
  if (!formData.appStoreUrl) return;

  // 验证URL格式
  const urlPattern =
    /^https:\/\/apps\.apple\.com\/[a-z]{2}\/app\/[^/]+\/id\d{10}$/;
  if (!urlPattern.test(formData.appStoreUrl)) {
    appStoreUrlError.value = '请输入有效 URL。';
    return;
  }

  // 检查是否已存在
  try {
    // const exists = await checkAppStoreUrlAPI(formData.appStoreUrl);
    const exists = Math.random() > 0.8; // 模拟20%概率已存在

    if (exists) {
      appStoreUrlError.value = '添加失败：您的账户中已经添加了这个app。';
    } else {
      appStoreUrlError.value = '';
    }
  } catch (error) {
    console.error('检查AppStore URL失败:', error);
  }
};

// 检查App ID
const checkAppId = async () => {
  if (!formData.appId) return;

  // 验证App ID格式：数字，10位，首位非1或者0
  const idPattern = /^[2-9]\d{9}$/;
  if (!idPattern.test(formData.appId)) {
    appIdError.value = '请输入有效的应用ID。';
    return;
  }

  // 检查是否已存在
  try {
    // const exists = await checkAppIdAPI(formData.appId);
    const exists = Math.random() > 0.8; // 模拟20%概率已存在

    if (exists) {
      appIdError.value = '添加失败：您的账户中已经添加了这个app。';
    } else {
      appIdError.value = '';
    }
  } catch (error) {
    console.error('检查App ID失败:', error);
  }
};

// 检查GooglePlay URL
const checkGooglePlayUrl = async () => {
  if (!formData.googlePlayUrl) return;

  // 验证URL格式
  const urlPattern =
    /^https:\/\/play\.google\.com\/store\/apps\/details\?id=[a-zA-Z0-9._]+(&hl=[a-z]{2})?$/;
  if (!urlPattern.test(formData.googlePlayUrl)) {
    googlePlayUrlError.value = '请输入有效 URL。';
    return;
  }

  // 检查是否已存在
  try {
    // const exists = await checkGooglePlayUrlAPI(formData.googlePlayUrl);
    const exists = Math.random() > 0.8; // 模拟20%概率已存在

    if (exists) {
      googlePlayUrlError.value = '添加失败：您的账户中已经添加了这个app。';
    } else {
      googlePlayUrlError.value = '';
    }
  } catch (error) {
    console.error('检查GooglePlay URL失败:', error);
  }
};

// 检查包名
const checkPackageName = async () => {
  if (!formData.packageName) return;

  // 验证包名格式
  const packagePattern =
    /^[a-zA-Z][a-zA-Z0-9_]*\.[a-zA-Z][a-zA-Z0-9_]*(\.[a-zA-Z][a-zA-Z0-9_]*)*$/;
  if (!packagePattern.test(formData.packageName)) {
    packageNameError.value = '请输入有效包名。';
    return;
  }

  // 检查是否已存在
  try {
    // const exists = await checkPackageNameAPI(formData.packageName);
    const exists = Math.random() > 0.8; // 模拟20%概率已存在

    if (exists) {
      packageNameError.value = '添加失败：您的账户中已经添加了这个app。';
    } else {
      packageNameError.value = '';
    }
  } catch (error) {
    console.error('检查包名失败:', error);
  }
};

// 检查App URL
const checkAppUrl = async () => {
  if (!formData.appUrl) return;

  // 验证URL格式
  const urlPattern = /^https:\/\/.+/;
  if (!urlPattern.test(formData.appUrl)) {
    appUrlError.value = '请输入有效 URL。';
    return;
  }

  // 检查是否已存在
  try {
    // const exists = await checkAppUrlAPI(formData.appUrl);
    const exists = Math.random() > 0.8; // 模拟20%概率已存在

    if (exists) {
      appUrlError.value = '添加失败：您的账户中已经添加了这个app。';
    } else {
      appUrlError.value = '';
    }
  } catch (error) {
    console.error('检查App URL失败:', error);
  }
};

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    region: 'overseas',
    icon: '',
    appName: '',
    appType: '',
    os: '',
    iosStatus: '',
    appStoreUrl: '',
    country: '',
    appId: '',
    androidStatus: '',
    googlePlayUrl: '',
    packageName: '',
    channelName: '',
    appUrl: '',
    currency: '',
    timezone: '',
  });

  clearErrors();
  formRef.value?.resetFields();
};

// 关闭抽屉
const handleClose = () => {
  resetForm();
  visible.value = false;
};

// 提交表单
const handleSubmit = async () => {
  if (!formRef.value) return;

  // 检查是否有错误信息
  if (
    appNameError.value ||
    appStoreUrlError.value ||
    appIdError.value ||
    googlePlayUrlError.value ||
    packageNameError.value ||
    appUrlError.value
  ) {
    ElMessage.error('请先解决表单中的错误');
    return;
  }

  try {
    await formRef.value.validate();

    submitting.value = true;

    // 模拟API调用
    await new Promise((resolve) => setTimeout(resolve, 2000));

    ElMessage.success('应用创建成功');
    emit('success', { ...formData });
    handleClose();
  } catch (error) {
    console.error('表单验证失败:', error);
  } finally {
    submitting.value = false;
  }
};

// 监听抽屉打开，重置表单
watch(visible, (newVal) => {
  if (newVal) {
    resetForm();
  }
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.create-app-drawer {
  // 自定义头部样式
  .custom-drawer-header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding-bottom: 20px;
    border-bottom: 1px solid #e5e7eb;
    margin-bottom: 0;
    background: #fff;

    .drawer-title {
      font-size: 16px;
      font-weight: 600;
      color: #1f2937;
    }

    .close-button {
      padding: 4px;
      color: #6b7280;
      transition: color 0.2s;

      &:hover {
        color: #374151;
      }

      .el-icon {
        font-size: 18px;
      }
    }
  }

  :deep(.el-drawer__header) {
    margin-bottom: 0px !important;
  }

  :deep(.el-drawer__body) {
    padding: 0;
    display: flex;
    flex-direction: column;
  }
}

.drawer-content {
  flex: 1;
  padding: 0 24px;
  overflow-y: auto;
}

.create-app-form {
  .el-form-item {
    margin-bottom: 24px;

    :deep(.el-form-item__label) {
      font-weight: 500;
      color: $text-dark;
    }
  }
}

.icon-upload-container {
  @include display-flex;
  gap: 16px;
  align-items: flex-start;
}

.icon-uploader {
  :deep(.el-upload) {
    border: 2px dashed $border-color;
    border-radius: $border-radius-xs;
    cursor: pointer;
    position: relative;
    overflow: hidden;
    transition: border-color 0.3s;

    &:hover {
      border-color: $primary-color;
    }
  }
}

.icon-preview {
  position: relative;
  width: 80px;
  height: 80px;
  border-radius: $border-radius-xs;
  overflow: hidden;

  img {
    width: 100%;
    height: 100%;
    object-fit: cover;
  }

  .icon-overlay {
    position: absolute;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    @include flex-center-all;
    opacity: 0;
    transition: opacity 0.3s;

    .el-icon {
      color: white;
      font-size: 20px;
    }
  }

  &:hover .icon-overlay {
    opacity: 1;
  }
}

.icon-placeholder {
  width: 80px;
  height: 80px;
  @include flex-center-all;
  flex-direction: column;
  color: $text-light;

  .icon-plus {
    font-size: 24px;
    margin-bottom: 8px;
  }

  .upload-text {
    font-size: 12px;
  }
}

.upload-tips {
  color: $text-light;
  font-size: 12px;
  line-height: 1.5;

  p {
    margin: 0;
  }
}

.error-message {
  color: $error-color;
  font-size: 12px;
  margin-top: 4px;
  line-height: 1.4;
}

.drawer-footer {
  padding: 20px 24px 0 24px;
  border-top: 1px solid $border-color;
  @include display-flex;
  justify-content: flex-end;
  gap: 12px;
  background: $bg-white;
}

// 响应式设计
@include mobile {
  .create-app-drawer {
    :deep(.el-drawer) {
      width: 100% !important;
    }
  }

  .drawer-content {
    padding: 16px;
  }

  .create-app-form {
    :deep(.el-form-item__label) {
      width: 100px !important;
    }
  }

  .icon-upload-container {
    flex-direction: column;
    align-items: center;
  }

  .drawer-footer {
    padding: 12px 16px;

    .el-button {
      flex: 1;
    }
  }
}
</style>
