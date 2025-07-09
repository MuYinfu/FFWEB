<template>
  <div class="page-list-container">
    <!-- 页面头部 -->
    <div class="page-header">
      <h1 class="page-title">页面列表</h1>
    </div>

    <!-- 筛选区域 -->
    <div class="filter-section">
      <div class="filter-content">
        <div class="filter-item">
          <span class="filter-label">栏目：</span>
          <el-select
            v-model="filterForm.columnId"
            placeholder="请选择栏目"
            clearable
            class="filter-select"
            @change="handleFilterChange"
          >
            <el-option
              v-for="column in columnOptions"
              :key="column.id"
              :label="column.name"
              :value="column.id"
            />
          </el-select>
        </div>
        
        <div class="filter-item">
          <span class="filter-label">品牌：</span>
          <el-input
            v-model="filterForm.brandName"
            placeholder="请输入品牌名称"
            clearable
            class="filter-input"
            @input="handleBrandSearch"
          />
        </div>
      </div>
      
      <div class="filter-actions">
        <el-button type="primary" @click="handleConfigPage">
          配置页面
        </el-button>
      </div>
    </div>

    <!-- 列表内容 -->
    <div class="list-content">
      <el-table
        :data="pageList"
        v-loading="loading"
        class="page-table"
        stripe
      >
        <el-table-column prop="columnName" label="推荐栏目" min-width="120" />
        <el-table-column prop="brandName" label="品牌名称" min-width="150" />
        <el-table-column prop="brandSort" label="品牌排序" width="100" align="center" />
        <el-table-column prop="onlineTime" label="上线时间" width="180" align="center">
          <template #default="{ row }">
            <div class="time-range">
              <div>{{ formatDateTime(row.startTime) }}</div>
              <div class="time-separator">至</div>
              <div>{{ formatDateTime(row.endTime) }}</div>
            </div>
          </template>
        </el-table-column>
        <el-table-column prop="isOnline" label="是否在线" width="100" align="center">
          <template #default="{ row }">
            <span :class="['status-badge', row.isOnline ? 'online' : 'offline']">
              {{ row.isOnline ? '是' : '否' }}
            </span>
          </template>
        </el-table-column>
        <el-table-column label="操作" width="150" align="center">
          <template #default="{ row }">
            <div class="action-buttons">
              <el-button
                type="primary"
                link
                @click="handleViewDetail(row)"
              >
                查看
              </el-button>
              <el-button
                type="danger"
                link
                @click="handleOffline(row)"
                :disabled="!row.isOnline"
              >
                下线
              </el-button>
            </div>
          </template>
        </el-table-column>
      </el-table>

      <!-- 分页 -->
      <div class="pagination-section">
        <el-pagination
          v-model:current-page="pagination.currentPage"
          v-model:page-size="pagination.pageSize"
          :total="pagination.total"
          :page-sizes="[10, 20, 50, 100]"
          layout="total, sizes, prev, pager, next, jumper"
          @size-change="handleSizeChange"
          @current-change="handleCurrentChange"
        />
      </div>
    </div>

    <!-- 查看详情抽屉 -->
    <el-drawer
      v-model="detailDrawer.visible"
      title="查看详情"
      size="500px"
      direction="rtl"
    >
      <div v-if="detailDrawer.data" class="detail-content">
        <div class="detail-item">
          <span class="detail-label">推荐栏目</span>
          <span class="detail-value">{{ detailDrawer.data.columnName }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">品牌排序</span>
          <span class="detail-value">{{ detailDrawer.data.brandSort }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">上线时间</span>
          <span class="detail-value">
            {{ formatDateTime(detailDrawer.data.startTime) }} 至 {{ formatDateTime(detailDrawer.data.endTime) }}
          </span>
        </div>
        <div class="detail-item">
          <span class="detail-label">品牌名称</span>
          <span class="detail-value">{{ detailDrawer.data.brandName }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">标题文案</span>
          <span class="detail-value">{{ detailDrawer.data.titleText || '我是标题文案' }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">按钮文案</span>
          <span class="detail-value">{{ detailDrawer.data.buttonText || '我是按钮文案' }}</span>
        </div>
        <div class="detail-item">
          <span class="detail-label">品牌图片</span>
          <span class="detail-value">
            <el-button type="primary" link @click="handleViewImage">
              查看
            </el-button>
          </span>
        </div>
        <div class="detail-item">
          <span class="detail-label">跳转链接</span>
          <span class="detail-value">
            <el-link :href="detailDrawer.data.jumpUrl || 'https://www.baidu.com/'" target="_blank">
              {{ detailDrawer.data.jumpUrl || 'https://www.baidu.com/' }}
            </el-link>
          </span>
        </div>
        <div class="detail-item">
          <span class="detail-label">页面链接</span>
          <span class="detail-value">
            <el-link :href="detailDrawer.data.pageUrl || 'https://www.flowfusion.cn/'" target="_blank">
              {{ detailDrawer.data.pageUrl || 'https://www.flowfusion.cn/' }}
            </el-link>
          </span>
        </div>
      </div>
    </el-drawer>

    <!-- 下线确认弹窗 -->
    <el-dialog
      v-model="offlineDialog.visible"
      title="品牌下线"
      width="400px"
      align-center
    >
      <div class="offline-content">
        <div class="warning-icon">
          <el-icon size="24"><WarningFilled /></el-icon>
        </div>
        <div class="offline-text">
          确定下线品牌 {{ offlineDialog.brandName }} 吗？下线后，该品牌将不在页面展示，如需恢复，可重新配置，或再次上线操作完成。
        </div>
      </div>
      
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="offlineDialog.visible = false">取消</el-button>
          <el-button type="primary" @click="confirmOffline">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue'
import { ElMessage } from 'element-plus'
import { WarningFilled } from '@element-plus/icons-vue'
import { useRouter } from 'vue-router'

const router = useRouter()

// 筛选表单
const filterForm = reactive({
  columnId: '',
  brandName: ''
})

// 栏目选项
const columnOptions = ref([
  { id: '1', name: '推荐' },
  { id: '2', name: '热门' },
  { id: '3', name: '新品' }
])

// 页面列表数据
const pageList = ref([
  {
    id: '1',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 1,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/'
  },
  {
    id: '2',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 2,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/'
  },
  {
    id: '3',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 3,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/'
  },
  {
    id: '4',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 4,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/'
  },
  {
    id: '5',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 5,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: true,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/'
  },
  {
    id: '6',
    columnName: '推荐',
    brandName: '我是品牌名称',
    brandSort: 6,
    startTime: '2025-06-01 12:00:00',
    endTime: '2025-06-02 23:59:59',
    isOnline: false,
    titleText: '我是标题文案',
    buttonText: '我是按钮文案',
    jumpUrl: 'https://www.baidu.com/',
    pageUrl: 'https://www.flowfusion.cn/'
  }
])

// 分页数据
const pagination = reactive({
  currentPage: 1,
  pageSize: 10,
  total: 6
})

// 加载状态
const loading = ref(false)

// 查看详情抽屉
const detailDrawer = reactive({
  visible: false,
  data: null as any
})

// 下线确认弹窗
const offlineDialog = reactive({
  visible: false,
  brandName: '',
  targetId: ''
})

// 格式化日期时间
const formatDateTime = (dateTime: string) => {
  if (!dateTime) return ''
  return dateTime
}

// 筛选变化处理
const handleFilterChange = () => {
  // 实际项目中这里会调用API进行筛选
  console.log('筛选条件变化:', filterForm)
}

// 品牌搜索处理（防抖）
let searchTimer: number
const handleBrandSearch = () => {
  clearTimeout(searchTimer)
  searchTimer = setTimeout(() => {
    handleFilterChange()
  }, 300)
}

// 配置页面
const handleConfigPage = () => {
  router.push('/super-app/landing-page/page-config')
}

// 查看详情
const handleViewDetail = (row: any) => {
  detailDrawer.data = row
  detailDrawer.visible = true
}

// 查看图片
const handleViewImage = () => {
  ElMessage.info('查看品牌图片功能')
}

// 下线操作
const handleOffline = (row: any) => {
  offlineDialog.brandName = row.brandName
  offlineDialog.targetId = row.id
  offlineDialog.visible = true
}

// 确认下线
const confirmOffline = () => {
  // 找到对应的数据并更新状态
  const targetItem = pageList.value.find(item => item.id === offlineDialog.targetId)
  if (targetItem) {
    targetItem.isOnline = false
    ElMessage.success('品牌下线成功')
  }
  offlineDialog.visible = false
}

// 分页大小变化
const handleSizeChange = (size: number) => {
  pagination.pageSize = size
  pagination.currentPage = 1
  // 实际项目中这里会重新加载数据
}

// 当前页变化
const handleCurrentChange = (page: number) => {
  pagination.currentPage = page
  // 实际项目中这里会重新加载数据
}

// 组件挂载
onMounted(() => {
  // 初始化数据加载
})
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

// 页面特定混合器
@mixin area-padding($padding: 16px 24px) {
  padding: $padding;
}

@mixin border-bottom {
  border-bottom: 1px solid $border-color-app;
}

@mixin card-shadow {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.page-list-container {
  height: 100vh;
  display: flex;
  flex-direction: column;
  background: $bg-lighter;

  .page-header {
    @include area-padding;
    @include border-bottom;
    background: $bg-white;
    
    .page-title {
      margin: 0;
      font-size: 18px;
      font-weight: 600;
      color: $text-dark;
    }
  }

  .filter-section {
    @include area-padding;
    @include border-bottom;
    background: $bg-white;
    display: flex;
    justify-content: space-between;
    align-items: center;
    gap: 16px;

    .filter-content {
      display: flex;
      align-items: center;
      gap: 24px;
      flex: 1;

      .filter-item {
        display: flex;
        align-items: center;
        gap: 8px;

        .filter-label {
          font-size: 14px;
          color: $text-dark;
          white-space: nowrap;
        }

        .filter-select {
          width: 200px;
        }

        .filter-input {
          width: 240px;
        }
      }
    }

    .filter-actions {
      flex-shrink: 0;
    }
  }

  .list-content {
    flex: 1;
    @include area-padding;
    display: flex;
    flex-direction: column;
    overflow: hidden;

    .page-table {
      flex: 1;
      background: $bg-white;
      border-radius: $border-radius-xs;
      @include card-shadow;
      overflow: hidden;

      .time-range {
        display: flex;
        flex-direction: column;
        gap: 2px;
        font-size: 12px;
        line-height: 1.4;

        .time-separator {
          color: $text-secondary;
          text-align: center;
        }
      }

      .status-badge {
        padding: 2px 8px;
        border-radius: 12px;
        font-size: 12px;
        font-weight: 500;

        &.online {
          background: rgba(103, 194, 58, 0.1);
          color: $color-success;
        }

        &.offline {
          background: rgba(245, 108, 108, 0.1);
          color: $color-danger;
        }
      }

      .action-buttons {
        display: flex;
        gap: 8px;
        justify-content: center;
      }
    }

    .pagination-section {
      margin-top: 16px;
      display: flex;
      justify-content: center;
    }
  }

  .detail-content {
    .detail-item {
      display: flex;
      margin-bottom: 20px;
      
      .detail-label {
        width: 80px;
        font-weight: 500;
        color: $text-dark;
        flex-shrink: 0;
      }
      
      .detail-value {
        flex: 1;
        color: $text-secondary;
        word-break: break-all;
      }
    }
  }

  .offline-content {
    display: flex;
    align-items: flex-start;
    gap: 12px;
    padding: 16px 0;

    .warning-icon {
      color: $color-warning;
      flex-shrink: 0;
      margin-top: 2px;
    }

    .offline-text {
      flex: 1;
      line-height: 1.6;
      color: $text-dark;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: center;
    gap: 16px;
  }
}

// 响应式设计（参考栏目列表）
@include tablet {
  .page-list-container {
    .page-header {
      @include area-padding(12px 20px);
    }

    .filter-section {
      @include area-padding(12px 20px);
      flex-direction: column;
      align-items: stretch;
      gap: 12px;

      .filter-content {
        flex-direction: column;
        align-items: stretch;
        gap: 12px;

        .filter-item {
          .filter-select,
          .filter-input {
            width: 100%;
          }
        }
      }
    }

    .list-content {
      @include area-padding(12px 20px);
    }
  }
}

@include mobile {
  .page-list-container {
    .page-header {
      @include area-padding(12px 16px);
      
      .page-title {
        font-size: 16px;
      }
    }

    .filter-section {
      @include area-padding(12px 16px);
    }

    .list-content {
      @include area-padding(12px 16px);

      .page-table {
        font-size: 12px;

        .time-range {
          font-size: 11px;
        }

        .action-buttons {
          flex-direction: column;
          gap: 4px;
        }
      }
    }
  }
}

@include small-mobile {
  .page-list-container {
    .page-header {
      @include area-padding(8px 12px);
    }

    .filter-section {
      @include area-padding(8px 12px);
    }

    .list-content {
      @include area-padding(8px 12px);
    }
  }
}
</style>