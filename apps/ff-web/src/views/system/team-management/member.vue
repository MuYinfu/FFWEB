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
        <el-table-column label="操作" min-width="120" align="center" fixed="right">
          <template #default="{ row }">
            <el-button
              link
              type="primary"
              :disabled="isSuperAdminMember(row)"
              @click="openEditDrawer(row)"
            >
              编辑
            </el-button>
            <el-button
              link
              type="danger"
              :disabled="isSuperAdminMember(row)"
              @click="handleDelete(row)"
            >
              删除
            </el-button>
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

        <el-form-item
          v-if="!isEditMode && isInternalOperator && isExternalCompanyTab"
          label="外部公司全称"
          prop="company_name"
        >
          <el-input
            v-model="memberForm.company_name"
            placeholder="与营业执照或签约主体一致"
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

        <el-form-item v-if="showRoleField" label="角色" prop="role_id">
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

              <el-checkbox-group v-model="item.osList" class="auth-os-checkboxes">
                <el-checkbox
                  v-for="os in ALL_OS_LABELS"
                  :key="`${item.key}-${os}`"
                  :label="os"
                  :disabled="isOsCheckboxDisabled(item, os)"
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
import { listPortalApps } from '@/api/app';
import { authManager } from '@/utils/auth';
import {
  createTeamMember,
  deleteTeamMember,
  getTeamMemberList,
  updateTeamMember,
} from '@/api/team-management';
import type { PortalAppRecord } from '@/types/app';
import type { RoleItem } from '@/types/role-permission';
import type {
  AuthorizedAppGrant,
  TeamMemberItem,
  TeamSearchForm,
  UpdateTeamMemberRequest,
} from '@/types/team';
import {
  isValidMainlandMobile,
  MAINLAND_MOBILE_INVALID_MESSAGE,
} from '@/utils/phone-cn';
import { copyTextExecCommand } from '@/utils/copyTextExecCommand';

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

const listKindQuery = computed((): 'internal' | 'ssp' | 'external_company' | undefined => {
  const segment = route.meta.teamListKind;
  if (segment === 'ssp') return 'ssp';
  if (segment === 'internal') return 'internal';
  if (segment === 'external_company') return 'external_company';
  return undefined;
});

const isExternalCompanyTab = computed(
  () => route.meta.teamListKind === 'external_company'
);

const tableLoading = ref(false);
const submitLoading = ref(false);
const memberList = ref<TeamMemberItem[]>([]);
const roleOptions = ref<RoleItem[]>([]);
const managedAppOptions = ref<ManagedAppOption[]>([]);
const memberDrawerVisible = ref(false);
const isEditMode = ref(false);
const currentMemberId = ref<number>(0);
const editOriginalRoleId = ref(0);
const formRef = ref<FormInstance>();

const EXTERNAL_COMPANY_ADMIN_ROLE_ID = 3;
const INTERNAL_SUPER_ADMIN_ROLE_ID = 1;
let authKeySeed = 1;

