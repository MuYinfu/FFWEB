<template>
  <el-drawer
    v-model="visible"
    title="广告管理"
    :show-close="false"
    size="600px"
    direction="rtl"
    @close="handleClose"
  >
    <template #header>
      <div class="custom-drawer-header">
        <span class="drawer-title">广告管理</span>
        <el-button class="close-button" link @click="handleClose">
          <el-icon><Close /></el-icon>
        </el-button>
      </div>
    </template>

    <div class="drawer-content">
      <!-- 应用信息 -->
      <div class="platform-section">
        <h3 class="platform-title">应用信息</h3>
        <div class="app-info">
          <div class="app-info-item">
            <div class="app-icon">
              <img :src="appInfo.icon" :alt="appInfo.name" />
            </div>
            <div class="app-details">
              <div class="app-name">{{ appInfo.name }}</div>
              <div class="app-meta">
                <span class="app-type">{{ appInfo.type }}</span>
                <span class="app-os">{{ appInfo.os }}</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 广告源 -->
      <div class="platform-section">
        <h3 class="platform-title">广告源</h3>
        
        <div class="ad-content">
          <!-- 信息流 -->
          <div v-if="shouldShowAdModule('feed')" class="ad-module-card">
            <div class="ad-card-header">
              <h4 class="ad-module-title">信息流</h4>
            </div>
            <div class="ad-card-content">
              <div class="ad-list" data-module="feed">
                <div
                  v-for="(element, index) in adConfig.feed"
                  :key="element.id"
                  class="ad-item"
                >
                  <div class="ad-item-content">
                    <div class="ad-name">{{ element.name }}</div>
                    <div class="ad-request">
                      <el-select v-model="element.request" placeholder="请选择广告位请求">
                        <el-option label="1" value="1" />
                        <el-option label="2" value="2" />
                        <el-option label="3" value="3" />
                      </el-select>
                    </div>
                  </div>
                  <div class="ad-actions">
                    <el-button
                      type="primary"
                      size="small"
                      @click="copyToBelow('feed', index)"
                    >
                      向下复用
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 插屏 -->
          <div v-if="shouldShowAdModule('interstitial')" class="ad-module-card">
            <div class="ad-card-header">
              <h4 class="ad-module-title">插屏</h4>
            </div>
            <div class="ad-card-content">
              <div class="ad-list" data-module="interstitial">
                <div
                  v-for="(element, index) in adConfig.interstitial"
                  :key="element.id"
                  class="ad-item"
                >
                  <div class="ad-item-content">
                    <div class="ad-name">{{ element.name }}</div>
                    <div class="ad-request">
                      <el-select v-model="element.request" placeholder="请选择广告位请求">
                        <el-option label="1" value="1" />
                        <el-option label="2" value="2" />
                        <el-option label="3" value="3" />
                      </el-select>
                    </div>
                  </div>
                  <div class="ad-actions">
                    <el-button
                      type="primary"
                      size="small"
                      @click="copyToBelow('interstitial', index)"
                    >
                      向下复用
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 开屏 -->
          <div v-if="shouldShowAdModule('splash')" class="ad-module-card">
            <div class="ad-card-header">
              <h4 class="ad-module-title">开屏</h4>
            </div>
            <div class="ad-card-content">
              <div class="ad-list" data-module="splash">
                <div
                  v-for="(element, index) in adConfig.splash"
                  :key="element.id"
                  class="ad-item"
                >
                  <div class="ad-item-content">
                    <div class="ad-name">{{ element.name }}</div>
                    <div class="ad-request">
                      <el-select v-model="element.request" placeholder="请选择广告位请求">
                        <el-option label="1" value="1" />
                        <el-option label="2" value="2" />
                        <el-option label="3" value="3" />
                      </el-select>
                    </div>
                  </div>
                  <div class="ad-actions">
                    <el-button
                      type="primary"
                      size="small"
                      @click="copyToBelow('splash', index)"
                    >
                      向下复用
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- Banner -->
          <div v-if="shouldShowAdModule('banner')" class="ad-module-card">
            <div class="ad-card-header">
              <h4 class="ad-module-title">Banner</h4>
            </div>
            <div class="ad-card-content">
              <div class="ad-list" data-module="banner">
                <div
                  v-for="(element, index) in adConfig.banner"
                  :key="element.id"
                  class="ad-item"
                >
                  <div class="ad-item-content">
                    <div class="ad-name">{{ element.name }}</div>
                    <div class="ad-request">
                      <el-select v-model="element.request" placeholder="请选择广告位请求">
                        <el-option label="1" value="1" />
                        <el-option label="2" value="2" />
                        <el-option label="3" value="3" />
                      </el-select>
                    </div>
                  </div>
                  <div class="ad-actions">
                    <el-button
                      type="primary"
                      size="small"
                      @click="copyToBelow('banner', index)"
                    >
                      向下复用
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <!-- 激励视频 -->
          <div v-if="shouldShowAdModule('reward')" class="ad-module-card">
            <div class="ad-card-header">
              <h4 class="ad-module-title">激励视频</h4>
            </div>
            <div class="ad-card-content">
              <div class="ad-list" data-module="reward">
                <div
                  v-for="(element, index) in adConfig.reward"
                  :key="element.id"
                  class="ad-item"
                >
                  <div class="ad-item-content">
                    <div class="ad-name">{{ element.name }}</div>
                    <div class="ad-request">
                      <el-select v-model="element.request" placeholder="请选择广告位请求">
                        <el-option label="1" value="1" />
                        <el-option label="2" value="2" />
                        <el-option label="3" value="3" />
                      </el-select>
                    </div>
                  </div>
                  <div class="ad-actions">
                    <el-button
                      type="primary"
                      size="small"
                      @click="copyToBelow('reward', index)"
                    >
                      向下复用
                    </el-button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 底部操作按钮 -->
    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, reactive, ref, nextTick, onMounted, watch } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';
