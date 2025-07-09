<template>
  <div class="config-management">
    <!-- 筛选区 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-input
          v-model="searchForm.configName"
          placeholder="配置名称：请输入配置名称"
          class="filter-input"
        />
        <el-select
          v-model="searchForm.status"
          placeholder="状态：请选择状态"
          class="filter-select"
        >
          <el-option label="全部" value="" />
          <el-option label="启用" value="enabled" />
          <el-option label="禁用" value="disabled" />
        </el-select>
        <!-- <el-button type="primary" @click="searchConfigs">搜索</el-button>
        <el-button @click="resetSearch">重置</el-button> -->
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <el-button type="primary" @click="openCreateConfigDrawer">
          新建配置
        </el-button>
        <el-button type="primary">批量操作</el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table :data="configList" class="config-table" style="width: 100%">
          <el-table-column label="配置名称" min-width="150">
            <template #default="{ row }">
              <div class="config-name">{{ row.name }}</div>
            </template>
          </el-table-column>
          <el-table-column prop="type" label="配置类型" min-width="120" />
          <el-table-column label="状态" min-width="100">
            <template #default="{ row }">
              <el-tag :type="row.status === 'enabled' ? 'success' : 'danger'">
                {{ row.status === 'enabled' ? '启用' : '禁用' }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="createTime" label="创建时间" min-width="180" />
          <el-table-column prop="updateTime" label="更新时间" min-width="180" />
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <div class="config-actions">
                <el-button
                  link
                  size="small"
                  @click="editConfig(row)"
                  type="primary"
                >
                  编辑
                </el-button>
                <el-button
                  link
                  size="small"
                  @click="copyConfig(row)"
                  type="primary"
                >
                  复制
                </el-button>
                <el-button
                  link
                  size="small"
                  @click="deleteConfig(row)"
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
  configName: '',
  status: '',
});

// 分页信息
const currentPage = ref(1);
const pageSize = ref(10);
const total = ref(0);

// 配置列表
const configList = ref([
  {
    id: '1',
    name: '首页弹窗配置',
    type: '广告弹窗',
    status: 'enabled',
    createTime: '2024-01-15 10:30:00',
    updateTime: '2024-01-20 14:20:00',
  },
  {
    id: '2',
    name: '活动推广弹窗',
    type: '广告弹窗',
    status: 'disabled',
    createTime: '2024-01-10 09:15:00',
    updateTime: '2024-01-18 16:45:00',
  },
]);

// 搜索配置
const searchConfigs = () => {
  ElMessage.info('搜索功能开发中...');
};

// 重置搜索
const resetSearch = () => {
  searchForm.configName = '';
  searchForm.status = '';
  ElMessage.success('搜索条件已重置');
};

// 新建配置
const openCreateConfigDrawer = () => {
  ElMessage.info('新建配置功能开发中...');
};

// 编辑配置
const editConfig = (config: any) => {
  ElMessage.info(`编辑配置: ${config.name}`);
};

// 复制配置
const copyConfig = (config: any) => {
  ElMessage.success(`配置 "${config.name}" 已复制`);
};

// 删除配置
const deleteConfig = (config: any) => {
  ElMessageBox.confirm(`确定要删除配置 "${config.name}" 吗？`, '确认删除', {
    confirmButtonText: '确定',
    cancelButtonText: '取消',
    type: 'warning',
  }).then(() => {
    ElMessage.success(`配置 "${config.name}" 已删除`);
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
  total.value = configList.value.length;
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
.config-management {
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

  // 配置名称样式
  .config-name {
    font-weight: 500;
    color: $text-dark;
  }

  // 操作按钮样式
  .config-actions {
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
  .config-management {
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
  .config-management {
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
    .config-table {
      font-size: 12px;
    }

    .config-actions {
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
  .config-management {
    .filter-area,
    .operation-area {
      @include area-padding(8px 12px);
    }

    .config-table {
      font-size: 11px;
    }

    .config-actions {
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
