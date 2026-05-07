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
        <el-button type="primary" @click="loadMemberList">查询</el-button>
        <el-button @click="resetSearch">重置</el-button>
      </div>
        <el-button type="primary" :disabled="!canCreateMember" @click="openCreateDrawer">
          新增成员
        </el-button>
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
        <el-table-column prop="role_name" label="角色" min-width="140" align="center" />
        <el-table-column prop="create_time" label="创建时间" min-width="180" align="center" />
        <el-table-column
          prop="last_login_time"
          label="最后登录时间"
          min-width="180"
          align="center"
        />
        <el-table-column label="操作" min-width="120" align="center">
          <template #default="{ row }">
            <el-button link type="primary" @click="openEditDrawer(row)">编辑</el-button>
            <el-button link type="danger" @click="handleDelete(row)">删除</el-button>
          </template>
        </el-table-column>
      </el-table>
    </div>

    <el-drawer
      v-model="memberDrawerVisible"
      :title="drawerTitle"
      size="780px"
      :close-on-click-modal="true"
      :destroy-on-close="false"
    >
      <el-form ref="formRef" :model="memberForm" :rules="formRules" label-width="110px">
        <el-form-item label="邮箱" prop="email">
          <el-input
            v-model="memberForm.email"
            :disabled="isEditMode"
            placeholder="请输入需要授权人的邮箱"
            maxlength="50"
          />
        </el-form-item>

        <el-form-item
          v-if="!isEditMode && isInternalOperator && memberForm.role_id === 6"
          label="SSP公司全称"
          prop="company_name"
        >
          <el-input
            v-model="memberForm.company_name"
            placeholder="与 SSP 合作方签约主体一致"
            maxlength="100"
            show-word-limit
          />
        </el-form-item>

        <el-form-item label="联系电话" prop="phone">
          <el-input
            v-model="memberForm.phone"
            placeholder="请输入需要授权人的联系电话"
            maxlength="11"
            @input="onPhoneInput"
          />
        </el-form-item>

        <el-form-item label="角色" prop="role_id">
          <el-radio-group v-model="memberForm.role_id">
            <el-radio
              v-for="role in roleDisplayOptions"
              :key="role.role_id"
              :label="role.role_id"
            >
              {{ role.role_name }}
            </el-radio>
          </el-radio-group>
        </el-form-item>

        <el-form-item v-if="isAppOwnerRole" label="授权应用" prop="authorizations">
          <div class="auth-app-wrapper">
            <div v-for="(item, idx) in memberForm.authorizations" :key="item.key" class="auth-app-row">
              <el-select
                v-model="item.appId"
                placeholder="请选择应用"
                filterable
                style="width: 220px"
                @change="onAppChanged(item)"
              >
                <el-option
                  v-for="app in managedAppOptions"
                  :key="app.id"
                  :label="app.name"
                  :value="app.id"
                />
              </el-select>

              <el-checkbox-group v-model="item.osList">
                <el-checkbox
                  v-for="os in getRowOsOptions(item)"
                  :key="`${item.key}-${os}`"
                  :label="os"
                >
                  {{ os }}
                </el-checkbox>
              </el-checkbox-group>

              <div class="row-actions">
                <el-button circle @click="addAuthorization" :disabled="disableAddAuth">
                  +
                </el-button>
                <el-button
                  circle
                  @click="removeAuthorization(idx)"
                  :disabled="memberForm.authorizations.length <= 1"
                >
                  -
                </el-button>
              </div>
            </div>
          </div>
        </el-form-item>

        <el-form-item label="初始化密码">
          <div class="password-inline">
            <el-input v-model="memberForm.password" readonly />
            <el-button @click="copyInitPassword">复制</el-button>
            <el-button @click="resetInitPassword">重置</el-button>
          </div>
        </el-form-item>
      </el-form>

      <template #footer>
        <div class="drawer-footer">
          <el-button @click="memberDrawerVisible = false">取消</el-button>
          <el-button type="primary" :loading="submitLoading" @click="submitMember">
            确认
          </el-button>
        </div>
      </template>
    </el-drawer>
  </div>
</template>

