<template>
  <div class="adx-page">
    <div class="filter-area">
      <div class="filter-controls">
        <el-form-item label="角色名称:" class="filter-form-item">
          <el-input
            v-model="keyword"
            placeholder="请输入关键词"
            class="filter-input"
            clearable
          />
        </el-form-item>

        <el-button type="primary" @click="loadRoleList">搜索</el-button>
        <el-button @click="resetKeyword">重置</el-button>
      </div>
      <el-button type="primary" @click="openAddRole">新增角色</el-button>
    </div>

    <div class="table-section">
      <el-table v-loading="tableLoading" :data="roleList" style="width: 100%" border>
        <el-table-column prop="role_id" label="ID" width="100" align="center" />
        <el-table-column prop="role_name" label="角色名称" min-width="180" align="center" />
        <el-table-column prop="create_time" label="创建时间" min-width="180" align="center" />
        <el-table-column prop="update_time" label="更新时间" min-width="180" align="center" />
        <el-table-column label="操作" min-width="180" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="openAssignPermission(row)">
              分配权限
            </el-button>
            <el-button link type="primary" @click="openEditRole(row)">编辑</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <AssignPermissionDrawer
      v-model="assignDrawerVisible"
      :role-name="currentRole.role_name"
      :tree-data="permissionTree"
      :checked-codes="checkedPermissionCodes"
      :loading="submitPermissionLoading"
      @submit="submitRolePermissions"
    />

    <EditRoleDialog
      v-model="editDialogVisible"
      :role-name="currentRole.role_name"
      :loading="submitRoleLoading"
      @submit="submitRoleName"
    />
  </div>
</template>

<script setup lang="ts">
import { onMounted, ref } from 'vue';
import type { RouteRecordRaw } from 'vue-router';
import { ElMessage, ElMessageBox } from 'element-plus';
import router from '@/router';
import AssignPermissionDrawer from './components/AssignPermissionDrawer.vue';
import EditRoleDialog from './components/EditRoleDialog.vue';
import {
  createRole,
  getRoleList,
  getRolePermissions,
  updateRoleName,
  updateRolePermissions,
} from '@/api/role-permission';
import type { PermissionTreeNode, RoleItem } from '@/types/role-permission';

type PermissionAction = 'query' | 'create' | 'edit' | 'delete';
type RouteMetaWithPerm = {
  title?: string;
  showInNav?: boolean;
  permissionActions?: PermissionAction[];
};

const keyword = ref('');
const roleList = ref<RoleItem[]>([]);
const tableLoading = ref(false);
const assignDrawerVisible = ref(false);
const editDialogVisible = ref(false);
const submitPermissionLoading = ref(false);
const submitRoleLoading = ref(false);
const checkedPermissionCodes = ref<string[]>([]);
const permissionTree = ref<PermissionTreeNode[]>([]);
const currentRole = ref<RoleItem>({
  role_id: 0,
  role_name: '',
  create_time: '',
  update_time: '',
});

const ACTION_ITEMS = [
  { key: 'query', label: '查询' },
  { key: 'create', label: '新增' },
  { key: 'edit', label: '编辑' },
  { key: 'delete', label: '删除' },
] as const;
const ACTION_LABEL_MAP = ACTION_ITEMS.reduce<Record<string, string>>((acc, item) => {
  acc[item.key] = item.label;
  return acc;
}, {});

const normalizePathToCode = (path: string): string => {
  return path.replace(/^\/+/, '').replace(/\/+/g, '.');
};

