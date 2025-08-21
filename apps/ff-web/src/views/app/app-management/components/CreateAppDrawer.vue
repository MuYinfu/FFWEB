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
          <el-radio-group
            v-model="formData.region"
            @change="handleRegionChange"
          >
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
              :on-change="handleIconChange"
              action="#"
              :auto-upload="false"
              :disabled="iconUploading"
            >
              <div v-if="iconUploading" class="icon-uploading">
                <el-icon class="is-loading"><Loading /></el-icon>
                <div class="upload-text">上传中...</div>
              </div>
              <div v-else-if="formData.icon" class="icon-preview">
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
          />
        </el-form-item>

        <!-- 应用类型 -->
        <el-form-item label="应用类型" prop="appType" required>
          <el-select v-model="formData.appType" placeholder="请选择应用类型">
            <!-- 中国版应用类型 -->
            <template v-if="formData.region === RegionTab.CHINA">
              <el-option label="电商零售" :value="AppType.ECOMMERCE" />
              <el-option label="游戏娱乐" :value="AppType.GAME_ENTERTAINMENT" />
              <el-option label="金融借贷" :value="AppType.FINANCE_LENDING" />
              <el-option label="旅游出行" :value="AppType.TRAVEL_TRANSPORT" />
              <el-option label="在线教育" :value="AppType.ONLINE_EDUCATION" />
              <el-option label="小说阅读" :value="AppType.NOVEL_READING" />
              <el-option label="其他行业" :value="AppType.OTHER_INDUSTRY" />
            </template>
            <!-- 海外版应用类型 -->
            <template v-else>
              <el-option label="游戏" :value="AppType.GAME" />
              <el-option label="阅读" :value="AppType.READING" />
              <el-option label="娱乐影音" :value="AppType.ENTERTAINMENT" />
              <el-option label="金融" :value="AppType.FINANCE" />
              <el-option label="在线教育" :value="AppType.EDUCATION" />
              <el-option label="电信增值" :value="AppType.TELECOM" />
              <el-option label="出行-网约车" :value="AppType.RIDE_HAILING" />
              <el-option label="出行-酒旅" :value="AppType.TRAVEL" />
              <el-option label="出行-航空" :value="AppType.AVIATION" />
            </template>
          </el-select>
        </el-form-item>

        <!-- OS选择 -->
        <el-form-item label="OS" prop="os" required>
          <el-radio-group v-model="formData.os" @change="handleOSChange">
            <el-radio :value="OSType.IOS">iOS</el-radio>
            <el-radio :value="OSType.ANDROID">Android</el-radio>
          </el-radio-group>
        </el-form-item>

        <!-- iOS配置 - 仅海外版显示 -->
        <template
          v-if="
            formData.os === OSType.IOS && formData.region === RegionTab.OVERSEAS
          "
        >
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
            <el-form-item label="应用ID" prop="appId" required>
              <el-input
                v-model="formData.appId"
                placeholder="请输入应用ID"
                maxlength="20"
              />
            </el-form-item>

            <!-- App Store Connect 配置标题 -->
            <div
              style="
                margin-bottom: 16px;
                font-weight: 500;
                display: flex;
                align-items: center;
                gap: 8px;
                cursor: pointer;
              "
            >
              App Store Connect
              <el-tooltip
                effect="dark"
                placement="top"
                popper-class="api-help-tooltip"
              >
                <template #content>
                  <div class="tooltip-content">
                    <p>
                      1.登录您的App Store Connect账户，选择用户与权限(Users and
                      Access)，然后选择集成(Integrations) 标签页。
                    </p>
                    <p>2.选择App Store Connect API，按照说明生成API key。</p>
                    <p>
                      3.为密钥输入名称并选择角色。该密钥应当具有Apple管理员(Admin)或应用经理(App
                      Manager)权限。然后选择生成(Generate)。
                    </p>
                    <p>
                      4.现在您可以看到Key ID和Private
                      Key了。注意：API密钥会被安全存储且只用于iOS验证目的。
                    </p>
                  </div>
                </template>
                <el-icon class="help-icon"><QuestionFilled /></el-icon>
              </el-tooltip>
            </div>

            <el-form-item label="Private Key" prop="privateKey" required>
              <el-input
                v-model="formData.privateKey"
                type="textarea"
                :rows="4"
                placeholder="请输入Private Key"
                maxlength="500"
                show-word-limit
              />
            </el-form-item>

            <el-form-item label="Key ID" prop="keyId" required>
              <el-input
                v-model="formData.keyId"
                placeholder="请输入Key ID"
                maxlength="20"
              />
            </el-form-item>

            <el-form-item label="Issuer ID" prop="issuerId" required>
              <el-input
                v-model="formData.issuerId"
                placeholder="请输入Issuer ID"
                maxlength="50"
              />
            </el-form-item>
          </template>

          <!-- App Store待批准/未发布配置 -->
          <template v-if="formData.iosStatus === 'pending'">
            <el-form-item label="Bundle" prop="bundle" required>
              <el-input
                v-model="formData.bundle"
                placeholder="com.publisher.name"
                maxlength="50"
              />
            </el-form-item>
          </template>
        </template>

        <!-- Android配置 - 仅海外版显示 -->
        <template
          v-if="
            formData.os === OSType.ANDROID &&
            formData.region === RegionTab.OVERSEAS
          "
        >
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
            <el-form-item label="安卓包名" prop="packageName" required>
              <el-input
                v-model="formData.packageName"
                placeholder="com.publisher.name"
                maxlength="50"
              />
            </el-form-item>
          </template>

          <!-- Google Play待批准/未发布配置 -->
          <template v-if="formData.androidStatus === 'googleplay-pending'">
            <el-form-item label="安卓包名" prop="packageName" required>
              <el-input
                v-model="formData.packageName"
                placeholder="com.publisher.name"
                maxlength="50"
              />
            </el-form-item>
          </template>

          <!-- 三方应用商店上架配置 -->
          <template v-if="formData.androidStatus === 'thirdparty'">
            <el-form-item label="安卓包名" prop="packageName" required>
              <el-input
                v-model="formData.packageName"
                placeholder="com.publisher.name"
                maxlength="50"
              />
            </el-form-item>

            <el-form-item label="渠道名称" prop="channelName">
              <el-input
                v-model="formData.channelName"
                placeholder="Huawei"
                maxlength="50"
              />
            </el-form-item>

            <el-form-item label="App URL" prop="appUrl" required>
              <el-input
                v-model="formData.appUrl"
                placeholder="https://example.com/app"
                maxlength="200"
              />
            </el-form-item>
          </template>
        </template>

        <!-- 海外版通用配置 - 货币类型 -->
        <template v-if="formData.region === RegionTab.OVERSEAS && formData.os">
          <el-form-item label="货币类型" prop="currency" required>
            <el-select v-model="formData.currency" placeholder="请选择货币类型">
              <el-option label="美元 (USD)" value="USD" />
              <el-option label="欧元 (EUR)" value="EUR" />
              <el-option label="英镑 (GBP)" value="GBP" />
              <el-option label="日元 (JPY)" value="JPY" />
              <el-option label="澳元 (AUD)" value="AUD" />
              <el-option label="加元 (CAD)" value="CAD" />
              <el-option label="瑞士法郎 (CHF)" value="CHF" />
              <el-option label="人民币 (CNY)" value="CNY" />
              <el-option label="丹麦克朗 (DKK)" value="DKK" />
              <el-option label="港币 (HKD)" value="HKD" />
              <el-option label="挪威克朗 (NOK)" value="NOK" />
              <el-option label="新西兰元 (NZD)" value="NZD" />
              <el-option label="波兰兹罗提 (PLN)" value="PLN" />
              <el-option label="瑞典克朗 (SEK)" value="SEK" />
              <el-option label="新加坡元 (SGD)" value="SGD" />
            </el-select>
          </el-form-item>
        </template>

        <!-- 海外安卓版通用配置 - 时区 -->
        <template
          v-if="
            formData.region === RegionTab.OVERSEAS &&
            formData.os === OSType.ANDROID
          "
        >
          <el-form-item label="时区" prop="timezone" required>
            <el-select v-model="formData.timezone" placeholder="请选择时区">
              <el-option label="UTC-12" value="UTC-12" />
              <el-option label="UTC-11" value="UTC-11" />
              <el-option label="UTC-10" value="UTC-10" />
              <el-option label="UTC-9" value="UTC-9" />
              <el-option label="UTC-8" value="UTC-8" />
              <el-option label="UTC-7" value="UTC-7" />
              <el-option label="UTC-6" value="UTC-6" />
              <el-option label="UTC-5" value="UTC-5" />
              <el-option label="UTC-4" value="UTC-4" />
              <el-option label="UTC-3" value="UTC-3" />
              <el-option label="UTC-2" value="UTC-2" />
              <el-option label="UTC-1" value="UTC-1" />
              <el-option label="UTC+0" value="UTC+0" />
              <el-option label="UTC+1" value="UTC+1" />
              <el-option label="UTC+2" value="UTC+2" />
              <el-option label="UTC+3" value="UTC+3" />
              <el-option label="UTC+4" value="UTC+4" />
              <el-option label="UTC+5" value="UTC+5" />
              <el-option label="UTC+6" value="UTC+6" />
              <el-option label="UTC+7" value="UTC+7" />
              <el-option label="UTC+8" value="UTC+8" />
              <el-option label="UTC+9" value="UTC+9" />
              <el-option label="UTC+10" value="UTC+10" />
              <el-option label="UTC+11" value="UTC+11" />
              <el-option label="UTC+12" value="UTC+12" />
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
import {
  Plus,
  Edit,
  Close,
  QuestionFilled,
  Loading,
} from '@element-plus/icons-vue';
import type { FormInstance, FormRules, UploadProps } from 'element-plus';
import {
  AppType,
  OSType,
  RegionTab,
  type CreateAppFormData,
  type CreateAppRequest,
} from '@/types/app';
import { uploadSdkFile } from '@/api/sdk';
import { createApp } from '@/api/app';