<script setup lang="ts">
import { computed, onMounted, reactive, ref, watch } from 'vue';
import { useRoute } from 'vue-router';
import { ElMessage, ElMessageBox, type FormInstance, type FormRules } from 'element-plus';
import { getRoleList } from '@/api/role-permission';
import { checkEmailRegistration } from '@/api';
import { getAppList } from '@/api/app';
import { authManager } from '@/utils/auth';
import {
  createTeamMember,
  deleteTeamMember,
  getTeamMemberList,
  updateTeamMember,
} from '@/api/team-management';
import type { AppDetail } from '@/types/app';
import type { RoleItem } from '@/types/role-permission';
import type { TeamMemberItem, TeamSearchForm } from '@/types/team';

interface ManagedAppOption {
  id: string;
  name: string;
  osList: string[];
}

interface AuthorizationItem {
  key: number;
  appId: string;
  osList: string[];
}

const route = useRoute();

const listKindQuery = computed((): 'internal' | 'ssp' | undefined => {
  const segment = route.meta.teamListKind;
  if (segment === 'ssp') return 'ssp';
  if (segment === 'internal') return 'internal';
  return undefined;
});

const tableLoading = ref(false);
const submitLoading = ref(false);
const memberList = ref<TeamMemberItem[]>([]);
const roleOptions = ref<RoleItem[]>([]);
const managedAppOptions = ref<ManagedAppOption[]>([]);
const memberDrawerVisible = ref(false);
const isEditMode = ref(false);
const currentMemberId = ref<number>(0);
const formRef = ref<FormInstance>();
let authKeySeed = 1;

const searchForm = reactive<TeamSearchForm>({
  username: '',
  email: '',
});

const memberForm = reactive({
  email: '',
  company_name: '',
  phone: '',
  role_id: 0,
  password: '',
  authorizations: [] as AuthorizationItem[],
});

const drawerTitle = computed(() => (isEditMode.value ? '编辑成员' : '新增成员'));

const baseRoleDisplayOptions = computed(() => {
  const op = currentOperatorRoleId.value;
  if (op === 1 || op === 2) {
    return roleOptions.value.filter((r) => r.role_id >= 3 && r.role_id <= 6);
  }
  if (op === 3) {
    return roleOptions.value.filter((r) => r.role_id === 4 || r.role_id === 5);
  }
  return [];
});

const currentOperatorRoleId = computed(() => {
  const userInfo = authManager.getUserInfo();
  const roleId = userInfo?.role_id;
  return typeof roleId === 'number' ? roleId : Number(roleId) || 0;
});

const isInternalOperator = computed(() => {
  const rid = currentOperatorRoleId.value;
  return rid === 1 || rid === 2;
});

const roleDisplayOptions = computed(() => {
  let list = currentOperatorRoleId.value
    ? baseRoleDisplayOptions.value.filter((role) => role.role_id > currentOperatorRoleId.value)
    : [];
  const op = currentOperatorRoleId.value;
  const kind = route.meta.teamListKind;
  if ((op === 1 || op === 2) && kind === 'ssp') {
    list = list.filter((r) => r.role_id === 6);
  } else if ((op === 1 || op === 2) && kind === 'internal') {
    list = list.filter((r) => r.role_id !== 6);
  }
  return list;
});

const canCreateMember = computed(() => roleDisplayOptions.value.length > 0);

const isAppOwnerRole = computed(() => {
  if (memberForm.role_id === 5) return true;
  const role = roleOptions.value.find((r) => r.role_id === memberForm.role_id);
  return Boolean(role?.role_name.includes('应用负责人'));
});

const disableAddAuth = computed(
  () => memberForm.authorizations.length >= Math.max(1, managedAppOptions.value.length)
);

const validateEmailForCreate = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (isEditMode.value) {
    callback();
    return;
  }
  const email = (value || '').trim();
  if (!email) {
    callback(new Error('请输入需要授权人的邮箱'));
    return;
  }
  const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailPattern.test(email)) {
    callback(new Error('请确认邮箱格式是否正确'));
    return;
  }
  checkEmailRegistration(email)
    .then((res) => {
      if (res?.registered) {
        callback(new Error('该邮箱已被使用，请确认后重新输入'));
        return;
      }
      callback();
    })
    .catch(() => {
      callback();
    });
};

