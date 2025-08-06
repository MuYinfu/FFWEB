<template>
  <div class="brand-list">
    <!-- 筛选区 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-select
          v-model="searchForm.status"
          placeholder="状态：请选择品牌状态"
          class="filter-select"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option label="可用" :value="BrandStatus.ACTIVE" />
          <el-option label="停用" :value="BrandStatus.INACTIVE" />
        </el-select>
        <el-input
          v-model="searchForm.name"
          placeholder="名称：请输入品牌名称"
          class="filter-input"
          clearable
        />
        <el-select
          v-model="searchForm.industry"
          placeholder="行业：请选择品牌行业"
          class="filter-select"
          clearable
        >
          <el-option label="全部" value="" />
          <el-option
            v-for="(label, value) in BrandIndustryMap"
            :key="value"
            :label="label"
            :value="value"
          />
        </el-select>
        <el-button type="primary" @click="handleSearch">搜索</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 操作区 -->
    <div class="operation-area">
      <div class="operation-controls">
        <el-button type="primary" @click="handleCreateBrand"
          >新建品牌</el-button
        >
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table
          :data="brandList"
          class="brand-table"
          style="width: 100%"
          v-loading="loading"
        >
          <el-table-column label="品牌状态" min-width="100">
            <template #default="{ row }">
              <el-tag
                :type="row.status === BrandStatus.ACTIVE ? 'success' : 'danger'"
              >
                {{ BrandStatusMap[row.status as BrandStatus] }}
              </el-tag>
            </template>
          </el-table-column>
          <el-table-column prop="name" label="品牌名称" min-width="150" />
          <el-table-column label="品牌行业" min-width="120">
            <template #default="{ row }">
              {{ BrandIndustryMap[row.industry as BrandIndustry] }}
            </template>
          </el-table-column>
          <el-table-column label="创建时间" min-width="180">
            <template #default="{ row }">
              {{ formatDateTime(row.createTime) }}
            </template>
          </el-table-column>
          <el-table-column label="操作" width="200">
            <template #default="{ row }">
              <div class="brand-actions">
                <el-button
                  link
                  size="small"
                  type="primary"
                  @click="handleView(row)"
                >
                  查看
                </el-button>
                <el-button
                  v-if="row.status === BrandStatus.ACTIVE"
                  link
                  size="small"
                  type="danger"
                  @click="handleOffline(row)"
                >
                  下线
                </el-button>
                <el-button
                  v-else
                  link
                  size="small"
                  type="success"
                  @click="handleOnline(row)"
                >
                  上线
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

    <!-- 查看品牌详情抽屉 -->
    <BrandDetailDrawer
      v-model="detailDrawerVisible"
      :brand-id="selectedBrandId"
      @update:visible="detailDrawerVisible = $event"
    />

    <!-- 品牌下线确认弹窗 -->
    <el-dialog
      v-model="offlineDialogVisible"
      title="品牌下线"
      width="500px"
      :show-close="false"
    >
      <div class="offline-dialog-content">
        <el-icon class="warning-icon" size="24">
          <WarningFilled />
        </el-icon>
        <div class="dialog-text">
          确定下线品牌
          {{ selectedBrand?.name }}
          吗？下线后，该品牌下所有广告将立刻停止投放。即使恢复上线品牌，历史广告也无法自动恢复，需重新配置。
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="offlineDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmOffline">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { WarningFilled } from '@element-plus/icons-vue';
import { useRouter } from 'vue-router';
import {
  type BrandInfo,
  type BrandListParams,
  BrandStatus,
  BrandIndustry,
  BrandStatusMap,
  BrandIndustryMap,
} from '@/types/brand';
import { updateBrandStatus } from '@/api/brand-management';
import BrandDetailDrawer from '@/views/brand-advertising/brand-list/components/BrandDetailDrawer.vue';

const router = useRouter();

// 响应式数据
const loading = ref(false);
const brandList = ref<BrandInfo[]>([]);
const total = ref(0);
const currentPage = ref(1);
const pageSize = ref(10);

// 搜索表单
const searchForm = reactive<BrandListParams>({
  status: undefined,
  name: '',
  industry: undefined,
});