import Sortable from 'sortablejs';

// 定义组件 props
interface Props {
  modelValue: boolean;
  appId?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  appId: '',
});

// 定义组件 emits
interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'confirm', data: AdConfigData): void;
}

const emit = defineEmits<Emits>();

// 广告位配置数据类型
interface AdItem {
  id: string;
  name: string;
  request: string;
}

interface AdConfigData {
  feed: AdItem[];
  interstitial: AdItem[];
  splash: AdItem[];
  banner: AdItem[];
  reward: AdItem[];
}

// 广告模块可见性配置
interface AdModuleVisibility {
  feed: boolean;
  interstitial: boolean;
  splash: boolean;
  banner: boolean;
  reward: boolean;
}

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

// 应用信息
const appInfo = reactive({
  icon: '/src/assets/app-icon.svg',
  name: 'App Name1',
  type: '小说阅读',
  os: 'iOS',
});

// 广告配置数据
const adConfig = reactive<AdConfigData>({
  feed: [
    { id: '1', name: '信息流广告位1', request: '1' },
    { id: '2', name: '信息流广告位2', request: '2' },
  ],
  interstitial: [
    { id: '3', name: '插屏广告位1', request: '1' },
    { id: '4', name: '插屏广告位2', request: '2' },
  ],
  splash: [
    { id: '5', name: '开屏广告位1', request: '1' },
  ],
  banner: [
    { id: '6', name: 'Banner广告位1', request: '1' },
    { id: '7', name: 'Banner广告位2', request: '2' },
  ],
  reward: [
    { id: '8', name: '激励视频广告位1', request: '1' },
    { id: '9', name: '激励视频广告位2', request: '2' },
    { id: '10', name: '激励视频广告位3', request: '3' },
  ],
});

// 广告模块可见性配置（根据后端接口返回的数据决定）
const adModuleVisibility = reactive<AdModuleVisibility>({
  feed: true, // 示例：信息流广告存在且有广告位
  interstitial: true, // 示例：插屏广告存在且有广告位
  splash: true, // 示例：开屏广告存在且有广告位
  banner: true, // 示例：Banner广告存在且有广告位
  reward: true, // 示例：激励视频广告存在且有广告位
});

// 判断是否显示广告模块
const shouldShowAdModule = (moduleType: keyof AdConfigData): boolean => {
  // 根据后端接口返回的数据判断该广告类型是否包含广告或广告位不为空
  return adModuleVisibility[moduleType] && adConfig[moduleType].length > 0;
};

// 拖拽相关变量
const sortableInstances: Record<string, Sortable> = {};

