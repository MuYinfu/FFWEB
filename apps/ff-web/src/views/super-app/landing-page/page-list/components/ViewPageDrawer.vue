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
    <div v-if="pageData" class="drawer-content">
      <el-form :model="editForm" label-width="120px">
        <!-- 推荐栏目 -->
        <el-form-item label="推荐栏目">
          <div v-if="!editMode.columnName" class="view-mode">
            <span>{{ pageData.columnName }}</span>
            <el-button
              link
              type="primary"
              @click="enableEdit('columnName')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-select
              v-model="editForm.columnName"
              placeholder="请选择栏目"
              style="width: 200px"
            >
              <el-option
                v-for="column in columnOptions"
                :key="column.id"
                :label="column.name"
                :value="column.name"
              />
            </el-select>
          </div>
        </el-form-item>

        <!-- 品牌排序 -->
        <el-form-item label="品牌排序">
          <div v-if="!editMode.brandSort" class="view-mode">
            <span>{{ pageData.brandSort }}</span>
            <el-button
              link
              type="primary"
              @click="enableEdit('brandSort')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-input-number
              v-model="editForm.brandSort"
              :min="1"
              :max="9999"
              placeholder="请输入排序值"
              style="width: 200px"
            />
            <div v-if="sortConflict" class="error-tip">
              该排序已有其他品牌，请确认
            </div>
          </div>
        </el-form-item>

        <!-- 上线时间 -->
        <el-form-item label="上线时间">
          <div v-if="!editMode.onlineTime" class="view-mode">
            <span>{{
              formatOnlineTime(pageData.startTime, pageData.endTime)
            }}</span>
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
              value-format="YYYY-MM-DD HH:mm:ss"
              style="width: 400px"
              :disabled-date="disabledDate"
            />
          </div>
        </el-form-item>

        <!-- 品牌名称 -->
        <el-form-item label="品牌名称">
          <div v-if="!editMode.brandName" class="view-mode">
            <span>{{ pageData.brandName }}</span>
            <el-button
              link
              type="primary"
              @click="enableEdit('brandName')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-input
              v-model="editForm.brandName"
              placeholder="请输入品牌名称"
              maxlength="4"
              show-word-limit
              style="width: 200px"
            />
          </div>
        </el-form-item>

        <!-- 标题文案 -->
        <el-form-item label="标题文案">
          <div v-if="!editMode.titleText" class="view-mode">
            <span>{{ pageData.titleText || '我是标题文案' }}</span>
            <el-button
              link
              type="primary"
              @click="enableEdit('titleText')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-input
              v-model="editForm.titleText"
              placeholder="请输入标题文案"
              maxlength="6"
              show-word-limit
              style="width: 200px"
            />
          </div>
        </el-form-item>

        <!-- 按钮文案 -->
        <el-form-item label="按钮文案">
          <div v-if="!editMode.buttonText" class="view-mode">
            <span>{{ pageData.buttonText || '我是按钮文案' }}</span>
            <el-button
              link
              type="primary"
              @click="enableEdit('buttonText')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-input
              v-model="editForm.buttonText"
              placeholder="请输入按钮文案"
              maxlength="4"
              show-word-limit
              style="width: 200px"
            />
          </div>
        </el-form-item>

        <!-- 品牌图片 -->
        <el-form-item label="品牌图片">
          <div v-if="!editMode.brandImage" class="view-mode">
            <el-button type="primary" link @click="handleViewImage">
              查看
            </el-button>
            <el-button
              link
              type="primary"
              @click="enableEdit('brandImage')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-upload
              class="upload-demo"
              :before-upload="beforeUpload"
              :on-success="handleUploadSuccess"
              :show-file-list="false"
              action="#"
            >
              <el-button type="primary">上传图片</el-button>
            </el-upload>
            <div class="upload-tip">
              支持png、jpg、gif、jpeg格式，大小不超过5MB
            </div>
          </div>
        </el-form-item>

        <!-- 跳转链接 -->
        <el-form-item label="跳转链接">
          <div v-if="!editMode.jumpUrl" class="view-mode">
            <el-link
              :href="pageData.jumpUrl || 'https://www.baidu.com/'"
              target="_blank"
              type="primary"
            >
              {{ truncateUrl(pageData.jumpUrl || 'https://www.baidu.com/') }}
            </el-link>
            <el-button
              link
              type="primary"
              @click="enableEdit('jumpUrl')"
              class="edit-btn"
            >
              修改
            </el-button>
          </div>
          <div v-else class="edit-mode">
            <el-input
              v-model="editForm.jumpUrl"
              placeholder="请输入跳转链接"
              style="width: 300px"
            />
          </div>
        </el-form-item>

        <!-- 是否在线 -->
        <el-form-item label="是否在线">
          <div v-if="!editMode.isOnline" class="view-mode">
            <span>{{ pageData.isOnline ? '是' : '否' }}</span>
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

  <!-- 图片预览弹窗 -->
  <el-dialog
    v-model="imagePreviewVisible"
    title=""
    width="80%"
    :show-close="false"
    center
    class="image-preview-dialog"
  >
    <div class="image-preview-content">
      <img :src="previewImageUrl" alt="品牌图片" class="preview-image" />
      <el-button
        class="close-preview-btn"
        circle
        @click="imagePreviewVisible = false"
      >
        <el-icon><Close /></el-icon>
      </el-button>
    </div>
  </el-dialog>
