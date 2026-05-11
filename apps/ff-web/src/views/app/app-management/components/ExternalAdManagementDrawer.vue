<template>
  <el-drawer
    v-model="visible"
    title="广告管理"
    direction="rtl"
    size="800px"
    :before-close="handleClose"
    class="external-ad-management-drawer"
  >
    <div class="drawer-content">
      <!-- 应用信息 -->
      <div class="app-info-section">
        <h3 class="section-title">应用信息</h3>
        <div class="app-info-card">
          <div class="app-logo">
            <img :src="appInfo.logo" :alt="appInfo.name" />
          </div>
          <div class="app-details">
            <div class="app-name">{{ appInfo.name }}</div>
            <div class="app-meta">
              <span class="app-industry">{{ appInfo.industry }}</span>
              <span class="app-os">{{ appInfo.os }}</span>
            </div>
          </div>
        </div>
      </div>

      <!-- 广告位配置 -->
      <div class="ad-config-section">
        <h3 class="section-title">广告位</h3>
        <div class="ad-config-list">
          <div
            v-for="(config, index) in adConfigs"
            :key="config.id"
            class="ad-config-item"
          >
            <div class="config-fields">
              <div class="field-group">
                <label class="field-label">广告位类型</label>
                <el-select
                  v-model="config.type"
                  placeholder="请选择广告位类型"
                  class="type-select"
                  @change="handleTypeChange(index)"
                >
                  <el-option label="信息流" value="feed" />
                  <el-option label="开屏" value="splash" />
                  <el-option label="插屏" value="interstitial" />
                  <el-option label="Banner" value="banner" />
                  <el-option label="激励视频" value="reward" />
                </el-select>
                <div v-if="config.errors.type" class="error-text">
                  请选择广告位类型
                </div>
              </div>

              <div class="field-group">
                <label class="field-label">广告位名称</label>
                <el-input
                  v-model="config.name"
                  placeholder="请输入广告位名称"
                  maxlength="20"
                  show-word-limit
                  class="name-input"
                  @input="handleNameChange(index)"
                />
                <div v-if="config.errors.name" class="error-text">
                  请输入广告位名称
                </div>
              </div>
            </div>

            <div class="config-actions">
              <el-button
                v-if="index === adConfigs.length - 1"
                type="primary"
                :icon="Plus"
                circle
                size="small"
                @click="addAdConfig"
              />
              <el-button
                v-if="adConfigs.length > 1"
                type="danger"
                :icon="Minus"
                circle
                size="small"
                @click="removeAdConfig(index)"
              />
            </div>
          </div>
        </div>
      </div>

      <!-- 广告位列表 -->
      <div class="ad-list-section">
        <h3 class="section-title">广告位列表</h3>
        <div v-if="adSlots.length === 0" class="empty-state">
          <div class="empty-text">暂无广告位，请先创建广告位</div>
        </div>
        <div v-else class="ad-slots-table">
          <el-table :data="adSlots" stripe>
            <el-table-column
              prop="name"
              label="广告位名称"
              width="180"
              show-overflow-tooltip
            />
            <el-table-column prop="type" label="广告位类型" width="120">
              <template #default="{ row }">
                <el-tag :type="getTypeTagType(row.type)">{{
                  getTypeLabel(row.type)
                }}</el-tag>
              </template>
            </el-table-column>
            <el-table-column
              prop="slotId"
              label="广告位ID"
              show-overflow-tooltip
            >
              <template #default="{ row }">
                <div class="slot-id-cell">
                  <span class="slot-id-text" :title="row.slotId">{{
                    row.slotId
                  }}</span>
                  <el-button
                    type="primary"
                    size="small"
                    text
                    @click="copySlotId(row.slotId)"
                  >
                    复制
                  </el-button>
                </div>
              </template>
            </el-table-column>
            <el-table-column label="广告样式" width="100">
              <template #default="{ row }">
                <el-button
                  type="primary"
                  size="small"
                  text
                  @click="editAdStyle(row)"
                >
                  编辑
                </el-button>
              </template>
            </el-table-column>
            <el-table-column label="开关" width="80">
              <template #default="{ row }">
                <el-switch
                  v-model="row.status"
                  @change="handleStatusChange(row)"
                />
              </template>
            </el-table-column>
          </el-table>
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
import { computed, reactive, ref } from 'vue';
import { ElMessage } from 'element-plus';
import { copyTextExecCommand } from '@/utils/copyTextExecCommand';
import { Plus, Minus } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';

// 定义组件 props
interface Props {
  modelValue: boolean;
  appId?: string;
}

