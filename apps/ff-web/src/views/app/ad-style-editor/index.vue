<template>
  <div class="ad-style-editor">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2>广告样式编辑</h2>
    </div>

    <div class="editor-content">
      <!-- 左侧内容区 -->
      <div class="left-content">
        <!-- 应用信息和广告位类型 -->
        <div class="section app-and-ad-info">
          <div class="info-row">
            <!-- 应用信息 -->
            <div class="app-info-block">
              <h3 class="block-title">应用信息</h3>
              <div class="app-card">
                <img :src="appInfo.logo" alt="App Logo" class="app-logo" />
                <div class="app-details">
                  <div class="app-name">{{ appInfo.name }}</div>
                  <div class="app-meta">
                    <el-tag size="small" type="info">{{
                      appInfo.industry
                    }}</el-tag>
                    <el-tag size="small" type="primary">{{
                      appInfo.os
                    }}</el-tag>
                  </div>
                </div>
              </div>
            </div>

            <!-- 广告位类型 -->
            <div class="ad-type-block">
              <h3 class="block-title">广告位类型</h3>
              <div class="ad-type-info">
                <el-tag type="success" size="large">{{ adTypeLabel }}</el-tag>
              </div>
            </div>
          </div>
        </div>

        <!-- 广告样式部分 -->
        <!-- 信息流广告样式 -->
        <AdStyleSection
          v-if="adType === 'feed'"
          ref="adStyleRef"
          :app-info="appInfo"
          :ad-type="adType"
          @update:selected-templates="handleSelectedTemplatesUpdate"
          @update:material-type="handleMaterialTypeUpdate"
        />

        <!-- 开屏广告样式 -->
        <SplashAdStyleSection
          v-if="adType === 'splash'"
          ref="splashAdStyleRef"
          :app-info="appInfo"
          :ad-type="adType"
          @update:orientation="handleOrientationUpdate"
          @update:config="handleSplashConfigUpdateGeneric"
        />

        <!-- 插屏广告样式 -->
        <InterstitialAdStyleSection
          v-if="adType === 'interstitial'"
          ref="interstitialAdStyleRef"
          :app-info="appInfo"
          :ad-type="adType"
          @update:selected-templates="handleInterstitialTemplatesUpdate"
          @update:material-type="handleInterstitialMaterialTypeUpdate"
        />

        <!-- Banner广告样式 -->
        <BannerAdStyleSection
          v-if="adType === 'banner'"
          ref="bannerAdStyleRef"
          :app-info="appInfo"
          :ad-type="adType"
          @update:selected-sizes="handleBannerSizesUpdate"
          @update:carousel-type="handleBannerCarouselTypeUpdate"
        />

        <!-- 激励视频广告样式 -->
        <RewardAdStyleSection
          v-if="adType === 'reward'"
          ref="rewardAdStyleRef"
          :app-info="appInfo"
          :ad-type="adType"
          @update:orientation="handleRewardOrientationUpdate"
          @update:config="handleRewardConfigUpdate"
        />
      </div>

      <!-- 右侧预览区 -->
      <div class="right-preview">
        <div class="preview-container">
          <h3 class="preview-title">广告模版预览</h3>

          <!-- Tab导航 -->
          <div class="preview-tabs" v-if="hasSelectedTemplates">
            <el-tabs v-model="activePreviewTab" @tab-change="handleTabChange">
              <el-tab-pane
                v-for="template in getSelectedTemplatesList"
                :key="template.id"
                :label="template.name"
                :name="template.id"
              >
                <!-- Tab内容在下方显示 -->
              </el-tab-pane>
            </el-tabs>
          </div>

          <!-- 预览内容区域 -->
          <div class="preview-content">
            <div v-if="!hasSelectedTemplates" class="no-preview">
              <i class="el-icon-picture"></i>
              <p>请选择素材模版查看预览</p>
            </div>
            <div v-else class="preview-display">
              <div class="template-preview-area">
                <div class="preview-template-card">
                  <!-- 轮播组件 -->
                  <el-carousel
                    v-if="getTemplatePreviewImages(activePreviewTab).length > 1"
                    :interval="4000"
                    height="600px"
                    indicator-position="outside"
                    arrow="never"
                    class="preview-carousel"
                  >
                    <el-carousel-item
                      v-for="(imageUrl, index) in getTemplatePreviewImages(
                        activePreviewTab
                      )"
                      :key="index"
                      class="carousel-item"
                    >
                      <div
                        class="template-preview-image"
                        :class="getTemplatePreviewClass(activePreviewTab)"
                      >
                        <img
                          :src="imageUrl"
                          :alt="`${getCurrentTemplateInfo?.name} 预览 ${index + 1}`"
                          class="preview-image"
                          style="
                            width: 100%;
                            height: 100%;
                            object-fit: contain;
                            max-height: 600px;
                          "
                        />
                      </div>
                    </el-carousel-item>
                  </el-carousel>

                  <!-- 单张图片显示 -->
                  <div
                    v-else
                    class="template-preview-image"
                    :class="getTemplatePreviewClass(activePreviewTab)"
                  >
                    <img
                      v-if="getTemplatePreviewImage(activePreviewTab)"
                      :src="getTemplatePreviewImage(activePreviewTab)"
                      :alt="getCurrentTemplateInfo?.name"
                      class="preview-image"
                      style="width: 100%; height: auto"
                    />
                    <div v-else class="preview-placeholder">
                      {{ getCurrentTemplateInfo?.description }}
                    </div>
                  </div>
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
      <el-button type="primary" @click="handleConfirm">确认</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, onMounted, watch } from 'vue';
