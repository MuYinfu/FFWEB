<template>
  <div class="team-management-page">
    <div class="page-header">
      <h2>团队管理</h2>
      <button 
        class="primary-button" 
        @click="showAddMemberDialog"
        v-if="hasPermission(currentUserRoles, roles, inheritances, 'member:add')"
      >添加成员</button>
    </div>

    <div class="management-container">
      <!-- 成员列表 -->
      <div class="section-card" v-if="hasPermission(currentUserRoles, roles, inheritances, 'section:team:members')">
        <div class="section-header">
          <h3>成员列表</h3>
          <div class="search-box">
            <input 
              type="text" 
              v-model="searchQuery" 
              placeholder="搜索成员..."
              @input="handleSearch"
            >
          </div>
        </div>
        
        <div class="member-list">
          <table>
            <thead>
              <tr>
                <th>成员</th>
                <th>角色</th>
                <th>邮箱</th>
                <th>状态</th>
                <th>加入时间</th>
                <th>操作</th>
              </tr>
            </thead>
            <tbody>
              <tr v-for="member in filteredMembers" :key="member.id">
                <td>
                  <div class="member-info">
                    <img :src="member.avatar" :alt="member.name" class="avatar">
                    <span>{{ member.name }}</span>
                  </div>
                </td>
                <td>
                  <span class="role-tag" :class="member.role">{{ member.roleText }}</span>
                </td>
                <td>{{ member.email }}</td>
                <td>
                  <span class="status-tag" :class="member.status">
                    {{ member.status === 'active' ? '正常' : '已禁用' }}
                  </span>
                </td>
                <td>{{ member.joinTime }}</td>
                <td>
                  <div class="action-buttons">
                    <button 
                        class="text-button" 
                        @click="editMember(member)"
                        v-if="hasPermission(currentUserRoles, roles, inheritances, 'member:edit')"
                      >编辑</button>
                    <button 
                      class="text-button" 
                      :class="{ 'danger': member.status === 'active' }"
                      @click="toggleMemberStatus(member)"
                      v-if="hasPermission(currentUserRoles, roles, inheritances, 'member:toggleStatus')"
                    >
                      {{ member.status === 'active' ? '禁用' : '启用' }}
                    </button>
                    <button 
                        class="text-button danger" 
                        @click="removeMember(member)"
                        v-if="hasPermission(currentUserRoles, roles, inheritances, 'member:remove')"
                      >移除</button>
                  </div>
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </div>

      <!-- 角色管理 -->
      <div class="section-card" v-if="hasPermission(currentUserRoles, roles, inheritances, 'section:team:roles')">
        <div class="section-header">
          <h3>角色管理</h3>
          <button 
            class="secondary-button" 
            @click="showAddRoleDialog"
            v-if="hasPermission(currentUserRoles, roles, inheritances, 'role:add')"
          >添加角色</button>
        </div>
        
        <div class="role-list">
          <div v-for="role in roles" :key="role.id" class="role-item">
            <div class="role-info">
              <h4>{{ role.name }}</h4>
              <p>{{ role.description }}</p>
            </div>
            <div class="role-actions">
              <button 
                  class="text-button" 
                  @click="editRole(role)"
                  v-if="hasPermission(currentUserRoles, roles, inheritances, 'role:edit')"
                >编辑</button>
              <button 
                  class="text-button" 
                  @click="managePermissions(role)"
                  v-if="hasPermission(currentUserRoles, roles, inheritances, 'role:managePermissions')"
                >权限设置</button>
              <button 
                  class="text-button danger" 
                  @click="deleteRole(role)"
                  v-if="hasPermission(currentUserRoles, roles, inheritances, 'role:delete')"
                >删除</button>
            </div>
          </div>
        </div>
      </div>

      <!-- 角色继承关系图 -->
      <div class="section-card" v-if="hasPermission(currentUserRoles, roles, inheritances, 'section:team:inheritance')">
        <RoleInheritanceGraph
          :roles="roles"
          :inheritances="inheritances"
          @update:inheritances="handleUpdateInheritances"
          @select-role="handleSelectRole"
        />
      </div>
    </div>

    <!-- 添加/编辑成员对话框 -->
    <div v-if="showMemberDialog" class="dialog-overlay">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ editingMember ? '编辑成员' : '添加成员' }}</h3>
          <button class="close-button" @click="closeMemberDialog">&times;</button>
        </div>
        <div class="dialog-body">
          <div class="form-group">
            <label>姓名</label>
            <input type="text" v-model="memberForm.name" placeholder="请输入姓名">
          </div>
          <div class="form-group">
            <label>邮箱</label>
            <input type="email" v-model="memberForm.email" placeholder="请输入邮箱">
          </div>
          <div class="form-group">
            <label>角色</label>
            <select v-model="memberForm.role">
              <option v-for="role in roles" :key="role.id" :value="role.id">
                {{ role.name }}
              </option>
            </select>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="secondary-button" @click="closeMemberDialog">取消</button>
          <button class="primary-button" @click="saveMember">保存</button>
        </div>
      </div>
    </div>

    <!-- 添加/编辑角色对话框 -->
    <div v-if="showRoleDialog" class="dialog-overlay">
      <div class="dialog">
        <div class="dialog-header">
          <h3>{{ editingRole ? '编辑角色' : '添加角色' }}</h3>
          <button class="close-button" @click="closeRoleDialog">&times;</button>
        </div>
        <div class="dialog-body">
          <div class="form-group">
            <label>角色名称</label>
            <input type="text" v-model="roleForm.name" placeholder="请输入角色名称">
          </div>
          <div class="form-group">
            <label>描述</label>
            <textarea v-model="roleForm.description" placeholder="请输入角色描述"></textarea>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="secondary-button" @click="closeRoleDialog">取消</button>
          <button class="primary-button" @click="saveRole">保存</button>
        </div>
      </div>
    </div>

    <!-- 权限管理对话框 -->
    <PermissionDialog
      v-model:visible="showPermissionDialog"
      :role="selectedRole"
      @save="handleSavePermissions"
    />
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue'
import PermissionDialog from '../components/PermissionDialog.vue'
import RoleInheritanceGraph from '../components/RoleInheritanceGraph.vue'
import { hasPermission } from '../utils/permissionUtils'