const props = withDefaults(defineProps<Props>(), {
  modelValue: false,
  appId: '',
});

// 定义 emits
const emit = defineEmits<{
  (e: 'update:modelValue', value: boolean): void;
  (e: 'confirm', data: Record<string, unknown>): void;
}>();

// 控制抽屉显示
const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

// 应用信息
const appInfo = reactive({
  logo: new URL('@/assets/app-icon.svg', import.meta.url).href,
  name: 'App Name1',
  industry: '小说阅读',
  os: 'iOS',
});

// 广告位配置数据结构
interface AdConfig {
  id: string;
  type: string;
  name: string;
  errors: {
    type: boolean;
    name: boolean;
  };
}

// 广告位列表数据结构
interface AdSlot {
  id: string;
  name: string;
  type: string;
  slotId: string;
  status: boolean;
}

// 广告位配置列表
const adConfigs = ref<AdConfig[]>([
  {
    id: '1',
    type: '',
    name: '',
    errors: {
      type: false,
      name: false,
    },
  },
]);

// 广告位列表
const adSlots = ref<AdSlot[]>([
  {
    id: 'ad_001',
    name: '首页信息流广告位',
    type: 'feed',
    slotId: '小说_ios_fee_1001',
    status: true,
  },
  {
    id: 'ad_002',
    name: '应用启动开屏广告',
    type: 'splash',
    slotId: '小说_ios_spl_1002',
    status: true,
  },
  {
    id: 'ad_003',
    name: '游戏结束插屏广告',
    type: 'interstitial',
    slotId: '小说_ios_int_1003',
    status: false,
  },
  {
    id: 'ad_004',
    name: '底部Banner广告位',
    type: 'banner',
    slotId: '小说_ios_ban_1004',
    status: true,
  },
  {
    id: 'ad_005',
    name: '观看视频奖励广告',
    type: 'reward',
    slotId: '小说_ios_rew_1005',
    status: true,
  },
]);

// 生成唯一ID
const generateId = () => {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
};

// 添加广告位配置
const addAdConfig = () => {
  adConfigs.value.push({
    id: generateId(),
    type: '',
    name: '',
    errors: {
      type: false,
      name: false,
    },
  });
};

// 删除广告位配置
const removeAdConfig = (index: number) => {
  if (adConfigs.value.length > 1) {
    adConfigs.value.splice(index, 1);
  }
};

// 处理广告位类型变化
const handleTypeChange = (index: number) => {
  adConfigs.value[index].errors.type = false;
};

// 处理广告位名称变化
const handleNameChange = (index: number) => {
  adConfigs.value[index].errors.name = false;
};

// 获取广告位类型标签样式
const getTypeTagType = (type: string) => {
  const typeMap: Record<string, string> = {
    feed: 'primary',
    splash: 'success',
    interstitial: 'warning',
    banner: 'info',
    reward: 'danger',
  };
  return typeMap[type] || 'default';
};

// 获取广告位类型标签文本
const getTypeLabel = (type: string) => {
  const typeMap: Record<string, string> = {
    feed: '信息流',
    splash: '开屏',
    interstitial: '插屏',
    banner: 'Banner',
    reward: '激励视频',
  };
  return typeMap[type] || type;
};

// 生成广告位ID
const generateSlotId = (industry: string, os: string, type: string) => {
  const industryCode = industry.substring(0, 2);
  const osCode = os.toLowerCase();
  const typeCode = type.substring(0, 3);
  const randomNum = Math.floor(Math.random() * 10000)
    .toString()
    .padStart(4, '0');
  return `${industryCode}_${osCode}_${typeCode}_${randomNum}`;
};

// 复制广告位ID
const copySlotId = (slotId: string) => {
  if (copyTextExecCommand(slotId)) {
    ElMessage.success('广告位ID已复制到剪贴板');
  } else {
    ElMessage.error('复制失败，请手动复制');
  }
};

// 初始化路由
const router = useRouter();

// 编辑广告样式
const editAdStyle = (slot: AdSlot) => {
  // 跳转到广告样式编辑页面
  router.push({
    name: 'AdStyleEditor',
    query: {
      appId: props.appId,
      type: slot.type,
      slotId: slot.id,
      slotName: slot.name,
    },
  });
};

// 处理状态变化
const handleStatusChange = (slot: AdSlot) => {
  const statusText = slot.status ? '开启' : '关闭';
  ElMessage.success(`广告位 ${slot.name} 已${statusText}`);
};

// 验证表单
const validateForm = () => {
  let isValid = true;

  adConfigs.value.forEach((config) => {
    if (!config.type) {
      config.errors.type = true;
      isValid = false;
    }
    if (!config.name.trim()) {
      config.errors.name = true;
      isValid = false;
    }
  });

  return isValid;
};