// 初始化拖拽功能
const initSortable = () => {
  // 销毁所有已存在的实例
  Object.keys(sortableInstances).forEach(key => {
    if (sortableInstances[key]) {
      sortableInstances[key].destroy();
      delete sortableInstances[key];
    }
  });
  
  nextTick(() => {
    const moduleTypes: (keyof AdConfigData)[] = ['feed', 'interstitial', 'splash', 'banner', 'reward'];
    
    moduleTypes.forEach(moduleType => {
      // 只为有数据且可见的模块初始化拖拽
      if (!shouldShowAdModule(moduleType)) {
        return;
      }
      
      const container = document.querySelector(`[data-module="${moduleType}"]`) as HTMLElement;
      
      if (container && container.children.length > 0) {
        try {
          sortableInstances[moduleType] = new Sortable(container, {
            animation: 150,
            ghostClass: 'sortable-ghost',
            chosenClass: 'sortable-chosen',
            dragClass: 'sortable-drag',
            filter: '.el-select, .el-button, .el-input',
            preventOnFilter: false,
            onStart: (evt) => {
              if (evt.item) {
                evt.item.style.opacity = '0.8';
              }
            },
            onEnd: (evt) => {
              const { oldIndex, newIndex } = evt;
              if (evt.item) {
                evt.item.style.opacity = '1';
              }
              
              if (oldIndex !== undefined && newIndex !== undefined && oldIndex !== newIndex) {
                const moduleData = adConfig[moduleType];
                const [movedItem] = moduleData.splice(oldIndex, 1);
                moduleData.splice(newIndex, 0, movedItem);
                ElMessage.success(`${moduleType}排序已更新`);
              }
            }
          });
        } catch (error) {
          console.error(`Error creating sortable for ${moduleType}:`, error);
        }
      }
    });
  });
};

// 从后端接口获取广告配置数据
const fetchAdConfigFromAPI = async () => {
  try {
    // 模拟API调用，实际项目中应该调用真实的后端接口
    // const response = await api.getAdConfig(props.appId);
    // const { adConfig: apiAdConfig, visibility } = response.data;
    
    // 模拟后端返回的数据
    const mockApiResponse = {
      adConfig: {
        feed: [
          { id: '1', name: '信息流广告位1', request: '1' },
          { id: '2', name: '信息流广告位2', request: '2' },
        ],
        interstitial: [
          { id: '3', name: '插屏广告位1', request: '1' },
        ],
        splash: [],
        banner: [
          { id: '6', name: 'Banner广告位1', request: '1' },
        ],
        reward: [
          { id: '8', name: '激励视频广告位1', request: '1' },
          { id: '9', name: '激励视频广告位2', request: '2' },
        ],
      },
      visibility: {
        feed: true, // 信息流广告存在且有广告位
        interstitial: true, // 插屏广告存在且有广告位
        splash: false, // 开屏广告不存在或无广告位
        banner: true, // Banner广告存在且有广告位
        reward: true, // 激励视频广告存在且有广告位
      }
    };
    
    // 更新广告配置数据
    Object.assign(adConfig, mockApiResponse.adConfig);
    Object.assign(adModuleVisibility, mockApiResponse.visibility);
    
    // 重新初始化拖拽功能
    nextTick(() => {
      initSortable();
    });
  } catch (error) {
    console.error('获取广告配置失败:', error);
    ElMessage.error('获取广告配置失败');
  }
};

// 监听抽屉显示状态，确保打开时初始化拖拽
watch(
  () => props.modelValue,
  (newVal) => {
    if (newVal) {
      setTimeout(() => {
        initSortable();
      }, 200);
    }
  }
);

// 组件挂载时初始化
onMounted(async () => {
  await fetchAdConfigFromAPI();
  if (props.modelValue) {
    setTimeout(() => {
      initSortable();
    }, 200);
  }
});

// 向下复用功能
const copyToBelow = (moduleType: keyof AdConfigData, currentIndex: number) => {
  const moduleData = adConfig[moduleType];
  const currentRequest = moduleData[currentIndex].request;
  
  // 将当前广告位下方的所有广告位请求设置为相同值
  for (let i = currentIndex + 1; i < moduleData.length; i++) {
    moduleData[i].request = currentRequest;
  }
  
  ElMessage.success('已向下复用广告源配置');
};