interface Member {
  id: number
  name: string
  avatar: string
  role: string
  roleText: string
  email: string
  status: 'active' | 'inactive'
  joinTime: string
}

interface Role {
  id: number
  name: string
  description: string
  permissions?: string[]
}

interface Inheritance {
  childId: number
  parentId: number
}

// 成员数据
const members = ref<Member[]>([
  {
    id: 1,
    name: '张三',
    avatar: 'https://placeholder.com/40',
    role: 'admin',
    roleText: '管理员',
    email: 'zhangsan@example.com',
    status: 'active',
    joinTime: '2024-01-01'
  },
  {
    id: 2,
    name: '李四',
    avatar: 'https://placeholder.com/40',
    role: 'developer',
    roleText: '开发者',
    email: 'lisi@example.com',
    status: 'active',
    joinTime: '2024-02-01'
  }
])

// 角色数据
const roles = ref<Role[]>([
  {
    id: 1,
    name: '管理员',
    description: '拥有所有权限',
    permissions: [
      'app:view', 'app:create', 'app:edit', 'app:delete', 
      'data:view', 'data:export', 'data:analyze', 
      'team:view', 'team:invite', 'team:edit', 'team:remove',
      'member:add', 'member:edit', 'member:toggleStatus', 'member:remove',
      'role:add', 'role:edit', 'role:managePermissions', 'role:delete',
      'section:team:members', 'section:team:roles', 'section:team:inheritance'
    ]
  },
  {
    id: 2,
    name: '开发者',
    description: '可以查看和编辑应用数据以及查看成员列表和继承图',
    permissions: [
      'app:view', 'data:view', 'data:analyze',
      'team:view',
      'section:team:members', 'section:team:inheritance'
    ]
  },
  {
    id: 3,
    name: '运营',
    description: '负责数据分析和运营，可以查看成员列表',
    permissions: [
      'data:view', 'data:analyze',
      'team:view',
      'section:team:members'
    ]
  }
])

