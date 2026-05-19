<template>
  <div class="adx-page">
    <div class="filter-area">
      <div class="filter-controls">
        <el-form-item label="账号名称:" class="filter-form-item">
          <el-input
            v-model="searchForm.username"
            placeholder="请输入账号名称"
            class="filter-input"
            clearable
            @keyup.enter="loadMemberList"
          />
        </el-form-item>
        <el-form-item label="邮箱:" class="filter-form-item">
          <el-input
            v-model="searchForm.email"
            placeholder="请输入邮箱"
            class="filter-input"
            clearable
            @keyup.enter="loadMemberList"
          />
        </el-form-item>
        <el-form-item
          v-if="listKindQuery === 'external_company'"
          label="公司:"
          class="filter-form-item"
        >
          <el-input
            v-model="searchForm.company_name"
            placeholder="请输入公司名称"
            class="filter-input"
            clearable
            maxlength="100"
            @keyup.enter="loadMemberList"
          />
        </el-form-item>
        <el-button type="primary" @click="loadMemberList">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </div>
    </div>

    <div class="table-section">
      <el-table v-loading="tableLoading" :data="memberList" style="width: 100%" border>
        <el-table-column prop="account_name" label="账号名称" min-width="140" align="center">
          <template #default="{ row }">
            {{ row.account_name?.trim() || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="email" label="邮箱" min-width="220" align="center" />
        <el-table-column prop="phone" label="联系电话" min-width="150" align="center" />
        <el-table-column
          v-if="listKindQuery === 'external_company'"
          prop="company_name"
          label="公司"
          min-width="160"
          align="center"
        >
          <template #default="{ row }">
            {{ row.company_name?.trim() || '-' }}
          </template>
        </el-table-column>
        <el-table-column prop="role_name" label="角色" min-width="140" align="center" />
        <el-table-column prop="create_time" label="创建时间" min-width="180" align="center" />
        <el-table-column
          prop="last_login_time"
          label="最后登录时间"
          min-width="180"
          align="center"
        />
      </el-table>
    </div>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { getTeamMemberList } from '@/api/team-management';
import type { TeamMemberItem, TeamSearchForm } from '@/types/team';

const route = useRoute();

const listKindQuery = computed((): 'internal' | 'ssp' | 'external_company' | undefined => {
  const segment = route.meta.teamListKind;
  if (segment === 'ssp') return 'ssp';
  if (segment === 'internal') return 'internal';
  if (segment === 'external_company') return 'external_company';
  return undefined;
});

const tableLoading = ref(false);
const memberList = ref<TeamMemberItem[]>([]);

const searchForm = reactive<TeamSearchForm>({
  username: '',
  email: '',
  company_name: '',
});

const loadMemberList = async () => {
  tableLoading.value = true;
  try {
    const resp = await getTeamMemberList({
      username: searchForm.username?.trim() || undefined,
      email: searchForm.email?.trim() || undefined,
      company_name: searchForm.company_name?.trim() || undefined,
      list_kind: listKindQuery.value,
    });
    memberList.value = resp?.list || [];
  } finally {
    tableLoading.value = false;
  }
};

const resetSearch = () => {
  searchForm.username = '';
  searchForm.email = '';
  searchForm.company_name = '';
  loadMemberList();
};

onMounted(() => {
  loadMemberList();
});

watch(
  () => route.path,
  () => {
    loadMemberList();
  }
);
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.adx-page {
  background: $bg-white;
  border-radius: $border-radius-xs;
}

.filter-area {
  padding: $spacing-xl;
  border-bottom: 1px solid #ebeef5;

  .filter-controls {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-medium;
    align-items: center;

    .filter-form-item {
      width: 320px;
      margin-bottom: 0;
      :deep(.el-form-item__label) {
        padding-right: $spacing-xs;
        white-space: nowrap;
        font-weight: 600;
        font-size: 15px;
      }
      :deep(.el-form-item__content) {
        .filter-input {
          width: 100%;
        }
      }
    }
  }
}

.table-section {
  padding: $spacing-xl;
}
</style>
