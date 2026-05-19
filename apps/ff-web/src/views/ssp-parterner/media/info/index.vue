<template>
  <div class="adx-page">
    <!-- 搜索和筛选区域 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-form-item label="名称:" class="filter-form-item">
          <el-input
            v-model="searchForm.name"
            placeholder="请输入媒体名称"
            class="filter-input"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="ID:" class="filter-form-item">
          <el-input
            v-model="searchForm.mid"
            placeholder="请输入媒体ID"
            class="filter-input"
            clearable
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="审核状态:" class="filter-form-item">
          <el-select
            v-model="searchForm.audit_status"
            placeholder="请选择审核状态"
            class="filter-select"
            clearable
          >
            <el-option label="审核通过" :value="1" />
            <el-option label="未审核" :value="0" />
          </el-select>
        </el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <el-table
        v-loading="loading"
        :data="rows"
        class="media-table"
        style="width: 100%"
        border
      >
        <el-table-column prop="media_name" label="媒体名称" min-width="160" align="center" />
        <el-table-column prop="media_id" label="媒体ID" min-width="120" align="center" />
        <el-table-column prop="access_mode" label="接入方式" min-width="120" align="center" />
        <el-table-column label="审核状态" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.audit_label }}
          </template>
        </el-table-column>
        <el-table-column prop="created_date" label="创建时间" min-width="140" align="center" />
      </el-table>
    </div>

    <!-- 分页区域 -->
    <div class="pagination-section">
      <el-pagination
        v-model:current-page="pagination.page"
        v-model:page-size="pagination.page_size"
        :total="pagination.total"
        :page-sizes="[10, 20, 50, 100]"
        layout="prev, pager, next, sizes, total"
        @size-change="handleSizeChange"
        @current-change="handleCurrentChange"
      />
    </div>
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import {
  sspPortalMediaList,
  type SspPortalMediaRow,
} from '@/api/ssp-portal';

const loading = ref(false);
const rows = ref<SspPortalMediaRow[]>([]);
const searchForm = reactive<{
  name: string;
  mid: string;
  audit_status: number | undefined;
}>({
  name: '',
  mid: '',
  audit_status: undefined,
});

const pagination = reactive({
  page: 1,
  page_size: 50,
  total: 0,
});

const fetchList = async () => {
  try {
    loading.value = true;
    const res = await sspPortalMediaList({
      page: pagination.page,
      page_size: pagination.page_size,
      name: searchForm.name || undefined,
      mid: searchForm.mid || undefined,
      audit_status: searchForm.audit_status,
    });
    rows.value = res.list;
    pagination.total = res.total;
  } catch (e: unknown) {
    const err = e as { message?: string };
    ElMessage.error(err?.message || '加载失败');
  } finally {
    loading.value = false;
  }
};

const handleSearch = () => {
  pagination.page = 1;
  fetchList();
};

const handleReset = () => {
  searchForm.name = '';
  searchForm.mid = '';
  searchForm.audit_status = undefined;
  pagination.page = 1;
  fetchList();
};

const handleSizeChange = (size: number) => {
  pagination.page_size = size;
  pagination.page = 1;
  fetchList();
};

const handleCurrentChange = (page: number) => {
  pagination.page = page;
  fetchList();
};

onMounted(() => {
  fetchList();
});
</script>

<style scoped lang="scss">
@use '../_ssp-media-page' as *;
</style>