// 继承关系数据
const inheritances = ref<Inheritance[]>([
  {
    childId: 2, // 开发者
    parentId: 1  // 管理员
  },
  {
    childId: 3, // 运营
    parentId: 1  // 管理员
  }
])

// 权限对话框状态
const showPermissionDialog = ref(false)
const selectedRole = ref<Role | null>(null)

// 搜索功能
const searchQuery = ref('')
const filteredMembers = computed(() => {
  return members.value.filter(member => 
    member.name.toLowerCase().includes(searchQuery.value.toLowerCase()) ||
    member.email.toLowerCase().includes(searchQuery.value.toLowerCase())
  )
})

// 对话框状态
const showMemberDialog = ref(false)
const showRoleDialog = ref(false)
const editingMember = ref<Member | null>(null)
const editingRole = ref<Role | null>(null)

// 表单数据
const memberForm = ref({
  name: '',
  email: '',
  role: ''
})

const roleForm = ref({
  name: '',
  description: ''
})

// 模拟当前用户角色 (您可以修改这里的ID来测试不同角色的权限)
const currentUserRoles = ref([1]) // 示例：当前用户是管理员

// 成员相关方法
const showAddMemberDialog = () => {
  if (!hasPermission(currentUserRoles.value, roles.value, inheritances.value, 'member:add')) return
  editingMember.value = null
  memberForm.value = {
    name: '',
    email: '',
    role: ''
  }
  showMemberDialog.value = true
}

const editMember = (member: Member) => {
    if (!hasPermission(currentUserRoles.value, roles.value, inheritances.value, 'member:edit')) return
  editingMember.value = member
  memberForm.value = {
    name: member.name,
    email: member.email,
    role: member.role
  }
  showMemberDialog.value = true
}

const closeMemberDialog = () => {
  showMemberDialog.value = false
  editingMember.value = null
}

const saveMember = () => {
  // TODO: 实现保存成员信息的逻辑
  console.log('保存成员信息:', memberForm.value)
  closeMemberDialog()
}

const toggleMemberStatus = (member: Member) => {
  if (!hasPermission(currentUserRoles.value, roles.value, inheritances.value, 'member:toggleStatus')) return
  // TODO: 实现切换成员状态的逻辑
  console.log('切换成员状态:', member)
}

const removeMember = (member: Member) => {
  if (!hasPermission(currentUserRoles.value, roles.value, inheritances.value, 'member:remove')) return
  // TODO: 实现移除成员的逻辑
  console.log('移除成员:', member)
}

// 角色相关方法
const showAddRoleDialog = () => {
  if (!hasPermission(currentUserRoles.value, roles.value, inheritances.value, 'role:add')) return
  editingRole.value = null
  roleForm.value = {
    name: '',
    description: ''
  }
  showRoleDialog.value = true
}

const editRole = (role: Role) => {
  if (!hasPermission(currentUserRoles.value, roles.value, inheritances.value, 'role:edit')) return
  editingRole.value = role
  roleForm.value = {
    name: role.name,
    description: role.description
  }
  showRoleDialog.value = true
}

const closeRoleDialog = () => {
  showRoleDialog.value = false
  editingRole.value = null
}

const saveRole = () => {
  // TODO: 实现保存角色信息的逻辑
  console.log('保存角色信息:', roleForm.value)
  closeRoleDialog()
}

const managePermissions = (role: Role) => {
  if (!hasPermission(currentUserRoles.value, roles.value, inheritances.value, 'role:managePermissions')) return
  selectedRole.value = role
  showPermissionDialog.value = true
}

