<template>
  <div class="popup-config-management">
    <!-- 筛选区 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-input
          v-model="searchForm.popupName"
          placeholder="弹窗名称：请输入弹窗名称"
          class="filter-input"
        />
        <el-select
          v-model="searchForm.type"
          placeholder="弹窗类型：请选择类型"
          class="filter-select"
        >
          <el-option label="全部" value="" />
          <el-option label="图片弹窗" value="image" />
          <el-option label="文本弹窗" value="text" />
          <el-option label="视频弹窗" value="video" />
        </el-select>
        <!-- <el-button type="primary" @click="searchPopups">搜索</el-button>
        <el-button @click="resetSearch">重置</el-button> -->
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <el-button type="primary" @click="openCreatePopupDrawer">
          新建弹窗
        </el-button>
        <el-button type="primary">模板管理</el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table :data="popupList" class="popup-table" style="width: 100%">
          <el-table-column label="弹窗名称" min-width="150">
            <template #default="{ row }">
              <div class="popup-name">{{ row.name }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="弹窗类型" min-width="120" />
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'active' ? 'success' : 'info'">
                {{ row.status === 'active' ? '启用' : '停用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="showCount" label="展示次数" min-width="120" />
          <el-table-column prop="clickCount" label="点击次数" min-width="120" />
          <el-table-column prop="createTime" label="创建时间" min-width="180" />
          <el-table-column label="操作" width="250">
            <template #default="{ row }">
              <div class="popup-actions">
                <el-button
                  link
                  size="small"
                  @click="previewPopup(row)"
                  type="primary"
                >
                  预览
                </el-button>
                <el-button
                  link
                  size="small"
                  @click="editPopup(row)"
                  type="primary"
                >
                  编辑
                </el-button>
                <el-button
                  link
                  size="small"
                  @click="copyPopup(row)"
                  type="primary"
                >
                  复制
                </el-button>
                <el-button
                  link
                  size="small"
                  @click="deletePopup(row)"
                  type="danger"
                >
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>

      <!-- 分页区域 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="currentPage"
          :page-size="pageSize"
          :total="total"
          layout="prev, pager, next, sizes"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage, ElMessageBox } from 'element-plus';

// 搜索表单
const searchForm = reactive({
  popupName: '',
  type: '',
});

// 分页信息
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 弹窗列表
const popupList = ref([
  {
    id: '1',
    name: '新用户欢迎弹窗',
    type: '图片弹窗',
    status: 'active',
    showCount: 1250,
    clickCount: 89,
    createTime: '2024-01-15 10:30:00',
  },
  {
    id: '2',
    name: '活动推广弹窗',
    type: '视频弹窗',
    status: 'inactive',
    showCount: 856,
    clickCount: 45,
    createTime: '2024-01-10 09:15:00',
  },
]);

// 搜索弹窗
const searchPopups = () => {
  ElMessage.info('搜索功能开发中...');
};

// 重置搜索
const resetSearch = () => {
  searchForm.popupName = '';
  searchForm.type = '';
  ElMessage.success('搜索条件已重置');
};

// 新建弹窗
const openCreatePopupDrawer = () => {
  ElMessage.info('新建弹窗功能开发中...');
};

// 预览弹窗
const previewPopup = (popup: any) => {
  ElMessage.info(`预览弹窗: ${popup.name}`);
};

// 编辑弹窗
const editPopup = (popup: any) => {
  ElMessage.info(`编辑弹窗: ${popup.name}`);
};

// 复制弹窗
const copyPopup = (popup: any) => {
  ElMessage.success(`弹窗 "${popup.name}" 已复制`);
};

// 删除弹窗
const deletePopup = (popup: any) => {
  ElMessageBox.confirm(`确定要删除弹窗 "${popup.name}" 吗？`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    ElMessage.success(`弹窗 "${popup.name}" 已删除`);
  });
};

// 分页处理
const handleSizeChange = (size: number) => {
  pageSize.value = size;
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
};

onMounted(() => {
  total.value = popupList.value.length;
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

// 混入定义
@mixin area-padding($size: 16px 24px) {
  padding: $size;
}

@mixin border-bottom {
  border-bottom: 1px solid $border-color-app;
}

// 页面整体样式
.popup-config-management {
  background: $bg-white;
  border-radius: $border-radius-xs;
  overflow: hidden;
  height: 100%;

  // 筛选区样式
  .filter-area {
    @include area-padding;
    @include border-bottom;

    .filter-controls {
      @include display-flex;
      gap: 12px;
      flex-wrap: wrap;

      .filter-input {
        width: 200px;
      }

      .filter-select {
        width: 200px;
      }
    }
  }

  // 操作区样式
  .operation-area {
    @include area-padding;
    @include border-bottom;
    background: $bg-white;

    .operation-controls {
      @include flex-center;
      gap: 12px;
    }
  }

  // 内容区样式
  .content-area {
    background: $bg-white;
    padding: 24px;

    .table-section {
      min-height: 400px;
    }
  }

  // 弹窗名称样式
  .popup-name {
    font-weight: 500;
    color: $text-dark;
  }

  // 操作按钮样式
  .popup-actions {
    display: flex;

    .el-button {
      color: $primary-color;
      transition: color 0.3s ease;
    }
  }

  // 分页区域
  .pagination-section {
    padding: 16px 0;
    display: flex;
    justify-content: center;
    border-top: 1px solid $border-color-app;
    background: $bg-white;
  }
}

// 响应式设计
@include tablet {
  .popup-config-management {
    .filter-area,
    .operation-area {
      @include area-padding(12px 16px);
    }

    .filter-controls {
      flex-wrap: wrap;
      gap: 8px;

      .filter-input,
      .filter-select {
        flex: 1;
        min-width: 200px;
      }
    }

    .operation-controls {
      justify-content: center;
    }
  }
}

@include mobile {
  .popup-config-management {
    .filter-area,
    .operation-area {
      @include area-padding(12px 16px);
    }

    .filter-controls {
      flex-direction: column;
      gap: 8px;
      align-items: stretch;

      .filter-input,
      .filter-select {
        width: 100%;
      }
    }

    .operation-controls {
      justify-content: center;
    }

    // 移动端表格优化
    .popup-table {
      font-size: 12px;
    }

    .popup-actions {
      flex-wrap: wrap;
      gap: 4px;

      .el-button {
        font-size: 11px;
        padding: 2px 6px;
      }
    }

    .pagination-section {
      @include area-padding(12px 16px);
    }
  }
}

@include small-mobile {
  .popup-config-management {
    .filter-area,
    .operation-area {
      @include area-padding(8px 12px);
    }

    .popup-table {
      font-size: 11px;
    }

    .popup-actions {
      .el-button {
        font-size: 10px;
        padding: 1px 4px;
      }
    }

    .pagination-section {
      @include area-padding(8px 12px);
    }
  }
}
</style>
