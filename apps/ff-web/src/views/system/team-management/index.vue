<template>
  <div class="team-management">
    <!-- 筛选区 -->
    <div class="filter-area">
      <div class="filter-controls">
        <el-input
          v-model="searchForm.keyword"
          placeholder="筛选：请输入账号名称/邮箱"
          class="filter-input"
        />
        <el-button type="primary" @click="openCreateMemberDrawer">
          新增成员
        </el-button>
      </div>
    </div>

    <!-- 内容区 -->
    <div class="content-area">
      <!-- 表格区域 -->
      <div class="table-section">
        <el-table
          :data="filteredMemberList"
          class="member-table"
          style="width: 100%"
        >
          <el-table-column
            prop="accountName"
            label="账号名称"
            min-width="120"
          />
          <el-table-column prop="email" label="邮箱" min-width="200" />
          <el-table-column prop="phone" label="联系电话" min-width="150" />
          <el-table-column prop="role" label="角色" min-width="120" />
          <el-table-column prop="createTime" label="创建时间" min-width="180" />
          <el-table-column
            prop="lastLoginTime"
            label="最后登录时间"
            min-width="180"
          />
          <el-table-column label="操作" width="120">
            <template #default="{ row }">
              <div class="member-actions">
                <el-button
                  link
                  size="small"
                  type="primary"
                  @click="editMember(row)"
                >
                  编辑
                </el-button>
                <el-button
                  link
                  size="small"
                  type="danger"
                  @click="deleteMember(row)"
                >
                  删除
                </el-button>
              </div>
            </template>
          </el-table-column>
        </el-table>
      </div>
    </div>

    <!-- 新增成员抽屉 -->
    <CreateMemberDrawer
      v-model="createMemberDrawerVisible"
      @success="handleCreateMemberSuccess"
    />

    <!-- 删除确认对话框 -->
    <el-dialog
      v-model="deleteDialogVisible"
      title="删除"
      width="500px"
      :show-close="false"
      class="delete-dialog"
    >
      <div class="delete-content">
        <div class="warning-icon">
          <el-icon size="24"><WarningFilled /></el-icon>
        </div>
        <div class="delete-message">
          确定删除账户{{ selectedMember?.email }}吗？
        </div>
      </div>
      <template #footer>
        <div class="dialog-footer">
          <el-button @click="deleteDialogVisible = false">取消</el-button>
          <el-button type="primary" @click="confirmDelete">确定</el-button>
        </div>
      </template>
    </el-dialog>
  </div>
</template>

<script setup lang="ts">
import { ref, reactive, computed, onMounted } from 'vue';
import { ElMessage } from 'element-plus';
import { WarningFilled } from '@element-plus/icons-vue';
import CreateMemberDrawer from '@/views/system/team-management/components/createMemberDrawer.vue';
import { UserRole } from '@/types/team';
import type { Member, SearchForm, MemberFormData } from '@/types/team';

const createMemberDrawerVisible = ref(false);
const deleteDialogVisible = ref(false);
const selectedMember = ref<Member | null>(null);

const searchForm = reactive<SearchForm>({
  keyword: '',
});

const memberList = ref<Member[]>([
  {
    id: '1',
    accountName: '开发者1',
    email: '111@qq.com',
    phone: '13912341234',
    role: UserRole.ADMIN,
    createTime: '2025-04-28 12:12:12',
    lastLoginTime: '2025-04-28 12:12:12',
  },
  {
    id: '2',
    accountName: '授权用户1',
    email: '111@qq.com',
    phone: '13912341234',
    role: UserRole.ADMIN,
    createTime: '2025-04-28 12:12:12',
    lastLoginTime: '2025-04-28 12:12:12',
  },
  {
    id: '3',
    accountName: '授权用户2',
    email: '111@qq.com',
    phone: '13912341234',
    role: UserRole.APP_OWNER,
    createTime: '2025-04-28 12:12:12',
    lastLoginTime: '2025-04-28 12:12:12',
    authorizedApps: ['app1', 'app2'],
    ios: true,
    android: true,
  },
]);

// 过滤后的成员列表
const filteredMemberList = computed(() => {
  if (!searchForm.keyword) {
    return memberList.value;
  }
  return memberList.value.filter(
    (member) =>
      member.accountName.includes(searchForm.keyword) ||
      member.email.includes(searchForm.keyword)
  );
});

