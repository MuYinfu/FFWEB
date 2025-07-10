<template>
  <el-drawer
    v-model="visible"
    title="查看详情"
    :show-close="false"
    size="600px"
    direction="rtl"
    @close="handleClose"
  >
    <template #header>
      <div class="custom-drawer-header">
        <span class="drawer-title">查看详情</span>
        <el-button class="close-button" link @click="handleClose">
          <el-icon>
            <Close />
          </el-icon>
        </el-button>
      </div>
    </template>
    <div v-if="columnData" class="drawer-content">
      <el-form :model="editForm" label-width="120px">
        <el-form-item label="栏目名称">
          <span>{{ columnData.name }}</span>
        </el-form-item>

        <el-form-item label="栏目排序">
          <div v-if="!editMode.sort" class="view-mode">
            <span>{{ columnData.sort }}</span>
            <el-button
              link
              type="primary"
              @click="enableEdit('sort')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-input-number
              v-model="editForm.sort"
              :min="1"
              :max="999"
              placeholder="请输入排序值"
              style="width: 200px"
            />
            <div v-if="sortConflict" class="error-tip">
              该排序已有其他栏目，请确认
            </div>
          </div>
        </el-form-item>

        <el-form-item label="上线时间">
          <div v-if="!editMode.onlineTime" class="view-mode">
            <span>{{ columnData.onlineTime }}</span>
            <el-button
              link
              type="primary"
              @click="enableEdit('onlineTime')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-date-picker
              v-model="editForm.onlineTime"
              type="datetimerange"
              range-separator="至"
              start-placeholder="开始时间"
              end-placeholder="结束时间"
              format="YYYY.MM.DD HH:mm:ss"
              value-format="YYYY.MM.DD HH:mm:ss"
              style="width: 400px"
              :disabled-date="disabledDate"
            />
          </div>
        </el-form-item>

        <el-form-item label="是否在线">
          <div v-if="!editMode.isOnline" class="view-mode">
            <span>{{ columnData.isOnline ? '是' : '否' }}</span>
            <el-button
              link
              type="primary"
              @click="enableEdit('isOnline')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-radio-group v-model="editForm.isOnline">
              <el-radio :label="true">是</el-radio>
              <el-radio :label="false">否</el-radio>
            </el-radio-group>
          </div>
        </el-form-item>
      </el-form>
    </div>

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="handleClose">取消</el-button>
        <el-button type="primary" @click="handleConfirm">确认</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';

interface Column {
  id: string;
  name: string;
  sort: number;
  onlineTime: string;
  isOnline: boolean;
  createTime: string;
  updateTime: string;
}

interface Props {
  modelValue: boolean;
  columnData: Column | null;
  allColumns: Column[];
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;

  (e: 'confirm', data: Partial<Column>): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

// 响应式数据
const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});

const sortConflict = ref(false);

// 编辑模式控制
const editMode = reactive({
  sort: false,
  onlineTime: false,
  isOnline: false,
});

// 编辑表单
const editForm = reactive({
  sort: 0,
  onlineTime: [] as string[],
  isOnline: true,
});

// 方法
const resetEditMode = () => {
  Object.keys(editMode).forEach((key) => {
    editMode[key as keyof typeof editMode] = false;
  });
};

const initEditForm = () => {
  if (props.columnData) {
    editForm.sort = props.columnData.sort;
    // 解析时间范围
    const timeRange = props.columnData.onlineTime.split(' 至 ');
    editForm.onlineTime = timeRange.length === 2 ? timeRange : [];
    editForm.isOnline = props.columnData.isOnline;
  }
};

const enableEdit = (field: keyof typeof editMode) => {
  editMode[field] = true;
};

const handleClose = () => {
  resetEditMode();
  visible.value = false;
};

const handleConfirm = () => {
  if (!props.columnData) return;

  // 验证时间范围
  if (editMode.onlineTime && editForm.onlineTime.length === 2) {
    const [startTime, endTime] = editForm.onlineTime;
    const now = new Date();
    const start = new Date(startTime);
    const end = new Date(endTime);

    if (start < now) {
      ElMessage.error('上线时间不得早于当前时间');
      return;
    }

    if (end <= start) {
      ElMessage.error('结束时间不可早于开始时间');
      return;
    }
  }

  // 构建更新数据
  const updateData: Partial<Column> = {
    id: props.columnData.id,
  };

  if (editMode.sort) {
    updateData.sort = editForm.sort;
  }

  if (editMode.onlineTime && editForm.onlineTime.length === 2) {
    updateData.onlineTime = editForm.onlineTime.join(' 至 ');
  }

  if (editMode.isOnline) {
    updateData.isOnline = editForm.isOnline;
  }

  emit('confirm', updateData);
  handleClose();
};

// 禁用早于当前时间的日期
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000;
};

// 监听排序冲突
watch(
  () => editForm.sort,
  (newSort) => {
    if (props.columnData && newSort !== props.columnData.sort) {
      sortConflict.value = props.allColumns.some(
        (item) => item.id !== props.columnData!.id && item.sort === newSort
      );
    } else {
      sortConflict.value = false;
    }
  }
);

// 监听数据变化，重新初始化表单
watch(
  () => props.columnData,
  () => {
    if (props.columnData) {
      initEditForm();
      resetEditMode();
    }
  },
  { immediate: true }
);
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.custom-drawer-header {
  display: flex;
  align-items: center;
  justify-content: space-between;
  padding-bottom: 20px;
  border-bottom: 1px solid #e5e7eb;
  margin-bottom: 0;
  background: #fff;

  .drawer-title {
    font-size: $font-size-large;
    font-weight: 500;
    color: $text-primary;
  }

  .close-button {
    padding: 4px;
    color: $text-medium;
    font-size: $font-size-large;
    transition: color 0.2s;

    &:hover {
      color: $color-primary;
    }

    .el-icon {
      font-size: 18px;
    }
  }
}

.drawer-content {
  padding: $spacing-large;
  overflow-y: auto;

  .view-mode {
    @include display-flex;
    align-items: center;
    justify-content: space-between;

    span {
      flex: 1;
      max-width: 330px;
      overflow: hidden;
      white-space: nowrap;
      text-overflow: ellipsis;
    }

    .edit-btn {
      font-size: 12px;
      padding: $border-radius-tiny $spacing-small;
      height: 24px;
      flex-shrink: 0;
    }
  }

  .edit-mode {
    margin-bottom: $spacing-large;

    .error-tip {
      color: $color-danger;
      font-size: $font-size-tiny;
      margin-top: $spacing-tiny;
    }
  }
}

.drawer-footer {
  padding: 20px 24px 0 24px;
  border-top: 1px solid $border-color;
  @include display-flex;
  justify-content: flex-end;
  gap: 12px;
}

:deep(.el-drawer__header) {
  margin-bottom: 0px !important;
}

:deep(.el-drawer__body) {
  padding: 0;
  display: flex;
  flex-direction: column;
}

:deep(.el-form-item) {
  margin-bottom: $spacing-large;

  .el-form-item__label {
    font-size: 14px;
    color: $text-medium;
    font-weight: 500;
  }

  .el-form-item__content {
    font-size: 14px;
    color: $text-dark;
  }
}
</style>