// 处理关闭
const handleClose = () => {
  visible.value = false;
};

// 处理确认
const handleConfirm = () => {
  emit('confirm', adConfig);
  ElMessage.success('广告源配置已保存');
  visible.value = false;
};
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.custom-drawer-header {
  @include display-flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: $spacing-large;
  border-bottom: 1px solid $border-color;
  margin-bottom: 0;
  background: $bg-white;

  .drawer-title {
    font-size: $font-size-large;
    font-weight: 600;
    color: $text-dark;
  }

  .close-button {
    color: $text-medium;
    font-size: $font-size-large;

    &:hover {
      color: $color-primary;
    }
  }
}

.drawer-content {
  padding: $spacing-large 0;
  height: calc(100vh - 120px);
  overflow-y: auto;
}

.platform-section {
  margin-bottom: $spacing-xxxl;

  .platform-title {
    font-size: $font-size-medium;
    font-weight: 600;
    color: $text-dark;
    margin-bottom: $spacing-medium;
    padding-bottom: $spacing-small;
    border-bottom: 1px solid $border-lighter;
  }
}

.app-info {
  .app-info-item {
    @include display-flex;
    align-items: center;
    padding: $spacing-medium;
    background: $bg-light;
    border-radius: $border-radius;
    border: 1px solid $border-lighter;

    .app-icon {
      width: 48px;
      height: 48px;
      margin-right: $spacing-medium;
      border-radius: $border-radius-xs;
      overflow: hidden;

      img {
        width: 100%;
        height: 100%;
        object-fit: cover;
      }
    }

    .app-details {
      flex: 1;

      .app-name {
        font-size: $font-size-medium;
        font-weight: 600;
        color: $text-dark;
        margin-bottom: $spacing-small;
      }

      .app-meta {
        @include display-flex;
        gap: $spacing-medium;

        .app-type,
        .app-os {
          font-size: $font-size-small;
          color: $text-medium;
          padding: 2px 8px;
          background: $bg-white;
          border-radius: $border-radius-xs;
          border: 1px solid $border-lighter;
        }
      }
    }
  }
}

.ad-content {
  display: flex;
  flex-direction: column;
  gap: $spacing-large;
}

.ad-module-card {
  border: 1px solid $border-lighter;
  border-radius: $border-radius;
  background: $bg-white;
  overflow: hidden;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.05);

  .ad-card-header {
    padding: $spacing-medium $spacing-large;
    background: $bg-light;
    border-bottom: 1px solid $border-lighter;

    .ad-module-title {
      font-size: $font-size-medium;
      color: $text-dark;
      margin: 0;
      font-weight: 600;
    }
  }

  .ad-card-content {
    padding: $spacing-medium;

    .ad-list {
      min-height: 60px;
    }
  }

  .ad-item {
    @include display-flex;
    align-items: center;
    justify-content: space-between;
    padding: $spacing-medium;
    margin-bottom: $spacing-small;
    background: $bg-white;
    border: 1px solid $border-lighter;
    border-radius: $border-radius;
    cursor: move;
    transition: all 0.3s ease;
    user-select: none;

    &:hover {
      border-color: $color-primary;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }

    .ad-item-content {
      @include display-flex;
      align-items: center;
      flex: 1;
      gap: $spacing-large;

      .ad-name {
        font-size: $font-size-medium;
        color: $text-dark;
        font-weight: 600;
        min-width: 120px;
      }

      .ad-request {
        .el-select {
          width: 150px;
        }
      }
    }

    .ad-actions {
      margin-left: $spacing-medium;
    }
  }
}

.drawer-footer {
  @include display-flex;
  justify-content: flex-end;
  gap: $spacing-medium;
  padding: $spacing-large;
  border-top: 1px solid $border-color;
  background: $bg-white;
}

// 拖拽样式
.sortable-ghost {
  opacity: 0.4;
  background: $bg-light;
  border: 2px dashed $color-primary;
}

.sortable-chosen {
  background: $bg-light;
  border-color: $color-primary !important;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.sortable-drag {
  opacity: 0.8;
  transform: rotate(5deg);
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.sortable-fallback {
  opacity: 0.8;
  background: $bg-white;
  border: 2px solid $color-primary;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
  transform: rotate(2deg);
}
</style>