function isSuperAdminMember(row: TeamMemberItem): boolean {
  return Number(row.role_id) === INTERNAL_SUPER_ADMIN_ROLE_ID || Number(row.role_id) === EXTERNAL_COMPANY_ADMIN_ROLE_ID;
}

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
  const kind = route.meta.teamListKind;
  if ((op === 1 || op === 2) && kind === 'external_company') {
    return roleOptions.value.filter((r) => [3, 4, 5].includes(r.role_id));
  }
  if (op === 1) {
    return roleOptions.value.filter((r) => r.role_id === 2);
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

/** 编辑 role_id=3 的成员时不展示角色项且不提交 role_id */
const showRoleField = computed(
  () =>
    !isEditMode.value || editOriginalRoleId.value !== EXTERNAL_COMPANY_ADMIN_ROLE_ID
);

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
  if (!isValidMainlandMobile(phone)) {
    callback(new Error(MAINLAND_MOBILE_INVALID_MESSAGE));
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

const validateRoleId = (
  _rule: unknown,
  value: number,
  callback: (error?: Error) => void
) => {
  if (!showRoleField.value) {
    callback();
    return;
  }
  if (!value || value <= 0) {
    callback(new Error('请选择角色'));
    return;
  }
  callback();
};

const validateCompanyName = (
  _rule: unknown,
  value: string,
  callback: (error?: Error) => void
) => {
  if (!isInternalOperator.value) {
    callback();
    return;
  }
  if (memberForm.role_id === 6) {
    const v = (value || '').trim();
    if (!v) {
      callback(new Error('请填写 SSP 合作方公司全称'));
      return;
    }
    callback();
    return;
  }
  if (isExternalCompanyTab.value && !isEditMode.value) {
    const v = (value || '').trim();
    if (!v) {
      callback(new Error('请填写外部公司全称'));
      return;
    }
    callback();
    return;
  }
  callback();
};

const formRules: FormRules = {
  email: [{ validator: validateEmailForCreate, trigger: 'blur' }],
  phone: [{ validator: validatePhone, trigger: 'blur' }],
  role_id: [{ validator: validateRoleId, trigger: 'change' }],
  company_name: [{ validator: validateCompanyName, trigger: 'blur' }],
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
  editOriginalRoleId.value = 0;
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

/** 固定展示全部 OS，与应用不匹配的项置灰禁用 */
const ALL_OS_LABELS = ['iOS', 'Android'] as const;

function getAllowedOsLabels(item: AuthorizationItem): string[] {
  const app = managedAppOptions.value.find((a) => a.id === item.appId);
  return app?.osList?.length ? [...app.osList] : [];
}

function isOsCheckboxDisabled(item: AuthorizationItem, os: string): boolean {
  if (!item.appId?.trim()) return true;
  const allowed = getAllowedOsLabels(item);
  if (!allowed.length) return true;
  return !allowed.includes(os);
}

const onAppChanged = (item: AuthorizationItem) => {
  const allowed = getAllowedOsLabels(item);
  if (!item.appId?.trim() || !allowed.length) {
    item.osList = [];
    return;
  }
  item.osList = [...allowed];
};

const addAuthorization = () => {
  if (disableAddAuth.value) return;
  memberForm.authorizations.push(createAuthorizationItem());
};

const removeAuthorization = (idx: number) => {
  if (memberForm.authorizations.length <= 1) return;
  memberForm.authorizations.splice(idx, 1);
};

const copyInitPassword = () => {
  if (copyTextExecCommand(memberForm.password ?? '')) {
    ElMessage.success('密码已复制到剪贴板');
  } else {
    ElMessage.error('复制失败，请手动复制');
  }
};

const resetInitPassword = () => {
  memberForm.password = randomInitPassword();
};

/** portal_app 一行对应一个应用+OS，下拉按 app_id 选 */
const parsePortalManagedApps = (rows: PortalAppRecord[]): ManagedAppOption[] =>
  rows.map((row) => ({
    id: String(row.app_id),
    name: row.app_name?.trim() || `应用${row.app_id}`,
    osList:
      row.os === 1 ? ['iOS'] : row.os === 2 ? ['Android'] : ['iOS', 'Android'],
  }));

const loadManagedApps = async () => {
  try {
    const resp = await listPortalApps({ page: 1, page_size: 500 });
    managedAppOptions.value = parsePortalManagedApps(resp?.list || []);
  } catch {
    managedAppOptions.value = [];
  }
};

const loadMemberList = async () => {
  tableLoading.value = true;
  try {
    const resp = await getTeamMemberList({
      username: searchForm.username?.trim() || undefined,
      email: searchForm.email?.trim() || undefined,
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
  editOriginalRoleId.value = member.role_id;
  memberForm.email = member.email;
  memberForm.company_name = '';
  memberForm.phone = member.phone;
  memberForm.role_id = member.role_id;
  memberForm.password = member.initial_password_plain || '';

  const raw = member.authorized_apps;
  const rows: AuthorizationItem[] = [];
  if (Array.isArray(raw) && raw.length > 0) {
    const byApp = new Map<number, string[]>();
    for (const entry of raw as AuthorizedAppGrant[]) {
      const aid = Number(entry.app_id);
      if (!Number.isFinite(aid)) continue;
      const dt = String(entry.device_type || '').toLowerCase();
      const label = dt === 'android' ? 'Android' : 'iOS';
      if (!byApp.has(aid)) byApp.set(aid, []);
      const list = byApp.get(aid)!;
      if (!list.includes(label)) list.push(label);
    }
    for (const [appId, osList] of byApp.entries()) {
      rows.push({
        key: authKeySeed++,
        appId: String(appId),
        osList,
      });
    }
  }
  memberForm.authorizations = rows.length > 0 ? rows : [createAuthorizationItem()];
  memberDrawerVisible.value = true;
};

const authorizedAppsForSubmit = (): AuthorizedAppGrant[] => {
  if (!isAppOwnerRole.value) return [];
  const authRows = memberForm.authorizations.filter((row) => row.appId && row.osList.length);
  return authRows.flatMap((row) =>
    row.osList.map((os) => ({
      app_id: Number(row.appId),
      device_type: os.toLowerCase() === 'android' ? 'android' : 'ios',
    }))
  );
};

const buildUpdatePayload = (): UpdateTeamMemberRequest => {
  const payload: UpdateTeamMemberRequest = {
    phone: memberForm.phone.trim(),
    password: memberForm.password,
    authorized_apps: authorizedAppsForSubmit(),
  };
  if (editOriginalRoleId.value !== EXTERNAL_COMPANY_ADMIN_ROLE_ID) {
    payload.role_id = memberForm.role_id;
  }
  return payload;
};

const submitMember = async () => {
  if (!formRef.value) return;
  await formRef.value.validate();

  submitLoading.value = true;
  try {
    if (isEditMode.value) {
      await updateTeamMember(currentMemberId.value, buildUpdatePayload());
      ElMessage.success('成员更新成功');
    } else {
      await createTeamMember({
        email: memberForm.email.trim(),
        company_name:
          isInternalOperator.value && memberForm.role_id === 6
            ? memberForm.company_name.trim()
            : isInternalOperator.value &&
                isExternalCompanyTab.value &&
                [3, 4, 5].includes(memberForm.role_id)
              ? memberForm.company_name.trim()
              : undefined,
        phone: memberForm.phone.trim(),
        role_id: memberForm.role_id,
        password: memberForm.password,
        authorized_apps: authorizedAppsForSubmit(),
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
  ElMessage.success('删除成功');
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

.auth-os-checkboxes {
  :deep(.el-checkbox.is-disabled) {
    cursor: not-allowed;
    .el-checkbox__label {
      color: var(--el-text-color-placeholder);
    }
  }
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