const validatePhone = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  const phone = (value || '').trim();
  if (!phone) {
    callback(new Error('请输入需要授权人的联系电话'));
    return;
  }
  if (!/^1[3-9]\d{9}$/.test(phone)) {
    callback(new Error('请确认手机号码是否正确'));
    return;
  }
  callback();
};

const validateAuthorizations = (
  _rule: unknown,
  _value: unknown,
  callback: (error?: Error) => void
) => {
  if (!isAppOwnerRole.value) {
    callback();
    return;
  }
  if (!memberForm.authorizations.length) {
    callback(new Error('请至少配置一个授权应用'));
    return;
  }
  const invalid = memberForm.authorizations.some((row) => !row.appId || !row.osList.length);
  if (invalid) {
    callback(new Error('请完成授权应用与OS配置'));
    return;
  }
  callback();
};

const validateCompanyNameForSsp = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (!isInternalOperator.value || memberForm.role_id !== 6) {
    callback();
    return;
  }
  const v = (value || '').trim();
  if (!v) {
    callback(new Error('请填写 SSP 合作方公司全称'));
    return;
  }
  callback();
};

const formRules: FormRules = {
  email: [{ validator: validateEmailForCreate, trigger: 'blur' }],
  phone: [{ validator: validatePhone, trigger: 'blur' }],
  role_id: [{ required: true, message: '请选择角色', trigger: 'change' }],
  company_name: [{ validator: validateCompanyNameForSsp, trigger: 'blur' }],
  authorizations: [{ validator: validateAuthorizations, trigger: 'change' }],
};

const randomInitPassword = (): string => {
  const chars = 'ABCDEFGHJKLMNPQRSTUVWXYZabcdefghijkmnpqrstuvwxyz23456789';
  let result = '';
  for (let i = 0; i < 8; i += 1) {
    result += chars[Math.floor(Math.random() * chars.length)];
  }
  return result;
};

const createAuthorizationItem = (): AuthorizationItem => ({
  key: authKeySeed++,
  appId: '',
  osList: [],
});

const resetMemberForm = () => {
  memberForm.email = '';
  memberForm.company_name = '';
  memberForm.phone = '';
  memberForm.role_id = roleDisplayOptions.value[0]?.role_id || 0;
  memberForm.password = randomInitPassword();
  memberForm.authorizations = [createAuthorizationItem()];
};

const onPhoneInput = (value: string) => {
  memberForm.phone = value.replace(/\D/g, '').slice(0, 11);
};

const getRowOsOptions = (item: AuthorizationItem): string[] => {
  const app = managedAppOptions.value.find((a) => a.id === item.appId);
  return app?.osList || ['iOS', 'Android'];
};

const onAppChanged = (item: AuthorizationItem) => {
  const osOptions = getRowOsOptions(item);
  item.osList = item.osList.filter((os) => osOptions.includes(os));
};

const addAuthorization = () => {
  if (disableAddAuth.value) return;
  memberForm.authorizations.push(createAuthorizationItem());
};

const removeAuthorization = (idx: number) => {
  if (memberForm.authorizations.length <= 1) return;
  memberForm.authorizations.splice(idx, 1);
};

const copyInitPassword = async () => {
  try {
    await navigator.clipboard.writeText(memberForm.password);
    ElMessage.success('初始化密码已复制');
  } catch {
    ElMessage.error('复制失败，请手动复制');
  }
};

const resetInitPassword = () => {
  memberForm.password = randomInitPassword();
};

const parseManagedApps = (rows: AppDetail[]): ManagedAppOption[] => {
  const appMap = new Map<string, ManagedAppOption>();
  for (const row of rows) {
    const rawId = row.id;
    const appId = rawId == null ? '' : String(rawId);
    if (!appId) continue;
    const appName = String(row.app_name || `应用${appId}`);
    const osVal = Number(row.os);
    const osName = osVal === 1 ? 'iOS' : osVal === 2 ? 'Android' : '';
    if (!appMap.has(appId)) {
      appMap.set(appId, { id: appId, name: appName, osList: [] });
    }
    const app = appMap.get(appId)!;
    if (osName && !app.osList.includes(osName)) {
      app.osList.push(osName);
    }
  }
  return [...appMap.values()];
};