</template>

<script setup lang="ts">
import { ref, reactive, watch, computed } from 'vue';
import { ElMessage } from 'element-plus';
import { Close } from '@element-plus/icons-vue';

interface PageData {
  id: string;
  columnName: string;
  brandName: string;
  brandSort: number;
  startTime: string;
  endTime: string;
  isOnline: boolean;
  titleText?: string;
  buttonText?: string;
  jumpUrl?: string;
  pageUrl?: string;
}

interface ColumnOption {
  id: string;
  name: string;
}

interface Props {
  modelValue: boolean;
  pageData: PageData | null;
  allPages: PageData[];
  columnOptions: ColumnOption[];
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'confirm', updateData: Partial<PageData>): void;
}

const props = defineProps<Props>();
const emit = defineEmits<Emits>();

const visible = computed({
  get: () => props.modelValue,
  set: (value) => emit('update:modelValue', value),
});
const imagePreviewVisible = ref(false);
const previewImageUrl = ref(
  'https://via.placeholder.com/400x300?text=品牌图片'
);

// 编辑模式状态
const editMode = reactive({
  columnName: false,
  brandSort: false,
  onlineTime: false,
  brandName: false,
  titleText: false,
  buttonText: false,
  brandImage: false,
  jumpUrl: false,
  isOnline: false,
});

// 编辑表单
const editForm = reactive({
  columnName: '',
  brandSort: 1,
  onlineTime: [] as string[],
  brandName: '',
  titleText: '',
  buttonText: '',
  jumpUrl: '',
  isOnline: true,
});

// 排序冲突检测
const sortConflict = ref(false);

// 初始化编辑表单
const initEditForm = () => {
  if (props.pageData) {
    editForm.columnName = props.pageData.columnName;
    editForm.brandSort = props.pageData.brandSort;
    editForm.onlineTime = [props.pageData.startTime, props.pageData.endTime];
    editForm.brandName = props.pageData.brandName;
    editForm.titleText = props.pageData.titleText || '我是标题文案';
    editForm.buttonText = props.pageData.buttonText || '我是按钮文案';
    editForm.jumpUrl = props.pageData.jumpUrl || 'https://www.baidu.com/';
    editForm.isOnline = props.pageData.isOnline;
  }
};

// 启用编辑模式
const enableEdit = (field: keyof typeof editMode) => {
  editMode[field] = true;
};

// 重置编辑模式
const resetEditMode = () => {
  Object.keys(editMode).forEach((key) => {
    editMode[key as keyof typeof editMode] = false;
  });
};

// 格式化上线时间
const formatOnlineTime = (startTime: string, endTime: string) => {
  return `${startTime} 至 ${endTime}`;
};

// 截断URL显示
const truncateUrl = (url: string) => {
  return url.length > 20 ? url.substring(0, 20) + '...' : url;
};

// 禁用日期（不能早于当前时间）
const disabledDate = (time: Date) => {
  return time.getTime() < Date.now() - 24 * 60 * 60 * 1000;
};