// 抽屉和弹窗状态
const detailDrawerVisible = ref(false);
const offlineDialogVisible = ref(false);
const selectedBrandId = ref('');
const selectedBrand = ref<BrandInfo | null>(null);

// 格式化日期时间
const formatDateTime = (dateTime: string) => {
  return new Date(dateTime).toLocaleString('zh-CN', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
  });
};

// 模拟品牌数据
const mockBrandData: BrandInfo[] = [
  {
    id: '1',
    name: '可口可乐',
    industry: BrandIndustry.FOOD,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/FF0000/FFFFFF?text=Coca',
    createTime: '2024-01-15 10:30:00',
    exposureFrequency: {
      type: 'daily',
      limit: 3,
    },
  },
  {
    id: '2',
    name: '苹果公司',
    industry: BrandIndustry.TECHNOLOGY,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/000000/FFFFFF?text=Apple',
    createTime: '2024-01-20 14:15:30',
    exposureFrequency: {
      type: 'weekly',
      limit: 5,
    },
  },
  {
    id: '3',
    name: '耐克',
    industry: BrandIndustry.SPORTS,
    status: BrandStatus.INACTIVE,
    logo: 'https://via.placeholder.com/80x80/FF6600/FFFFFF?text=Nike',
    createTime: '2024-02-01 09:45:20',
    exposureFrequency: {
      type: 'daily',
      limit: 2,
    },
  },
  {
    id: '4',
    name: '宝马汽车',
    industry: BrandIndustry.AUTOMOTIVE,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/0066CC/FFFFFF?text=BMW',
    createTime: '2024-02-05 16:20:10',
    exposureFrequency: {
      type: 'monthly',
      limit: 10,
    },
  },
  {
    id: '5',
    name: '香奈儿',
    industry: BrandIndustry.FASHION,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/000000/FFFFFF?text=Chanel',
    createTime: '2024-02-10 11:30:45',
    exposureFrequency: {
      type: 'weekly',
      limit: 3,
    },
  },
  {
    id: '6',
    name: '星巴克',
    industry: BrandIndustry.FOOD,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/00704A/FFFFFF?text=Starbucks',
    createTime: '2024-02-12 08:15:30',
    exposureFrequency: {
      type: 'daily',
      limit: 4,
    },
  },
  {
    id: '7',
    name: '中国银行',
    industry: BrandIndustry.FINANCE,
    status: BrandStatus.INACTIVE,
    logo: 'https://via.placeholder.com/80x80/CC0000/FFFFFF?text=BOC',
    createTime: '2024-02-15 13:45:20',
    exposureFrequency: {
      type: 'weekly',
      limit: 2,
    },
  },
  {
    id: '8',
    name: '华为',
    industry: BrandIndustry.TECHNOLOGY,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/FF0000/FFFFFF?text=Huawei',
    createTime: '2024-02-18 15:30:10',
    exposureFrequency: {
      type: 'daily',
      limit: 5,
    },
  },
  {
    id: '9',
    name: '迪士尼',
    industry: BrandIndustry.ENTERTAINMENT,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/0066FF/FFFFFF?text=Disney',
    createTime: '2024-02-20 10:20:30',
    exposureFrequency: {
      type: 'monthly',
      limit: 8,
    },
  },
  {
    id: '10',
    name: '阿迪达斯',
    industry: BrandIndustry.SPORTS,
    status: BrandStatus.ACTIVE,
    logo: 'https://via.placeholder.com/80x80/000000/FFFFFF?text=Adidas',
    createTime: '2024-02-22 12:10:15',
    exposureFrequency: {
      type: 'weekly',
      limit: 4,
    },
  },
];