const handleSavePermissions = (permissions: string[]) => {
  if (selectedRole.value) {
    // TODO: 实现保存权限设置的逻辑
    console.log('保存权限设置:', {
      roleId: selectedRole.value.id,
      permissions
    })
  }
}

const deleteRole = (role: Role) => {
  if (!hasPermission(currentUserRoles.value, roles.value, inheritances.value, 'role:delete')) return
  // TODO: 实现删除角色的逻辑
  console.log('删除角色:', role)
}

const handleSearch = () => {
  // 搜索逻辑已通过计算属性实现
}

// 继承关系相关方法
const handleUpdateInheritances = (newInheritances: Inheritance[]) => {
  inheritances.value = newInheritances
  // TODO: 实现保存继承关系的逻辑
  console.log('更新继承关系:', newInheritances)
}

const handleSelectRole = (role: Role) => {
  selectedRole.value = role
  showPermissionDialog.value = true
}
</script>

<style scoped>
.team-management-page {
  padding: 20px;
}

.page-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 30px;
}

.management-container {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.section-card {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.section-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.search-box input {
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
  width: 200px;
}

.member-list table {
  width: 100%;
  border-collapse: collapse;
}

.member-list th,
.member-list td {
  padding: 12px;
  text-align: left;
  border-bottom: 1px solid #eee;
}

.member-info {
  display: flex;
  align-items: center;
  gap: 10px;
}

.avatar {
  width: 40px;
  height: 40px;
  border-radius: 50%;
}

.role-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.role-tag.admin {
  background: #e6f7ff;
  color: #1890ff;
}

.role-tag.developer {
  background: #f6ffed;
  color: #52c41a;
}

.status-tag {
  padding: 4px 8px;
  border-radius: 4px;
  font-size: 12px;
}

.status-tag.active {
  background: #f6ffed;
  color: #52c41a;
}

.status-tag.inactive {
  background: #fff1f0;
  color: #ff4d4f;
}

.action-buttons {
  display: flex;
  gap: 10px;
}

.role-list {
  display: flex;
  flex-direction: column;
  gap: 15px;
}

.role-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 15px;
  background: #fafafa;
  border-radius: 4px;
}

.role-info h4 {
  margin-bottom: 4px;
}

.role-info p {
  color: #666;
  font-size: 14px;
}

.role-actions {
  display: flex;
  gap: 10px;
}

.dialog-overlay {
  position: fixed;
  top: 0;
  left: 0;
  right: 0;
  bottom: 0;
  background: rgba(0, 0, 0, 0.5);
  display: flex;
  align-items: center;
  justify-content: center;
}

.dialog {
  background: #fff;
  border-radius: 8px;
  width: 500px;
  max-width: 90%;
}

.dialog-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-body {
  padding: 20px;
}

.dialog-footer {
  padding: 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.form-group {
  margin-bottom: 15px;
}

.form-group label {
  display: block;
  margin-bottom: 8px;
  color: #666;
}

.form-group input,
.form-group select,
.form-group textarea {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
}

.form-group textarea {
  height: 100px;
  resize: vertical;
}

.close-button {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #666;
}

.primary-button,
.secondary-button,
.text-button {
  padding: 8px 16px;
  border: none;
  border-radius: 4px;
  cursor: pointer;
  font-weight: 500;
  transition: all 0.3s ease;
}

.primary-button {
  background: #1890ff;
  color: white;
}

.secondary-button {
  background: #f0f0f0;
  color: #333;
}

.text-button {
  background: none;
  color: #1890ff;
}

.text-button.danger {
  color: #ff4d4f;
}

.primary-button:hover {
  background: #40a9ff;
}

.secondary-button:hover {
  background: #d9d9d9;
}

.text-button:hover {
  color: #40a9ff;
}

.text-button.danger:hover {
  color: #ff7875;
}
</style> 