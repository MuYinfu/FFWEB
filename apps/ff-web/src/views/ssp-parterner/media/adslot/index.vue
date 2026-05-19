<template>
  <div class="adx-page">
    <!-- 搜索和筛选区域 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-form-item label="广告位:" class="filter-form-item">
          <el-select
            v-model="searchForm.ad_slot_type"
            placeholder="请选择广告位"
            class="filter-select"
            clearable
          >
            <el-option
              v-for="t in AD_SLOT_TYPES"
              :key="t.value"
              :label="t.name"
              :value="t.value"
            />
          </el-select>
        </el-form-item>
        <el-form-item label="广告位ID:" class="filter-form-item">
          <el-input
            v-model="searchForm.imp_id"
            placeholder="请输入广告位ID"
            clearable
            class="filter-input"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="广告位名称:" class="filter-form-item">
          <el-input
            v-model="searchForm.ad_slot_name"
            placeholder="请输入广告位名称"
            clearable
            class="filter-input"
            @keyup.enter="handleSearch"
          />
        </el-form-item>
        <el-form-item label="OS:" class="filter-form-item">
          <el-select
            v-model="searchForm.os"
            placeholder="请选择OS"
            class="filter-select"
            clearable
          >
            <el-option label="android" value="android" />
            <el-option label="iOS" value="iOS" />
          </el-select>
        </el-form-item>
        <el-form-item label="属性:" class="filter-form-item">
          <el-select
            v-model="searchForm.slot_attr"
            placeholder="请选择属性"
            class="filter-select"
            clearable
          >
            <el-option label="正式" :value="1" />
            <el-option label="测试" :value="2" />
          </el-select>
        </el-form-item>
        <el-form-item label="创建时间:" class="filter-form-item filter-form-item--range">
          <el-date-picker
            v-model="searchForm.created_from"
            type="date"
            placeholder="请选择开始时间"
            value-format="YYYY-MM-DD"
            class="filter-date"
          />
          <span class="range-sep">至</span>
          <el-date-picker
            v-model="searchForm.created_to"
            type="date"
            placeholder="请选择结束时间"
            value-format="YYYY-MM-DD"
            class="filter-date"
          />
        </el-form-item>
        <el-form-item label="状态:" class="filter-form-item">
          <el-select
            v-model="searchForm.status"
            placeholder="请选择状态"
            class="filter-select"
            clearable
          >
            <el-option label="开启" :value="1" />
            <el-option label="关闭" :value="0" />
          </el-select>
        </el-form-item>
        <el-button type="primary" @click="handleSearch">查询</el-button>
        <el-button @click="handleReset">重置</el-button>
      </div>
    </div>

    <!-- 创建按钮 -->
    <div class="create-button">
      <el-button type="primary" @click="openCreate">新建广告位</el-button>
    </div>

    <!-- 表格区域 -->
    <div class="table-section">
      <el-table
        v-loading="loading"
        :data="rows"
        class="adslot-table"
        style="width: 100%"
        border
      >
        <el-table-column label="广告位" min-width="100" align="center">
          <template #default="{ row }">
            {{ getAdSlotTypeName(row.ad_slot_type) }}
          </template>
        </el-table-column>
        <el-table-column label="广告位ID" min-width="120" align="center">
          <template #default="{ row }">
            {{ row.imp_id || '—' }}
          </template>
        </el-table-column>
        <el-table-column prop="ad_slot_name" label="广告位名称" min-width="140" align="center" />
        <el-table-column prop="os" label="OS" width="100" align="center" />
        <el-table-column label="属性" width="120" align="center">
          <template #default="{ row }">
            {{ row.slot_attr === 2 ? '测试' : '正式' }}
          </template>
        </el-table-column>
        <el-table-column prop="created_time" label="创建时间" min-width="170" align="center" />
        <el-table-column label="状态" width="100" align="center">
          <template #default="{ row }">
            {{ row.status === 1 ? '开启' : '关闭' }}
          </template>
        </el-table-column>
        <el-table-column label="操作" width="120" fixed="right" align="center">
          <template #default="{ row }">
            <el-button link type="primary" size="small" @click="openManage(row.id)">
              管理
            </el-button>
          </template>
        </el-table-column>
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

    <PortalAdSlotFormDrawer
      v-model="createOpen"
      mode="create"
      @close="createOpen = false"
      @success="onFormOk"
    />
    <PortalAdSlotFormDrawer
      v-model="manageOpen"
      mode="manage"
      :adslot-id="manageId"
      @close="manageOpen = false"
      @success="onFormOk"
    />
  </div>
</template>

<script setup lang="ts">
import { reactive, ref, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { AD_SLOT_TYPES, getAdSlotTypeName } from '@/constants/adSlotTypes';
import { sspPortalAdslotList, type SspPortalAdslotRow } from '@/api/ssp-portal';
import PortalAdSlotFormDrawer from './components/PortalAdSlotFormDrawer.vue';

const loading = ref(false);
const rows = ref<SspPortalAdslotRow[]>([]);
const createOpen = ref(false);
const manageOpen = ref(false);
const manageId = ref<number | null>(null);

const searchForm = reactive<{
  ad_slot_type: string;
  imp_id: string;
  ad_slot_name: string;
  os: string;
  slot_attr: number | undefined;
  status: number | undefined;
  created_from: string;
  created_to: string;
}>({
  ad_slot_type: '',
  imp_id: '',
  ad_slot_name: '',
  os: '',
  slot_attr: undefined,
  status: undefined,
  created_from: '',
  created_to: '',
});

const pagination = reactive({
  page: 1,
  page_size: 50,
  total: 0,
});

const fetchList = async () => {
  if (searchForm.created_from && searchForm.created_to) {
    if (searchForm.created_to < searchForm.created_from) {
      ElMessage.warning('结束时间不能小于开始时间');
      return;
    }
  }
  try {
    loading.value = true;
    const res = await sspPortalAdslotList({
      page: pagination.page,
      page_size: pagination.page_size,
      ad_slot_type: searchForm.ad_slot_type || undefined,
      imp_id: searchForm.imp_id || undefined,
      ad_slot_name: searchForm.ad_slot_name || undefined,
      os: searchForm.os || undefined,
      slot_attr: searchForm.slot_attr,
      status: searchForm.status,
      created_from: searchForm.created_from || undefined,
      created_to: searchForm.created_to || undefined,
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
  searchForm.ad_slot_type = '';
  searchForm.imp_id = '';
  searchForm.ad_slot_name = '';
  searchForm.os = '';
  searchForm.slot_attr = undefined;
  searchForm.status = undefined;
  searchForm.created_from = '';
  searchForm.created_to = '';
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

const openCreate = () => {
  createOpen.value = true;
};

const openManage = (id: number) => {
  manageId.value = id;
  manageOpen.value = true;
};

const onFormOk = () => {
  fetchList();
};

onMounted(() => {
  void fetchList();
});
</script>

<style scoped lang="scss">
@use '../_ssp-media-page' as *;
</style>