// 获取品牌列表
const fetchBrandList = async () => {
  try {
    loading.value = true;

    // 模拟API延迟
    await new Promise((resolve) => setTimeout(resolve, 500));

    // 筛选数据
    let filteredData = [...mockBrandData];

    // 按状态筛选
    if (searchForm.status !== undefined) {
      filteredData = filteredData.filter(
        (brand) => brand.status === searchForm.status
      );
    }

    // 按名称筛选
    if (searchForm.name && searchForm.name.trim()) {
      filteredData = filteredData.filter((brand) =>
        brand.name.toLowerCase().includes(searchForm.name!.toLowerCase())
      );
    }

    // 按行业筛选
    if (searchForm.industry !== undefined) {
      filteredData = filteredData.filter(
        (brand) => brand.industry === searchForm.industry
      );
    }

    // 分页处理
    const startIndex = (currentPage.value - 1) * pageSize.value;
    const endIndex = startIndex + pageSize.value;
    const paginatedData = filteredData.slice(startIndex, endIndex);

    brandList.value = paginatedData;
    total.value = filteredData.length;
  } catch (error) {
    console.error('获取品牌列表失败:', error);
    ElMessage.error('获取品牌列表失败');
  } finally {
    loading.value = false;
  }
};

// 搜索
const handleSearch = () => {
  currentPage.value = 1;
  fetchBrandList();
};

// 重置
const handleReset = () => {
  searchForm.status = undefined;
  searchForm.name = '';
  searchForm.industry = undefined;
  currentPage.value = 1;
  fetchBrandList();
};

// 新建品牌
const handleCreateBrand = () => {
  router.push('/brand-advertising/brand-config');
};

// 查看品牌详情
const handleView = (brand: BrandInfo) => {
  selectedBrandId.value = brand.id;
  detailDrawerVisible.value = true;
};

// 下线品牌
const handleOffline = (brand: BrandInfo) => {
  selectedBrand.value = brand;
  offlineDialogVisible.value = true;
};

// 上线品牌
const handleOnline = async (brand: BrandInfo) => {
  try {
    await updateBrandStatus(brand.id, BrandStatus.ACTIVE);
    ElMessage.success(`品牌 "${brand.name}" 已上线`);
    fetchBrandList();
  } catch (error) {
    console.error('上线品牌失败:', error);
    ElMessage.error('上线品牌失败');
  }
};

// 确认下线
const confirmOffline = async () => {
  if (!selectedBrand.value) return;

  try {
    await updateBrandStatus(selectedBrand.value.id, BrandStatus.INACTIVE);
    ElMessage.success(`品牌 "${selectedBrand.value.name}" 已下线`);
    offlineDialogVisible.value = false;
    selectedBrand.value = null;
    fetchBrandList();
  } catch (error) {
    console.error('下线品牌失败:', error);
    ElMessage.error('下线品牌失败');
  }
};

// 分页处理
const handleSizeChange = (size: number) => {
  pageSize.value = size;
  currentPage.value = 1;
  fetchBrandList();
};

const handleCurrentChange = (page: number) => {
  currentPage.value = page;
  fetchBrandList();
};

// 初始化
onMounted(() => {
  fetchBrandList();
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.brand-list {
  background: $bg-white;
}

.filter-area {
  @include area-padding;
  @include border-bottom;

  .filter-controls {
    @include display-flex;
    gap: $spacing-medium;
    flex-wrap: wrap;

    .filter-input,
    .filter-select {
      width: 200px;
    }
  }
}

.operation-area {
  @include area-padding;
  @include border-bottom;

  .operation-controls {
    @include flex-center;
    gap: 12px;
  }
}

.content-area {
  background: $bg-white;
  padding: 24px;

  .table-section {
    min-height: 400px;
    padding: 0;

    .brand-table {
      font-size: 14px;
    }

    .brand-actions {
      @include display-flex;
      gap: $spacing-small;
      flex-wrap: wrap;
    }
  }
}

.pagination-section {
  @include area-padding;
  display: flex;
  justify-content: center;
  border-top: 1px solid $border-color-app;
  background: $bg-white;
}

.offline-dialog-content {
  @include display-flex;
  align-items: flex-start;
  gap: $spacing-medium;
  padding: $spacing-large 0;

  .warning-icon {
    color: $color-warning;
    flex-shrink: 0;
    margin-top: 2px;
  }

  .dialog-text {
    flex: 1;
    line-height: 1.6;
    color: $text-dark;
  }
}

.dialog-footer {
  @include display-flex;
  justify-content: flex-end;
  gap: $spacing-medium;
}
</style>
