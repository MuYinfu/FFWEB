<template>
  <div class="column-config-container">
    <!-- 页面标题 -->
    <div class="page-header">
      <h2 class="page-title">栏目配置</h2>
    </div>

    <div class="config-content">
      <!-- 配置区 -->
      <div class="config-section">
        <div class="config-form">
          <!-- 栏目名称 -->
          <div class="form-item">
            <label class="form-label">栏目名称</label>
            <div class="form-control">
              <el-input
                v-model="configForm.columnName"
                placeholder="请输入栏目名称"
                maxlength="2"
                show-word-limit
                @input="validateColumnName"
                class="input"
              />
              <div v-if="nameError" class="error-text">{{ nameError }}</div>
            </div>
          </div>

          <!-- 栏目排序 -->
          <div class="form-item">
            <label class="form-label">栏目排序</label>
            <div class="form-control">
              <el-input
                v-model.number="configForm.columnSort"
                type="number"
                placeholder="请输入1-999的数字"
                :min="1"
                :max="999"
                @input="validateColumnSort"
                class="input"
              />
              <div v-if="sortError" class="error-text">{{ sortError }}</div>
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
                  :disabled-hours="disabledStartHours"
                  :disabled-minutes="disabledStartMinutes"
                  :disabled-seconds="disabledStartSeconds"
                  @change="validateOnlineTime"
                />
                <span class="time-separator">至</span>
                <el-date-picker
                  v-model="configForm.endTime"
                  type="datetime"
                  placeholder="结束时间"
                  format="YYYY-MM-DD HH:mm:ss"
                  value-format="YYYY-MM-DD HH:mm:ss"
                  :disabled-date="disabledEndDate"
                  :disabled-hours="disabledEndHours"
                  :disabled-minutes="disabledEndMinutes"
                  :disabled-seconds="disabledEndSeconds"
                  @change="validateOnlineTime"
                />
              </div>
              <div v-if="timeError" class="error-text">{{ timeError }}</div>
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
              <div class="sidebar-item active">栏目列表</div>
              <div class="sidebar-item">栏目配置</div>
              <div class="sidebar-item">页面列表</div>
              <div class="sidebar-item">页面配置</div>
            </div>
            <div class="h5-main">
              <!-- 实时预览栏目效果 -->
              <div class="column-preview">
                <div v-if="configForm.columnName" class="preview-column">
                  <div class="column-name">{{ configForm.columnName }}</div>
                  <div class="column-sort">
                    排序: {{ configForm.columnSort || '-' }}
                  </div>
                  <div class="column-time">
                    {{ formatPreviewTime() }}
                  </div>
                </div>
                <div v-else class="preview-placeholder">
                  <div class="placeholder-icon">📱</div>
                  <div class="placeholder-text">请配置栏目信息查看预览效果</div>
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
import { useRouter } from 'vue-router';
import { ElMessage } from 'element-plus';

interface ColumnConfig {
  columnName: string;
  columnSort: number | null;
  startTime: string;
  endTime: string;
}

const router = useRouter();

// 表单数据
const configForm = reactive<ColumnConfig>({
  columnName: '',
  columnSort: null,
  startTime: '',
  endTime: '',
});

// 错误信息
const nameError = ref('');
const sortError = ref('');
const timeError = ref('');

// 模拟已存在的栏目数据（用于校验重复）
const existingColumns = ref([
  { name: '推荐', sort: 1 },
  { name: '热门', sort: 2 },
  { name: '最新', sort: 3 },
]);

// 校验栏目名称
const validateColumnName = () => {
  nameError.value = '';
  if (configForm.columnName) {
    const exists = existingColumns.value.some(
      (col) => col.name === configForm.columnName
    );
    if (exists) {
      nameError.value = '栏目名称已存在，请确认';
    }
  }
};

// 校验栏目排序
const validateColumnSort = () => {
  sortError.value = '';
  if (configForm.columnSort) {
    if (configForm.columnSort < 1 || configForm.columnSort > 999) {
      sortError.value = '排序必须在1-999之间';
      return;
    }
    const exists = existingColumns.value.some(
      (col) => col.sort === configForm.columnSort
    );
    if (exists) {
      sortError.value = '该排序已有其他栏目，请确认';
    }
  }
};

// 校验上线时间
const validateOnlineTime = () => {
  timeError.value = '';
  if (configForm.startTime && configForm.endTime) {
    const startDate = new Date(configForm.startTime);
    const endDate = new Date(configForm.endTime);
    if (endDate <= startDate) {
      timeError.value = '结束时间不能早于开始时间';
    }
  }
};

// 禁用过去的日期和时间
const now = new Date();

const disabledStartDate = (time: Date) => {
  return time.getTime() < now.getTime() - 24 * 60 * 60 * 1000;
};

const disabledEndDate = (time: Date) => {
  if (configForm.startTime) {
    return time.getTime() < new Date(configForm.startTime).getTime();
  }
  return time.getTime() < now.getTime() - 24 * 60 * 60 * 1000;
};

const disabledStartHours = () => {
  if (!configForm.startTime) return [];
  const selectedDate = new Date(configForm.startTime);
  const today = new Date();
  if (selectedDate.toDateString() === today.toDateString()) {
    const currentHour = today.getHours();
    return Array.from({ length: currentHour }, (_, i) => i);
  }
  return [];
};