const buildTreeFromRoutes = (
  routes: RouteRecordRaw[],
  parentPath = ''
): PermissionTreeNode[] => {
  const result: PermissionTreeNode[] = [];
  routes.forEach((route) => {
    const meta = route.meta as RouteMetaWithPerm | undefined;
    if (!meta?.showInNav || !meta.title) return;

    const currentPath = route.path.startsWith('/')
      ? route.path
      : `${parentPath}/${route.path}`.replace(/\/+/g, '/');
    const routeCode = normalizePathToCode(currentPath);
    const childrenRoutes = Array.isArray(route.children) ? route.children : [];
    const children = buildTreeFromRoutes(childrenRoutes, currentPath);
    const actions = Array.isArray(meta.permissionActions)
      ? meta.permissionActions
      : [];
    const actionChildren: PermissionTreeNode[] = actions.map((action) => ({
      id: `${routeCode}:${action}`,
      code: `${routeCode}:${action}`,
      label: ACTION_LABEL_MAP[action] || action,
    }));

    result.push({
      id: routeCode,
      code: routeCode,
      label: meta.title,
      children: [...children, ...actionChildren],
    });
  });
  return result;
};

const initPermissionTree = () => {
  const allRoutes = router.options.routes as RouteRecordRaw[];
  const root = allRoutes.find((item) => item.path === '/');
  const rootChildren = Array.isArray(root?.children) ? root.children : [];
  permissionTree.value = buildTreeFromRoutes(rootChildren, '');
};

const loadRoleList = async () => {
  tableLoading.value = true;
  try {
    const resp = await getRoleList(keyword.value.trim());
    roleList.value = resp?.list || [];
  } finally {
    tableLoading.value = false;
  }
};

const resetKeyword = () => {
  keyword.value = '';
  loadRoleList();
};

const openAddRole = async () => {
  try {
    const { value } = await ElMessageBox.prompt('请输入角色名称', '新增角色', {
      inputValue: '',
      inputPlaceholder: '请输入角色名称',
      inputPattern: /\S+/,
      inputErrorMessage: '角色名称不能为空',
      confirmButtonText: '确认',
      cancelButtonText: '取消',
    });

    await createRole({ role_name: value.trim() });
    ElMessage.success('角色创建成功');
    await loadRoleList();
  } catch (error: any) {
    if (error === 'cancel') {
      return;
    }
    ElMessage.error(error?.message || '角色创建失败');
  }
};

const openAssignPermission = async (row: RoleItem) => {
  currentRole.value = row;
  const resp = await getRolePermissions(row.role_id);
  checkedPermissionCodes.value = resp?.permission_codes || [];
  assignDrawerVisible.value = true;
};

const submitRolePermissions = async (codes: string[]) => {
  submitPermissionLoading.value = true;
  try {
    await updateRolePermissions(currentRole.value.role_id, {
      permission_codes: codes,
    });
    assignDrawerVisible.value = false;
    ElMessage.success('权限分配已保存');
  } finally {
    submitPermissionLoading.value = false;
  }
};

const openEditRole = (row: RoleItem) => {
  currentRole.value = row;
  editDialogVisible.value = true;
};

const submitRoleName = async (roleName: string) => {
  submitRoleLoading.value = true;
  try {
    await updateRoleName(currentRole.value.role_id, { role_name: roleName });
    editDialogVisible.value = false;
    ElMessage.success('角色已更新');
    await loadRoleList();
  } finally {
    submitRoleLoading.value = false;
  }
};

onMounted(() => {
  initPermissionTree();
  loadRoleList();
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

.adx-page {
  border-radius: 4px;
  background: $bg-white;
  border-radius: $border-radius-xs;
}

.filter-area {
  padding: $spacing-xl;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  flex-flow: row nowrap;
  justify-content: space-between;
  align-items: center;
  .filter-controls {
    display: flex;
    flex-wrap: wrap;
    gap: $spacing-medium;
    margin-bottom: $spacing-medium;
    .filter-form-item {
      width: 280px;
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

.create-button {
  padding: $spacing-xl;
  border-bottom: 1px solid #ebeef5;
  text-align: end;
}

.table-wrap {
  background: #fff;
}

.table-section {
  padding: $spacing-xl;
  .ssp-table {
    .status-buttons {
      display: flex;
      gap: $spacing-xs;
      flex-wrap: wrap;
      .el-button {
        margin: 0;
      }
    }
  }
}

.pagination-section {
  display: flex;
  justify-content: center;
  padding: 0 $spacing-xl $spacing-xl $spacing-xl;
}
</style>