// 处理确认
const handleConfirm = () => {
  if (!validateForm()) {
    ElMessage.error('请完善广告位配置信息');
    return;
  }

  // 创建新的广告位
  const newSlots: AdSlot[] = [];
  adConfigs.value.forEach((config) => {
    if (config.type && config.name.trim()) {
      const slotId = generateSlotId(appInfo.industry, appInfo.os, config.type);
      newSlots.push({
        id: generateId(),
        name: config.name.trim(),
        type: config.type,
        slotId,
        status: true,
      });
    }
  });

  // 添加到广告位列表
  adSlots.value.push(...newSlots);

  // 重置配置表单
  adConfigs.value = [
    {
      id: generateId(),
      type: '',
      name: '',
      errors: {
        type: false,
        name: false,
      },
    },
  ];

  ElMessage.success(`成功创建 ${newSlots.length} 个广告位`);

  // 触发确认事件
  emit('confirm', {
    adSlots: adSlots.value,
    newSlots,
  });
};

// 处理关闭
const handleClose = () => {
  visible.value = false;
};
</script>

<style lang="scss" scoped>
.external-ad-management-drawer {
  .drawer-content {
    padding: 0 24px;
    height: calc(100vh - 120px);
    overflow-y: auto;
  }

  .section-title {
    font-size: 16px;
    font-weight: 600;
    color: #303133;
    margin: 0 0 16px 0;
    padding-bottom: 8px;
    border-bottom: 2px solid #409eff;
  }

  // 应用信息样式
  .app-info-section {
    margin-bottom: 32px;

    .app-info-card {
      display: flex;
      align-items: center;
      padding: 16px;
      background: #f8f9fa;
      border-radius: 8px;
      border: 1px solid #e9ecef;

      .app-logo {
        width: 60px;
        height: 60px;
        margin-right: 16px;

        img {
          width: 100%;
          height: 100%;
          border-radius: 8px;
          object-fit: cover;
        }
      }

      .app-details {
        flex: 1;

        .app-name {
          font-size: 18px;
          font-weight: 600;
          color: #303133;
          margin-bottom: 8px;
        }

        .app-meta {
          display: flex;
          gap: 16px;

          .app-industry,
          .app-os {
            padding: 4px 8px;
            background: #409eff;
            color: white;
            border-radius: 4px;
            font-size: 12px;
          }
        }
      }
    }
  }

  // 广告位配置样式
  .ad-config-section {
    margin-bottom: 32px;

    .ad-config-list {
      .ad-config-item {
        display: flex;
        align-items: flex-start;
        gap: 16px;
        padding: 16px;
        margin-bottom: 16px;
        background: #ffffff;
        border: 1px solid #e4e7ed;
        border-radius: 8px;
        transition: all 0.3s ease;

        &:hover {
          border-color: #409eff;
          box-shadow: 0 2px 8px rgba(64, 158, 255, 0.1);
        }

        .config-fields {
          flex: 1;
          display: flex;
          gap: 16px;

          .field-group {
            flex: 1;

            .field-label {
              display: block;
              font-size: 14px;
              font-weight: 500;
              color: #606266;
              margin-bottom: 8px;
            }

            .type-select,
            .name-input {
              width: 100%;
            }

            .error-text {
              color: #f56c6c;
              font-size: 12px;
              margin-top: 4px;
            }
          }
        }

        .config-actions {
          display: flex;
          gap: 8px;
          align-items: flex-end;
          padding-top: 28px;
        }
      }
    }
  }

  // 广告位列表样式
  .ad-list-section {
    margin-bottom: 32px;

    .empty-state {
      text-align: center;
      padding: 40px 0;
      color: #909399;

      .empty-text {
        font-size: 14px;
      }
    }

    .ad-slots-table {
      // 表格单元格文本溢出处理
      :deep(.el-table__cell) {
        .cell {
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
        }
      }

      .slot-id-cell {
        //display: flex;
        //justify-content: start;
        align-items: center;
        gap: 8px;
        width: 100%;

        .slot-id-text {
          font-family: 'Courier New', monospace;
          font-size: 12px;
          color: #666;
          flex: 1;
          overflow: hidden;
          text-overflow: ellipsis;
          white-space: nowrap;
          min-width: 0;
        }
      }
    }
  }

  // 底部操作按钮
  .drawer-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
    padding: 16px 24px;
    border-top: 1px solid #e4e7ed;
    background: #ffffff;
  }
}
</style>