const disabledStartMinutes = (hour: number) => {
  if (!configForm.startTime) return [];
  const selectedDate = new Date(configForm.startTime);
  const today = new Date();
  if (
    selectedDate.toDateString() === today.toDateString() &&
    hour === today.getHours()
  ) {
    const currentMinute = today.getMinutes();
    return Array.from({ length: currentMinute }, (_, i) => i);
  }
  return [];
};

const disabledStartSeconds = (hour: number, minute: number) => {
  if (!configForm.startTime) return [];
  const selectedDate = new Date(configForm.startTime);
  const today = new Date();
  if (
    selectedDate.toDateString() === today.toDateString() &&
    hour === today.getHours() &&
    minute === today.getMinutes()
  ) {
    const currentSecond = today.getSeconds();
    return Array.from({ length: currentSecond }, (_, i) => i);
  }
  return [];
};

const disabledEndHours = () => {
  if (!configForm.endTime || !configForm.startTime) return [];
  const startDate = new Date(configForm.startTime);
  const endDate = new Date(configForm.endTime);
  if (startDate.toDateString() === endDate.toDateString()) {
    const startHour = startDate.getHours();
    return Array.from({ length: startHour }, (_, i) => i);
  }
  return [];
};

const disabledEndMinutes = (hour: number) => {
  if (!configForm.endTime || !configForm.startTime) return [];
  const startDate = new Date(configForm.startTime);
  const endDate = new Date(configForm.endTime);
  if (
    startDate.toDateString() === endDate.toDateString() &&
    hour === startDate.getHours()
  ) {
    const startMinute = startDate.getMinutes();
    return Array.from({ length: startMinute }, (_, i) => i);
  }
  return [];
};

const disabledEndSeconds = (hour: number, minute: number) => {
  if (!configForm.endTime || !configForm.startTime) return [];
  const startDate = new Date(configForm.startTime);
  const endDate = new Date(configForm.endTime);
  if (
    startDate.toDateString() === endDate.toDateString() &&
    hour === startDate.getHours() &&
    minute === startDate.getMinutes()
  ) {
    const startSecond = startDate.getSeconds();
    return Array.from({ length: startSecond + 1 }, (_, i) => i);
  }
  return [];
};

// 格式化预览时间
const formatPreviewTime = () => {
  if (configForm.startTime && configForm.endTime) {
    return `${configForm.startTime} 至 ${configForm.endTime}`;
  } else if (configForm.startTime) {
    return `${configForm.startTime} 至 未设置`;
  } else if (configForm.endTime) {
    return `未设置 至 ${configForm.endTime}`;
  }
  return '未设置上线时间';
};

// 表单验证
const isFormValid = computed(() => {
  return (
    configForm.columnName &&
    configForm.columnSort &&
    configForm.startTime &&
    configForm.endTime &&
    !nameError.value &&
    !sortError.value &&
    !timeError.value
  );
});

// 取消操作
const handleCancel = () => {
  router.push('/super-app/landing-page/column-list');
};

// 确认操作
const handleConfirm = () => {
  if (!isFormValid.value) {
    ElMessage.warning('请完善所有必填信息');
    return;
  }

  // 模拟提交操作
  ElMessage.success('栏目配置保存成功');
  router.push('/super-app/landing-page/column-list');
};
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

// 混入定义（参考栏目列表）
@mixin area-padding($size: 16px 24px) {
  padding: $size;
}

@mixin border-bottom {
  border-bottom: 1px solid $border-color-app;
}

@mixin card-shadow {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.column-config-container {
  background: $bg-white;
  border-radius: $border-radius-xs;
  overflow: hidden;
  height: 100%;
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

        .error-text {
          margin-top: 4px;
          font-size: 12px;
          color: $color-danger;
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
        background: #6c5ce7;
        color: white;
        padding: 12px 16px;
        display: flex;
        justify-content: space-between;
        align-items: center;

        .h5-title {
          font-weight: 600;
          font-size: 16px;
        }

        .h5-user {
          font-size: 14px;
        }
      }

      .h5-sidebar {
        position: absolute;
        left: 0;
        top: 48px;
        width: 100px;
        background: #e8e8e8;
        height: calc(100% - 48px);
        padding: 8px 0;

        .sidebar-item {
          padding: 8px 12px;
          font-size: 12px;
          color: $text-secondary;
          cursor: pointer;
          border-bottom: 1px solid #ddd;

          &.active {
            background: $primary-color;
            color: white;
          }
        }
      }

      .h5-main {
        margin-left: 100px;
        padding: 16px;
        height: calc(100% - 48px);
        overflow-y: auto;

        .column-preview {
          .preview-column {
            background: $bg-white;
            border-radius: $border-radius-xs;
            padding: 16px;
            @include card-shadow;

            .column-name {
              font-size: 16px;
              font-weight: 600;
              color: $text-dark;
              margin-bottom: 8px;
            }

            .column-sort {
              font-size: 14px;
              color: $text-secondary;
              margin-bottom: 8px;
            }

            .column-time {
              font-size: 12px;
              color: $text-light;
            }
          }

          .preview-placeholder {
            display: flex;
            flex-direction: column;
            align-items: center;
            justify-content: center;
            height: 200px;
            color: $text-light;

            .placeholder-icon {
              font-size: 48px;
              margin-bottom: 12px;
            }

            .placeholder-text {
              font-size: 14px;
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

// 响应式设计（参考栏目列表）
@include tablet {
  .column-config-container {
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
  .column-config-container {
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
  .column-config-container {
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