import { useRoute, useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';
import AdStyleSection from './components/AdStyleSection.vue';
import SplashAdStyleSection from './components/SplashAdStyleSection.vue';
// @ts-ignore vue-tsc cannot infer this SFC module in current setup.
import InterstitialAdStyleSection from './components/InterstitialAdStyleSection.vue';
// @ts-ignore vue-tsc cannot infer this SFC module in current setup.
import BannerAdStyleSection from './components/BannerAdStyleSection.vue';
import RewardAdStyleSection from './components/RewardAdStyleSection.vue';

// 路由相关
const route = useRoute();
const router = useRouter();

// 应用信息
const appInfo = ref({
  id: '',
  name: 'App Name1',
  logo: new URL('@/assets/app-icon.svg', import.meta.url).href,
  industry: '小说阅读',
  os: 'iOS',
});

// 广告位类型
const adType = ref('feed'); // 从路由参数获取
const adTypeLabel = computed(() => {
  const typeMap: Record<string, string> = {
    feed: '信息流',
    splash: '开屏',
    interstitial: '插屏',
    banner: 'Banner',
    reward: '激励视频',
  };
  return typeMap[adType.value] || '未知类型';
});

// 广告样式组件引用
const adStyleRef = ref<InstanceType<typeof AdStyleSection>>();
const splashAdStyleRef = ref<InstanceType<typeof SplashAdStyleSection>>();
const interstitialAdStyleRef =
  ref<InstanceType<typeof InterstitialAdStyleSection>>();
const bannerAdStyleRef = ref<InstanceType<typeof BannerAdStyleSection>>();
const rewardAdStyleRef = ref<InstanceType<typeof RewardAdStyleSection>>();

// 信息流广告：选中的模版和素材类型
const selectedTemplates = ref<string[]>([]);
const activeMaterialType = ref('image-text');

// 开屏广告：屏幕方向和配置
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

const activeOrientation = ref('portrait');
const splashAdConfig = ref<SplashAdConfig | null>(null);

// 插屏广告：选中的模版和素材类型
const interstitialSelectedTemplates = ref<string[]>([]);
const interstitialMaterialType = ref('fullscreen');

// Banner广告：选中的尺寸和轮播类型
const bannerSelectedSizes = ref<string[]>([]);
const bannerCarouselType = ref('no');

// 激励视频广告：屏幕方向和配置
const rewardActiveOrientation = ref('portrait');
const rewardAdConfig = ref<Record<string, unknown> | null>(null);

// 预览相关
const activePreviewTab = ref('');

// 计算属性：是否有选中的模版
const hasSelectedTemplates = computed(() => {
  if (adType.value === 'feed') {
    return selectedTemplates.value.length > 0;
  } else if (adType.value === 'interstitial') {
    return interstitialSelectedTemplates.value.length > 0;
  } else if (adType.value === 'banner') {
    return bannerSelectedSizes.value.length > 0;
  } else if (adType.value === 'splash') {
    return splashAdConfig.value !== null;
  } else if (adType.value === 'reward') {
    return rewardAdConfig.value !== null;
  }
  return false;
});

// 计算属性：获取选中的模版列表
const getSelectedTemplatesList = computed(() => {
  const templateNames: Record<
    string,
    { name: string; type: string; scene: string; description: string }
  > = {
    // 信息流广告模版
    'top-text-bottom-image': {
      name: '上文下图',
      type: '图文混合',
      scene: '新闻资讯',
      description: '文字在上，图片在下的经典布局',
    },
    'top-image-bottom-text': {
      name: '上图下文',
      type: '图文混合',
      scene: '商品展示',
      description: '图片在上，文字在下的视觉冲击布局',
    },
    'text-overlay': {
      name: '文字浮层',
      type: '图文叠加',
      scene: '品牌宣传',
      description: '文字覆盖在图片上的沉浸式体验',
    },
    vertical: {
      name: '竖版',
      type: '全屏展示',
      scene: '视频内容',
      description: '适合移动端的竖屏全屏展示',
    },
    'left-image-right-text': {
      name: '左图右文',
      type: '图文并列',
      scene: '产品介绍',
      description: '图片和文字左右并列的平衡布局',
    },
    'left-text-right-image': {
      name: '左文右图',
      type: '图文并列',
      scene: '内容阅读',
      description: '文字和图片左右并列的阅读友好布局',
    },
    'three-images': {
      name: '三图',
      type: '多图展示',
      scene: '商品推荐',
      description: '三张图片组合展示，信息丰富',
    },
    // 插屏广告模版
    portrait_image: {
      name: '竖版图片',
      type: '图片素材',
      scene: '全屏展示',
      description: '9:16竖版图片，适合移动端全屏展示',
    },
    portrait_video: {
      name: '竖版视频',
      type: '视频素材',
      scene: '全屏展示',
      description: '9:16竖版视频，沉浸式视频体验',
    },
    portrait_mixed: {
      name: '竖版图片+视频',
      type: '混合素材',
      scene: '全屏展示',
      description: '9:16竖版图片和视频混合展示',
    },
    landscape_image: {
      name: '横版图片',
      type: '图片素材',
      scene: '全屏展示',
      description: '16:9横版图片，适合横屏展示',
    },
    landscape_video: {
      name: '横版视频',
      type: '视频素材',
      scene: '全屏展示',
      description: '16:9横版视频，宽屏视频体验',
    },
    landscape_mixed: {
      name: '横版图片+视频',
      type: '混合素材',
      scene: '全屏展示',
      description: '16:9横版图片和视频混合展示',
    },
    half_portrait_image: {
      name: '半屏竖版图片',
      type: '图片素材',
      scene: '半屏展示',
      description: '9:16竖版图片，半屏展示模式',
    },
    half_portrait_video: {
      name: '半屏竖版视频',
      type: '视频素材',
      scene: '半屏展示',
      description: '9:16竖版视频，半屏展示模式',
    },
    half_portrait_mixed: {
      name: '半屏竖版图片+视频',
      type: '混合素材',
      scene: '半屏展示',
      description: '9:16竖版图片和视频混合，半屏展示',
    },
    half_landscape_image: {
      name: '半屏横版图片',
      type: '图片素材',
      scene: '半屏展示',
      description: '16:9横版图片，半屏展示模式',
    },
    half_landscape_video: {
      name: '半屏横版视频',
      type: '视频素材',
      scene: '半屏展示',
      description: '16:9横版视频，半屏展示模式',
    },
    half_landscape_mixed: {
      name: '半屏横版图片+视频',
      type: '混合素材',
      scene: '半屏展示',
      description: '16:9横版图片和视频混合，半屏展示',
    },
    // 开屏广告模版
    splash_portrait: {
      name: '竖屏开屏',
      type: '开屏广告',
      scene: '应用启动',
      description: '竖屏开屏广告，应用启动时展示',
    },
    splash_landscape: {
      name: '横屏开屏',
      type: '开屏广告',
      scene: '应用启动',
      description: '横屏开屏广告，应用启动时展示',
    },
    // 激励视频广告模版
    reward_portrait_video: {
      name: '竖屏激励视频',
      type: '激励视频',
      scene: '奖励获取',
      description: '竖屏激励视频广告，用户观看获得奖励',
    },
    reward_landscape_video: {
      name: '横屏激励视频',
      type: '激励视频',
      scene: '奖励获取',
      description: '横屏激励视频广告，用户观看获得奖励',
    },
    // Banner广告模版
    size_300x150: {
      name: '300×150',
      type: 'Banner广告',
      scene: '横幅展示',
      description: '300*150dp/pt 标准横幅广告尺寸',
    },
    size_300x200: {
      name: '300×200',
      type: 'Banner广告',
      scene: '横幅展示',
      description: '300*200dp/pt 中等横幅广告尺寸',
    },
    size_300x250: {
      name: '300×250',
      type: 'Banner广告',
      scene: '横幅展示',
      description: '300*250dp/pt 大型横幅广告尺寸',
    },
    size_300x130: {
      name: '300×130',
      type: 'Banner广告',
      scene: '横幅展示',
      description: '300*130dp/pt 紧凑横幅广告尺寸',
    },
    size_300x45: {
      name: '300×45',
      type: 'Banner广告',
      scene: '横幅展示',
      description: '300*45dp/pt 窄条横幅广告尺寸',
    },
    size_300x75: {
      name: '300×75',
      type: 'Banner广告',
      scene: '横幅展示',
      description: '300*75dp/pt 小型横幅广告尺寸',
    },
    size_300x50: {
      name: '300×50',
      type: 'Banner广告',
      scene: '横幅展示',
      description: '300*50dp/pt 迷你横幅广告尺寸',
    },
    size_345x194: {
      name: '345×194',
      type: 'Banner广告',
      scene: '横幅展示',
      description: '345*195dp/pt 宽屏横幅广告尺寸',
    },
  };

  let templates: string[] = [];
  if (adType.value === 'feed') {
    templates = selectedTemplates.value;
  } else if (adType.value === 'interstitial') {
    templates = interstitialSelectedTemplates.value;
  } else if (adType.value === 'banner') {
    templates = bannerSelectedSizes.value;
  } else if (adType.value === 'splash') {
    // 开屏广告只显示当前选中的屏幕方向
    templates = [];
    if (splashAdConfig.value) {
      const orientation = splashAdConfig.value.orientation;
      if (orientation === 'splash_portrait') {
        templates.push('splash_portrait');
      } else if (orientation === 'splash_landscape') {
        templates.push('splash_landscape');
      }
    }
  } else if (adType.value === 'reward') {
    // 激励视频广告只显示当前选中的屏幕方向
    templates = [];
    if (rewardAdConfig.value) {
      const config = rewardAdConfig.value as {
        orientation: string;
      };
      if (config.orientation === 'reward_portrait_video') {
        templates.push('reward_portrait_video');
      } else if (config.orientation === 'reward_landscape_video') {
        templates.push('reward_landscape_video');
      }
    }
  }

  return templates.map((id) => ({
    id,
    ...(templateNames[id] || {
      name: '未知模版',
      type: '未知',
      scene: '未知',
      description: '未知模版类型',
    }),
  }));
});

// 计算属性：获取当前选中tab的模版信息
const getCurrentTemplateInfo = computed(() => {
  return getSelectedTemplatesList.value.find(
    (template) => template.id === activePreviewTab.value
  );
});

// 获取模版预览图片路径
const getTemplatePreviewImage = (templateId: string) => {
  const previewImageMap: Record<string, string> = {
    // 信息流广告预览图片
    'top-text-bottom-image': new URL(
      '@/assets/image/ad-style/feed-text-top-image-bottom-preview.png',
      import.meta.url
    ).href,
    'top-image-bottom-text': new URL(
      '@/assets/image/ad-style/feed-image-top-text-bottom-preview.png',
      import.meta.url
    ).href,
    'text-overlay': new URL(
      '@/assets/image/ad-style/feed-text-overlay-preview.png',
      import.meta.url
    ).href,
    vertical: new URL(
      '@/assets/image/ad-style/feed-vertical-layout-preview.png',
      import.meta.url
    ).href,
    'left-image-right-text': new URL(
      '@/assets/image/ad-style/feed-image-left-text-right-preview.png',
      import.meta.url
    ).href,
    'left-text-right-image': new URL(
      '@/assets/image/ad-style/feed-text-left-image-right-preview.png',
      import.meta.url
    ).href,
    'three-images': new URL(
      '@/assets/image/ad-style/feed-three-images-preview.png',
      import.meta.url
    ).href,
    // 插屏广告预览图片 - 竖版模版
    portrait_image: new URL(
      '@/assets/image/ad-style/interstitial-portrait-image-preview.png',
      import.meta.url
    ).href,
    portrait_video: new URL(
      '@/assets/image/ad-style/interstitial-portrait-video-preview.png',
      import.meta.url
    ).href,
    portrait_mixed: new URL(
      '@/assets/image/ad-style/interstitial-portrait-video-preview.png',
      import.meta.url
    ).href,
    half_portrait_image: new URL(
      '@/assets/image/ad-style/interstitial-portrait-half-image-preview.png',
      import.meta.url
    ).href,
    half_portrait_video: new URL(
      '@/assets/image/ad-style/interstitial-portrait-half-video-preview.png',
      import.meta.url
    ).href,
    half_portrait_mixed: new URL(
      '@/assets/image/ad-style/interstitial-portrait-half-video-preview.png',
      import.meta.url
    ).href,
    // 插屏广告预览图片 - 横版模版
    landscape_image: new URL(
      '@/assets/image/ad-style/interstitial-landscape-image-preview.png',
      import.meta.url
    ).href,
    landscape_video: new URL(
      '@/assets/image/ad-style/interstitial-landscape-video-preview.png',
      import.meta.url
    ).href,
    landscape_mixed: new URL(
      '@/assets/image/ad-style/interstitial-landscape-video-preview.png',
      import.meta.url
    ).href,
    half_landscape_image: new URL(
      '@/assets/image/ad-style/interstitial-landscape-half-image-preview.png',
      import.meta.url
    ).href,
    half_landscape_video: new URL(
      '@/assets/image/ad-style/interstitial-landscape-half-video-preview.png',
      import.meta.url
    ).href,
    half_landscape_mixed: new URL(
      '@/assets/image/ad-style/interstitial-landscape-half-video-preview.png',
      import.meta.url
    ).href,
    // Banner广告预览图片
    size_300x150: new URL(
      '@/assets/image/ad-style/banner-300x150-preview.png',
      import.meta.url
    ).href,
    size_300x200: new URL(
      '@/assets/image/ad-style/banner-300x200-preview.png',
      import.meta.url
    ).href,
    size_300x250: new URL(
      '@/assets/image/ad-style/banner-300x250-preview.png',
      import.meta.url
    ).href,
    size_300x130: new URL(
      '@/assets/image/ad-style/banner-300x130-preview.png',
      import.meta.url
    ).href,
    size_300x45: new URL(
      '@/assets/image/ad-style/banner-300x45-preview.png',
      import.meta.url
    ).href,
    size_300x75: new URL(
      '@/assets/image/ad-style/banner-300x75-preview.png',
      import.meta.url
    ).href,
    size_300x50: new URL(
      '@/assets/image/ad-style/banner-300x50-preview.png',
      import.meta.url
    ).href,
    size_345x194: new URL(
      '@/assets/image/ad-style/banner-345x194-preview.png',
      import.meta.url
    ).href,
    // 开屏广告预览图片
    splash_portrait: new URL(
      '@/assets/image/ad-style/splash-portrait-preview.png',
      import.meta.url
    ).href,
    splash_landscape: new URL(
      '@/assets/image/ad-style/splash-landscape-preview.svg',
      import.meta.url
    ).href,
    // 激励视频广告预览图片
    reward_portrait_video: new URL(
      '@/assets/image/ad-style/reward-portrait-video-preview.png',
      import.meta.url
    ).href,
    reward_landscape_video: new URL(
      '@/assets/image/ad-style/reward-landscape-video-preview.png',
      import.meta.url
    ).href,
  };

  return previewImageMap[templateId] || '';
};

// 获取模版预览图片数组（支持轮播）
const getTemplatePreviewImages = (templateId: string) => {
  // 定义每个模版对应的多张预览图片
  const previewImagesMap: Record<string, string[]> = {
    // 信息流广告预览图片（多张预览图示例）
    reward_portrait_video: [
      new URL(
        '@/assets/image/ad-style/reward-portrait-video-preview1.png',
        import.meta.url
      ).href,
      new URL(
        '@/assets/image/ad-style/reward-portrait-video-preview2.png',
        import.meta.url
      ).href,
    ],
    reward_landscape_video: [
      new URL(
        '@/assets/image/ad-style/reward-landscape-video-preview1.png',
        import.meta.url
      ).href,
      new URL(
        '@/assets/image/ad-style/reward-landscape-video-preview2.png',
        import.meta.url
      ).href,
    ],
  };

  // 如果有多张预览图，返回数组；否则返回单张图片的数组
  if (previewImagesMap[templateId]) {
    return previewImagesMap[templateId];
  }

  // 如果没有定义多张预览图，返回单张图片的数组
  const singleImage = getTemplatePreviewImage(templateId);
  return singleImage ? [singleImage] : [];
};

// 处理tab切换
const handleTabChange = (tabName: string) => {
  activePreviewTab.value = tabName;
};

// 监听选中模版变化，自动设置第一个tab为激活状态
watch(
  getSelectedTemplatesList,
  (
    newList: Array<{
      id: string;
      name: string;
      type: string;
      scene: string;
      description: string;
    }>
  ) => {
    if (newList.length > 0 && !activePreviewTab.value) {
      activePreviewTab.value = newList[0].id;
    } else if (newList.length === 0) {
      activePreviewTab.value = '';
    } else if (
      !newList.find((t: { id: string }) => t.id === activePreviewTab.value)
    ) {
      activePreviewTab.value = newList[0].id;
    }
  },
  { immediate: true }
);

// 处理选中模版更新
const handleSelectedTemplatesUpdate = (templates: string[]) => {
  selectedTemplates.value = templates;
};

// 处理素材类型更新
const handleMaterialTypeUpdate = (materialType: string) => {
  activeMaterialType.value = materialType;
};

// 处理开屏广告屏幕方向更新
const handleOrientationUpdate = (orientation: string) => {
  activeOrientation.value = orientation;
  // 触发配置更新，确保预览区域能够响应方向变化
  if (splashAdConfig.value) {
    splashAdConfig.value = {
      ...splashAdConfig.value,
      orientation: orientation,
    };
  }
};

// 处理开屏广告配置更新（通用版本）
const handleSplashConfigUpdateGeneric = (config: Record<string, unknown>) => {
  splashAdConfig.value = config as unknown as SplashAdConfig;
};

// 处理插屏广告模版更新
const handleInterstitialTemplatesUpdate = (data: {
  selectedTemplates?: string[];
}) => {
  interstitialSelectedTemplates.value = data.selectedTemplates || [];
};

// 处理插屏广告素材类型更新
const handleInterstitialMaterialTypeUpdate = (materialType: string) => {
  interstitialMaterialType.value = materialType;
};

// 处理Banner广告尺寸更新
const handleBannerSizesUpdate = (data: {
  selectedSizes: string[];
  sizePrices: Record<string, number>;
  carouselType: string;
}) => {
  bannerSelectedSizes.value = data.selectedSizes;
};

// 处理Banner广告轮播类型更新
const handleBannerCarouselTypeUpdate = (carouselType: string) => {
  bannerCarouselType.value = carouselType;
};

// 处理激励视频广告屏幕方向更新
const handleRewardOrientationUpdate = (orientation: string) => {
  rewardActiveOrientation.value = orientation;
  // 触发配置更新，确保预览区域能够响应方向变化
  if (rewardAdConfig.value) {
    rewardAdConfig.value = {
      ...rewardAdConfig.value,
      orientation: orientation,
    };
  }
};

// 处理激励视频广告配置更新
const handleRewardConfigUpdate = (config: Record<string, unknown>) => {
  rewardAdConfig.value = config;
};

// 获取预览样式类
const getTemplatePreviewClass = (templateId: string) => {
  return `preview-${templateId}`;
};

// 确认操作
const handleConfirm = () => {
  if (adType.value === 'feed') {
    // 信息流广告校验
    if (selectedTemplates.value.length === 0) {
      ElMessage.warning('请至少选择一个素材模版');
      return;
    }

    // 从子组件获取选中的模版数据
    const selectedTemplateData =
      adStyleRef.value?.getSelectedTemplateData() || [];

    // 保存信息流广告数据
    console.log('保存信息流广告样式配置:', {
      appId: appInfo.value.id,
      adType: adType.value,
      materialType: activeMaterialType.value,
      templates: selectedTemplateData,
    });
  } else if (adType.value === 'splash') {
    // 开屏广告校验
    if (!splashAdConfig.value) {
      ElMessage.warning('请配置开屏广告样式');
      return;
    }

    const config = splashAdConfig.value;
    const hasValidConfig =
      config.portraitConfig.enabled || config.landscapeConfig.enabled;

    if (!hasValidConfig) {
      ElMessage.warning('请至少为一个屏幕方向配置CPM底价');
      return;
    }

    // 保存开屏广告数据
    console.log('保存开屏广告样式配置:', {
      appId: appInfo.value.id,
      adType: adType.value,
      orientation: config.orientation,
      portraitConfig: config.portraitConfig,
      landscapeConfig: config.landscapeConfig,
    });
  } else if (adType.value === 'interstitial') {
    // 插屏广告校验
    if (interstitialSelectedTemplates.value.length === 0) {
      ElMessage.warning('请至少选择一个素材模版');
      return;
    }

    // 从子组件获取选中的模版数据
    const selectedTemplateData =
      interstitialAdStyleRef.value?.getSelectedTemplateData();

    if (!selectedTemplateData || !selectedTemplateData.hasSelectedTemplates) {
      ElMessage.warning('请选择素材模版并配置CPM底价');
      return;
    }

    // 保存插屏广告数据
    console.log('保存插屏广告样式配置:', {
      appId: appInfo.value.id,
      adType: adType.value,
      materialType: selectedTemplateData.materialType,
      templates: selectedTemplateData.selectedTemplates,
    });
  } else if (adType.value === 'banner') {
    // Banner广告校验
    if (bannerSelectedSizes.value.length === 0) {
      ElMessage.warning('请至少选择一个广告尺寸');
      return;
    }

    // 从子组件获取选中的尺寸数据
    const selectedSizeData = bannerAdStyleRef.value?.getSelectedSizeData();

    if (!selectedSizeData || !selectedSizeData.hasSelectedSizes) {
      ElMessage.warning('请选择广告尺寸并配置CPM底价');
      return;
    }

    // 保存Banner广告数据
    console.log('保存Banner广告样式配置:', {
      appId: appInfo.value.id,
      adType: adType.value,
      carouselType: selectedSizeData.carouselType,
      sizes: selectedSizeData.selectedSizes,
    });
  } else if (adType.value === 'reward') {
    // 激励视频广告校验
    if (!rewardAdConfig.value) {
      ElMessage.warning('请配置激励视频广告样式');
      return;
    }

    const config = rewardAdConfig.value as {
      orientation: string;
      portraitConfig: { enabled: boolean };
      landscapeConfig: { enabled: boolean };
    };
    const hasValidConfig =
      config.portraitConfig.enabled || config.landscapeConfig.enabled;

    if (!hasValidConfig) {
      ElMessage.warning('请至少为一个屏幕方向配置CPM底价');
      return;
    }

    // 保存激励视频广告数据
    console.log('保存激励视频广告样式配置:', {
      appId: appInfo.value.id,
      adType: adType.value,
      orientation: config.orientation,
      portraitConfig: config.portraitConfig,
      landscapeConfig: config.landscapeConfig,
    });
  }

  ElMessage.success('广告样式保存成功');
  router.back();
};

// 取消操作
const handleCancel = () => {
  router.back();
};

// 初始化
onMounted(() => {
  // 从路由参数获取应用ID和广告位类型
  const { appId, type } = route.query;
  if (appId) {
    appInfo.value.id = appId as string;
  }
  if (type) {
    adType.value = type as string;
  }
});
</script>

<style scoped lang="scss">
.ad-style-editor {
  background: #ffffff;
  border-radius: 8px;
  overflow: hidden;
  display: flex;
  flex-direction: column;

  .page-header {
    padding: 16px 24px;
    background: #ffffff;
    border-bottom: 1px solid #e4e7ed;

    h2 {
      margin: 0;
      font-size: 20px;
      font-weight: 600;
      color: #303133;
    }
  }

  .editor-content {
    flex: 1;
    display: flex;
    gap: 24px;
    padding: 24px;
    background: #ffffff;
  }

  .left-content {
    flex: 1;
    min-width: 0; // 防止flex子元素溢出
  }

  .right-preview {
    width: 400px;
    flex-shrink: 0;
    display: flex;
    flex-direction: column;
  }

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

  // 应用信息和广告类型横向布局
  .app-and-ad-info {
    .info-row {
      display: flex;
      gap: 24px;

      .app-info-block,
      .ad-type-block {
        flex: 1;

        .block-title {
          margin: 0 0 16px 0;
          color: #303133;
          font-size: 16px;
          font-weight: 600;
          border-bottom: 1px solid #e4e7ed;
          padding-bottom: 8px;
        }
      }

      .ad-type-block {
        .ad-type-info {
          display: flex;
          align-items: center;
          min-height: 64px;
        }
      }
    }
  }

  .app-card {
    display: flex;
    align-items: center;
    gap: 16px;

    .app-logo {
      width: 64px;
      height: 64px;
      border-radius: 12px;
      object-fit: cover;
    }

    .app-details {
      .app-name {
        font-size: 18px;
        font-weight: 600;
        color: #303133;
        margin-bottom: 8px;
      }

      .app-meta {
        display: flex;
        gap: 8px;
      }
    }
  }

  .ad-type-info {
    display: flex;
    align-items: center;
  }

  .subsection-title {
    margin: 0 0 16px 0;
    color: #606266;
    font-size: 16px;
    font-weight: 500;
  }

  .material-type {
    margin-bottom: 32px;
  }

  .templates-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
    gap: 16px;
    margin-bottom: 16px;
  }

  .template-item {
    border: 2px solid #e4e7ed;
    border-radius: 8px;
    padding: 16px;
    position: relative;
    transition: all 0.3s;

    &:hover {
      border-color: #409eff;
      box-shadow: 0 2px 8px rgba(64, 158, 255, 0.2);
    }

    &.selected {
      border-color: #409eff;
      background: #f0f9ff;

      .template-preview {
        .template-icon {
          background: #409eff;
          color: white;
        }
      }
    }

    .template-checkbox {
      position: absolute;
      top: 12px;
      right: 12px;
      z-index: 1;
    }
  }

  .template-preview {
    display: flex;
    align-items: center;
    gap: 12px;
    margin-bottom: 12px;

    .template-icon {
      width: 40px;
      height: 40px;
      border-radius: 6px;
      background: #f5f7fa;
      display: flex;
      align-items: center;
      justify-content: center;
      font-size: 18px;
      color: #909399;
      transition: all 0.3s;
    }

    .template-name {
      font-size: 16px;
      font-weight: 500;
      color: #303133;
    }
  }

  .template-details {
    border-top: 1px solid #e4e7ed;
    padding-top: 12px;

    .template-id {
      display: flex;
      align-items: center;
      gap: 8px;
      margin-bottom: 12px;

      .label {
        color: #606266;
        font-size: 14px;
      }

      .id-text {
        font-family: 'Courier New', monospace;
        font-size: 12px;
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

  .cmp-tip {
    margin-top: 16px;
  }

  .preview-container {
    background: white;
    border-radius: 8px;
    padding: 24px;
    box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
    height: 100%;
    display: flex;
    flex-direction: column;

    .preview-title {
      margin: 0 0 16px 0;
      color: #303133;
      font-size: 18px;
      font-weight: 600;
      border-bottom: 2px solid #67c23a;
      padding-bottom: 8px;
    }

    .no-preview {
      text-align: center;
      padding: 40px 20px;
      color: #909399;

      i {
        font-size: 48px;
        margin-bottom: 16px;
        display: block;
      }
    }

    .preview-content {
      flex: 1;
      overflow-y: auto;

      .preview-display {
        width: 100%;

        .template-preview-area {
          width: 100%;
        }
      }

      .no-preview {
        display: flex;
        flex-direction: column;
        align-items: center;
        justify-content: center;
        height: 200px;
        color: #909399;

        i {
          font-size: 48px;
          margin-bottom: 16px;
        }

        p {
          margin: 0;
          font-size: 14px;
        }
      }
    }

    .preview-tabs {
      display: flex;
      border-bottom: 1px solid #e4e7ed;
      margin-bottom: 16px;
      overflow-x: auto;

      .tab-item {
        padding: 12px 16px;
        cursor: pointer;
        border-bottom: 2px solid transparent;
        color: #606266;
        font-size: 14px;
        white-space: nowrap;
        transition: all 0.3s;
        min-width: 120px;
        text-align: center;

        &:hover {
          color: #409eff;
        }

        &.active {
          color: #409eff;
          border-bottom-color: #409eff;
          font-weight: 500;
        }
      }
    }

    .tab-content {
      flex: 1;
      overflow-y: auto;

      .preview-template-card {
        width: 100%;

        .template-preview-image {
          width: 100%;
          border-radius: 8px;
          overflow: hidden;
          background: #ffffff;

          .preview-image {
            width: 100%;
            height: auto;
            display: block;
            border-radius: 8px;
            max-width: 100%;
          }

          .preview-placeholder {
            color: #909399;
            font-size: 14px;
            text-align: center;
            padding: 40px 20px;
            border: 2px dashed #e4e7ed;
            border-radius: 8px;
          }
        }

        // 轮播组件样式
        .preview-carousel {
          width: 100%;
          border-radius: 8px;
          overflow: hidden;

          :deep(.el-carousel__container) {
            height: 600px;
          }

          :deep(.el-carousel__item) {
            border-radius: 8px;
            overflow: hidden;
            background: #ffffff;
            display: flex;
            align-items: center;
            justify-content: center;
            width: 100%;
          }

          :deep(.el-carousel__indicators) {
            bottom: -40px;
          }

          :deep(.el-carousel__indicator) {
            .el-carousel__button {
              background-color: #c0c4cc;
              opacity: 0.6;
            }

            &.is-active .el-carousel__button {
              background-color: #409eff;
              opacity: 1;
            }
          }

          .carousel-item {
            width: 100%;
            height: 100%;
            display: flex;
            align-items: center;
            justify-content: center;

            .template-preview-image {
              width: 100%;
              height: 100%;
              display: flex;
              align-items: center;
              justify-content: center;

              .preview-image {
                max-width: 100%;
                max-height: 100%;
                object-fit: contain;
              }
            }
          }
        }
      }
    }

    .preview-list {
      .preview-item {
        margin-bottom: 16px;

        .template-preview-image {
          width: 100%;
          border-radius: 8px;
          overflow: hidden;
          background: #ffffff;

          .preview-image {
            width: 100%;
            height: auto;
            display: block;
            border-radius: 8px;
          }

          .preview-placeholder {
            color: #909399;
            font-size: 14px;
            text-align: center;
            padding: 40px 20px;
            border: 2px dashed #e4e7ed;
            border-radius: 8px;
          }
        }
      }
    }
  }

  .footer-actions {
    padding: 16px 24px;
    background: #ffffff;
    display: flex;
    justify-content: center;
    gap: 16px;
    border-top: 1px solid #e4e7ed;
  }
}
</style>