const loadManagedApps = async () => {
  try {
    const resp = await getAppList({
      region: ['中国', '海外'],
      os: [1, 2],
      app_search: [],
      app_type: [],
      page_size: 500,
      page_num: 1,
      no_page: true,
    });
    managedAppOptions.value = parseManagedApps(resp?.app_list || []);
  } catch {
    managedAppOptions.value = [];
  }
};

const loadMemberList = async () => {
  tableLoading.value = true;
  try {
    const resp = await getTeamMemberList({
      username: searchForm.username.trim(),
      email: searchForm.email.trim(),
      list_kind: listKindQuery.value,
    });
    memberList.value = resp?.list || [];
  } finally {
    tableLoading.value = false;
  }
};

const loadRoleOptions = async () => {
  const resp = await getRoleList('');
  roleOptions.value = resp?.list || [];
};

const resetSearch = () => {
  searchForm.username = '';
  searchForm.email = '';
  loadMemberList();
};

const openCreateDrawer = () => {
  if (!canCreateMember.value) {
    ElMessage.warning('当前分段下暂无可分配角色');
    return;
  }
  isEditMode.value = false;
  currentMemberId.value = 0;
  resetMemberForm();
  memberDrawerVisible.value = true;
};

const openEditDrawer = (member: TeamMemberItem) => {
  isEditMode.value = true;
  currentMemberId.value = member.id;
  memberForm.email = member.email;
  memberForm.company_name = '';
  memberForm.phone = member.phone;
  memberForm.role_id = member.role_id;
  memberForm.password = member.initial_password_plain || '';
  memberForm.authorizations = [createAuthorizationItem()];
  memberDrawerVisible.value = true;
};

const buildSubmitPayload = () => {
  const authRows = memberForm.authorizations.filter((row) => row.appId && row.osList.length);
  const authorizedApps = [...new Set(authRows.map((row) => Number(row.appId)).filter((n) => Number.isFinite(n)))];
  const deviceTypes = [...new Set(authRows.flatMap((row) => row.osList.map((s) => s.toLowerCase())))];
  return {
    phone: memberForm.phone.trim(),
    role_id: memberForm.role_id,
    password: memberForm.password,
    authorized_apps: authorizedApps,
    device_types: deviceTypes,
  };
};

const submitMember = async () => {
  if (!formRef.value) return;
  await formRef.value.validate();

  submitLoading.value = true;
  try {
    if (isEditMode.value) {
      await updateTeamMember(currentMemberId.value, buildSubmitPayload());
      ElMessage.success('成员更新成功');
    } else {
      await createTeamMember({
        email: memberForm.email.trim(),
        company_name:
          isInternalOperator.value && memberForm.role_id === 6
            ? memberForm.company_name.trim()
            : undefined,
        ...buildSubmitPayload(),
      });
      ElMessage.success('成员创建成功');
    }
    memberDrawerVisible.value = false;
    await loadMemberList();
  } finally {
    submitLoading.value = false;
  }
};

const handleDelete = async (member: TeamMemberItem) => {
  await ElMessageBox.confirm(`确定删除账户 "${member.email}" 吗？`, '删除确认', {
    type: 'warning',
    confirmButtonText: '确定',
    cancelButtonText: '取消',
  });
  await deleteTeamMember(member.id);
  ElMessage.success('成员删除成功');
  await loadMemberList();
};

onMounted(async () => {
  await Promise.all([loadRoleOptions(), loadManagedApps()]);
  resetMemberForm();
  await loadMemberList();
});

watch(
  () => route.path,
  async () => {
    resetMemberForm();
    await loadMemberList();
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

.auth-app-wrapper {
  width: 100%;
  display: flex;
  flex-direction: column;
  gap: 8px;
}

.auth-app-row {
  display: flex;
  align-items: center;
  gap: 8px;
}

.row-actions {
  display: flex;
  gap: 6px;
}

.password-inline {
  width: 100%;
  display: flex;
  gap: 8px;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>