// 查看图片
const handleViewImage = () => {
  imagePreviewVisible.value = true;
};

// 上传前验证
const beforeUpload = (file: File) => {
  const isValidType = [
    'image/png',
    'image/jpg',
    'image/jpeg',
    'image/gif',
  ].includes(file.type);
  const isLt5M = file.size / 1024 / 1024 < 5;

  if (!isValidType) {
    ElMessage.error('只支持png、jpg、gif、jpeg格式的图片!');
    return false;
  }
  if (!isLt5M) {
    ElMessage.error('图片大小不能超过5MB!');
    return false;
  }
  return true;
};

// 上传成功
const handleUploadSuccess = (_response: { url?: string }, _file: File) => {
  ElMessage.success('图片上传成功');
  // 这里应该更新图片URL
};

// 关闭抽屉
const handleClose = () => {
  resetEditMode();
  visible.value = false;
};

// 确认提交
const handleConfirm = () => {
  const updateData: Partial<PageData> = {
    id: props.pageData?.id,
  };

  // 收集修改的字段
  if (editMode.columnName) updateData.columnName = editForm.columnName;
  if (editMode.brandSort) updateData.brandSort = editForm.brandSort;
  if (editMode.onlineTime) {
    updateData.startTime = editForm.onlineTime[0];
    updateData.endTime = editForm.onlineTime[1];
  }
  if (editMode.brandName) updateData.brandName = editForm.brandName;
  if (editMode.titleText) updateData.titleText = editForm.titleText;
  if (editMode.buttonText) updateData.buttonText = editForm.buttonText;
  if (editMode.jumpUrl) updateData.jumpUrl = editForm.jumpUrl;
  if (editMode.isOnline) updateData.isOnline = editForm.isOnline;

  // 验证上线时间和在线状态的逻辑
  if (editMode.onlineTime || editMode.isOnline) {
    const now = new Date();
    const startTime = new Date(
      editForm.onlineTime[0] || props.pageData?.startTime || ''
    );
    const endTime = new Date(
      editForm.onlineTime[1] || props.pageData?.endTime || ''
    );
    const isOnline = editMode.isOnline
      ? editForm.isOnline
      : props.pageData?.isOnline;

    // 判断实际在线状态
    const shouldBeOnline = now >= startTime && now <= endTime && isOnline;
    updateData.isOnline = shouldBeOnline;
  }

  emit('confirm', updateData);
  resetEditMode();
  visible.value = false;
};

// 监听排序冲突
watch(
  () => editForm.brandSort,
  (newSort) => {
    if (props.pageData && newSort !== props.pageData.brandSort) {
      sortConflict.value = props.allPages.some(
        (item) => item.id !== props.pageData!.id && item.brandSort === newSort
      );
    } else {
      sortConflict.value = false;
    }
  }
);

// 监听pageData变化，初始化表单
watch(
  () => props.pageData,
  () => {
    if (props.pageData) {
      initEditForm();
    }
  },
  { immediate: true }
);

// 监听抽屉打开状态，初始化表单
watch(
  () => props.modelValue,
  (newValue) => {
    if (newValue && props.pageData) {
      initEditForm();
    }
  }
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
      padding: $border-radius-tiny $spacing-medium;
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

  .upload-demo {
    display: inline-block;
  }

  .upload-tip {
    color: $text-secondary;
    font-size: $font-size-tiny;
    margin-top: $spacing-tiny;
  }
}

.drawer-footer {
  padding: 20px 24px 0 24px;
  border-top: 1px solid $border-color;
  @include display-flex;
  justify-content: flex-end;
  gap: 12px;
}

.image-preview-dialog {
  .image-preview-content {
    position: relative;
    text-align: center;

    .preview-image {
      max-width: 100%;
      max-height: 70vh;
      object-fit: contain;
    }

    .close-preview-btn {
      position: absolute;
      top: -10px;
      right: -10px;
      background: $bg-white;
      border: 1px solid $border-color;
      box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
    }
  }
}

:deep(.el-dialog__header) {
  display: none;
}

:deep(.el-dialog__body) {
  padding: $spacing-large;
}
</style>