// 打开新增成员抽屉
const openCreateMemberDrawer = () => {
  createMemberDrawerVisible.value = true;
};

// 编辑成员
const editMember = (member: Member) => {
  ElMessage.info(`编辑成员: ${member.accountName}`);
  // TODO: 实现编辑功能
};

// 删除成员
const deleteMember = (member: Member) => {
  selectedMember.value = member;
  deleteDialogVisible.value = true;
};

// 确认删除
const confirmDelete = () => {
  if (selectedMember.value) {
    const index = memberList.value.findIndex(
      (member) => member.id === selectedMember.value!.id
    );
    if (index > -1) {
      memberList.value.splice(index, 1);
      ElMessage.success(`已删除成员: ${selectedMember.value.accountName}`);
    }
  }
  deleteDialogVisible.value = false;
  selectedMember.value = null;
};

// 处理创建成员成功
const handleCreateMemberSuccess = (memberData: MemberFormData) => {
  // 添加新成员到列表
  const newMember: Member = {
    id: Date.now().toString(),
    accountName: memberData.email.split('@')[0], // 使用邮箱前缀作为账户名
    email: memberData.email,
    phone: memberData.phone,
    role: memberData.role,
    createTime: new Date().toLocaleString('zh-CN'),
    lastLoginTime: '-',
    authorizedApps: memberData.authorizedApps,
    ios: memberData.ios,
    android: memberData.android,
  };
  memberList.value.unshift(newMember);
  ElMessage.success(`成员 "${memberData.email}" 添加成功`);
};

onMounted(() => {
  // 初始化数据
});
</script>

<style scoped lang="scss">
@use '@/styles/variables' as *;
@use '@/styles/mixins' as *;

// 页面特定变量
$team-border-color: #f0f0f0;

// 混入定义
@mixin area-padding($size: 16px 24px) {
  padding: $size;
}

@mixin border-bottom {
  border-bottom: 1px solid $team-border-color;
}

@mixin flex-between {
  display: flex;
  align-items: center;
  justify-content: space-between;
}

// 页面整体样式
.team-management {
  background: $bg-white;
  border-radius: $border-radius-xs;
  overflow: hidden;
  height: 100%;

  // 筛选区样式
  .filter-area {
    @include area-padding;
    @include border-bottom;

    .filter-controls {
      @include flex-between;
      gap: 12px;

      .filter-input {
        width: 300px;
      }
    }
  }

  // 内容区样式
  .content-area {
    background: $bg-white;
    padding: 24px;

    .table-section {
      min-height: 400px;
      padding: 0;
    }
  }
}

// 表格相关样式
.member-table {
  border-radius: $border-radius-xs;
}

.member-actions {
  display: flex;
  gap: 8px;

  .el-button {
    transition: color 0.3s ease;
  }
}

// 删除对话框样式
.delete-dialog {
  .delete-content {
    display: flex;
    align-items: center;
    gap: 12px;
    padding: 20px 0;

    .warning-icon {
      color: #faad14;
    }

    .delete-message {
      font-size: 16px;
      color: $text-dark;
    }
  }

  .dialog-footer {
    display: flex;
    justify-content: flex-end;
    gap: 12px;
  }
}

// 响应式设计
@include tablet {
  .team-management {
    .filter-area {
      @include area-padding(12px 20px);
    }

    .filter-controls {
      flex-wrap: wrap;
      gap: 8px;

      .filter-input {
        flex: 1;
        min-width: 200px;
      }
    }
  }
}

@include mobile {
  .team-management {
    .filter-area {
      @include area-padding(12px 16px);
    }

    .filter-controls {
      flex-direction: column;
      gap: 8px;
      align-items: stretch;

      .filter-input {
        width: 100%;
      }
    }

    // 移动端表格优化
    .member-table {
      font-size: 12px;
    }

    .member-actions {
      flex-wrap: wrap;
      gap: 4px;

      .el-button {
        font-size: 11px;
        padding: 2px 6px;
      }
    }
  }
}

@include small-mobile {
  .team-management {
    .filter-area {
      @include area-padding(8px 12px);
    }

    .member-table {
      font-size: 11px;
    }

    .member-actions {
      .el-button {
        font-size: 10px;
        padding: 1px 4px;
      }
    }
  }
}
</style>