interface Props {
  modelValue: boolean;
  activeTab?: RegionTab; // 当前激活的标签页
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
const iconUploading = ref(false);

// 表单数据
const formData = reactive<CreateAppFormData>({
  region: props.activeTab || RegionTab.OVERSEAS, // 根据activeTab设置默认值
  icon: '',
  appName: '',
  appType: '' as AppType,
  os: '' as OSType,
  // iOS相关
  iosStatus: '',
  appStoreUrl: '',
  country: '',
  appId: '',
  privateKey: '',
  keyId: '',
  issuerId: '',
  bundle: '',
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
  };

  // iOS相关验证 - 仅海外版需要
  if (formData.os === OSType.IOS && formData.region === RegionTab.OVERSEAS) {
    rules.iosStatus = [
      { required: true, message: '请选择上架状态', trigger: 'change' },
    ];

    if (formData.iosStatus === 'published') {
      rules.appId = [
        { required: true, message: '请输入应用ID', trigger: 'blur' },
        { max: 20, message: '应用ID不能超过20个字符', trigger: 'blur' },
      ];

      rules.privateKey = [
        { required: true, message: '请输入Private Key', trigger: 'blur' },
        { max: 500, message: 'Private Key不能超过500个字符', trigger: 'blur' },
      ];

      rules.keyId = [
        { required: true, message: '请输入Key ID', trigger: 'blur' },
        { max: 20, message: 'Key ID不能超过20个字符', trigger: 'blur' },
      ];

      rules.issuerId = [
        { required: true, message: '请输入Issuer ID', trigger: 'blur' },
        { max: 50, message: 'Issuer ID不能超过50个字符', trigger: 'blur' },
      ];

      rules.currency = [
        { required: true, message: '请选择货币类型', trigger: 'change' },
      ];
    }

    if (formData.iosStatus === 'pending') {
      rules.bundle = [
        { required: true, message: '请输入Bundle', trigger: 'blur' },
        { max: 50, message: 'Bundle不能超过50个字符', trigger: 'blur' },
      ];

      rules.currency = [
        { required: true, message: '请选择货币类型', trigger: 'change' },
      ];
    }
  }

  // Android相关验证 - 仅海外版需要
  if (
    formData.os === OSType.ANDROID &&
    formData.region === RegionTab.OVERSEAS
  ) {
    rules.androidStatus = [
      { required: true, message: '请选择上架状态', trigger: 'change' },
    ];

    // Google Play已上架
    if (formData.androidStatus === 'googleplay-published') {
      rules.packageName = [
        { required: true, message: '请输入安卓包名', trigger: 'blur' },
        { max: 50, message: '包名不能超过50个字符', trigger: 'blur' },
      ];

      rules.currency = [
        { required: true, message: '请选择货币类型', trigger: 'change' },
      ];
    }

    // Google Play待批准/未发布
    if (formData.androidStatus === 'googleplay-pending') {
      rules.packageName = [
        { required: true, message: '请输入安卓包名', trigger: 'blur' },
        { max: 50, message: '包名不能超过50个字符', trigger: 'blur' },
      ];

      rules.currency = [
        { required: true, message: '请选择货币类型', trigger: 'change' },
      ];
    }

    // 三方应用商店上架
    if (formData.androidStatus === 'thirdparty') {
      rules.packageName = [
        { required: true, message: '请输入安卓包名', trigger: 'blur' },
        { max: 50, message: '包名不能超过50个字符', trigger: 'blur' },
      ];

      rules.appUrl = [
        { required: true, message: '请输入App URL', trigger: 'blur' },
        { max: 200, message: 'URL不能超过200个字符', trigger: 'blur' },
      ];

      rules.currency = [
        { required: true, message: '请选择货币类型', trigger: 'change' },
      ];
    }

    // 海外版Android需要时区
    if (
      formData.region === RegionTab.OVERSEAS &&
      formData.os === OSType.ANDROID
    ) {
      rules.timezone = [
        { required: true, message: '请选择时区', trigger: 'change' },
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

  return true; // 允许文件选择
};

// 处理文件选择变化
const handleIconChange = async (file: { raw?: File }) => {
  if (!file.raw) return;

  // 开始上传图标
  iconUploading.value = true;
  try {
    const response = await uploadSdkFile(file.raw);
    formData.icon = response.url;
    ElMessage.success('图标上传成功');
  } catch (error) {
    console.error('图标上传失败:', error);
    ElMessage.error('图标上传失败，请重试');
  } finally {
    iconUploading.value = false;
  }
};

// 地区变化处理
const handleRegionChange = () => {
  // 清空应用类型，因为不同地区的应用类型不同
  formData.appType = '' as AppType;

  // 如果切换到中国版，清空海外版相关字段
  if (formData.region === RegionTab.CHINA) {
    formData.iosStatus = '';
    formData.androidStatus = '';
    formData.appStoreUrl = '';
    formData.country = '';
    formData.appId = '';
    formData.privateKey = '';
    formData.keyId = '';
    formData.issuerId = '';
    formData.bundle = '';
    formData.googlePlayUrl = '';
    formData.packageName = '';
    formData.channelName = '';
    formData.appUrl = '';
    formData.currency = '';
    formData.timezone = '';
  }
};

// OS变化处理
const handleOSChange = () => {
  // 清空相关字段
  formData.iosStatus = '';
  formData.androidStatus = '';
  formData.appStoreUrl = '';
  formData.country = '';
  formData.appId = '';
  formData.privateKey = '';
  formData.keyId = '';
  formData.issuerId = '';
  formData.bundle = '';
  formData.googlePlayUrl = '';
  formData.packageName = '';
  formData.channelName = '';
  formData.appUrl = '';
  formData.currency = '';
  formData.timezone = '';
};

// iOS状态变化处理
const handleIOSStatusChange = () => {
  formData.appStoreUrl = '';
  formData.country = '';
  formData.appId = '';
  formData.privateKey = '';
  formData.keyId = '';
  formData.issuerId = '';
  formData.bundle = '';
};

// Android状态变化处理
const handleAndroidStatusChange = () => {
  formData.googlePlayUrl = '';
  formData.packageName = '';
  formData.channelName = '';
  formData.appUrl = '';
};

// 重置表单
const resetForm = () => {
  Object.assign(formData, {
    region: props.activeTab || RegionTab.OVERSEAS,
    icon: '',
    appName: '',
    appType: '',
    os: '',
    iosStatus: '',
    appStoreUrl: '',
    country: '',
    appId: '',
    privateKey: '',
    keyId: '',
    issuerId: '',
    bundle: '',
    androidStatus: '',
    googlePlayUrl: '',
    packageName: '',
    channelName: '',
    appUrl: '',
    currency: '',
    timezone: '',
  });

  formRef.value?.resetFields();
};

// 关闭抽屉
const handleClose = () => {
  resetForm();
  visible.value = false;
};

// 提交表单
const handleSubmit = () => {
  if (!formRef.value) return;

  formRef.value.validate((val) => {
    if (val) {
      submitting.value = true;

      // 构造API请求数据
      const requestData: CreateAppRequest = {
        app: {
          app_name: formData.appName,
          package_name: formData.packageName || '',
          region: formData.region === RegionTab.CHINA ? '中国' : '海外',
          os: formData.os === OSType.IOS ? 1 : 2,
          app_type: formData.appType,
          online_status: getOnlineStatus(),
          image_url: formData.icon || '',
          currency_symbol: formData.currency || '',
          channnel_name: formData.channelName || '',
        },
      };

      // 调用创建应用API
      createApp(requestData)
        .then(() => {
          emit('success', { ...formData });
          handleClose();
        })
        .finally(() => {
          submitting.value = false;
        });
    }
  });
};

// 获取上线状态
const getOnlineStatus = (): number => {
  if (formData.os === OSType.IOS) {
    switch (formData.iosStatus) {
      case 'published':
        return 1; // 已上线
      case 'pending':
        return 2; // 待审核
      case 'unpublished':
        return 3; // 未发布
      default:
        return 2;
    }
  } else {
    switch (formData.androidStatus) {
      case 'published':
        return 1; // 已上线
      case 'pending':
        return 2; // 待审核
      case 'unpublished':
        return 3; // 未发布
      default:
        return 2;
    }
  }
};

// 监听抽屉打开，重置表单
watch(visible, (newVal) => {
  if (newVal) {
    resetForm();
  }
});

// 监听activeTab变化，同步更新region
watch(
  () => props.activeTab,
  (newTab) => {
    if (newTab && formData.region !== newTab) {
      formData.region = newTab;
      handleRegionChange();
    }
  }
);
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

.icon-uploading {
  width: 80px;
  height: 80px;
  @include flex-center-all;
  flex-direction: column;
  color: $primary-color;
  background-color: #f5f7fa;

  .el-icon {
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

.drawer-footer {
  padding: 20px 24px 0 24px;
  border-top: 1px solid $border-color;
  @include display-flex;
  justify-content: flex-end;
  gap: 12px;
}

// 配置标题样式
.config-section-title {
  @include display-flex;
  align-items: center;
  gap: 8px;
  margin-bottom: 16px;

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: $text-dark;
  }

  .help-icon {
    color: $text-light;
    cursor: pointer;
    transition: color 0.3s;

    &:hover {
      color: $primary-color;
    }
  }
}

// 错误信息样式
.error-message {
  color: #f56565;
  font-size: 12px;
  margin-top: 4px;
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
