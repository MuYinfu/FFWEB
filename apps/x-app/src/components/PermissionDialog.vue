<template>
  <div v-if="visible" class="dialog-overlay">
    <div class="dialog permission-dialog">
      <div class="dialog-header">
        <h3>{{ role?.name }} - 权限设置</h3>
        <button class="close-button" @click="handleClose">&times;</button>
      </div>
      
      <div class="dialog-body">
        <div class="permission-groups">
          <!-- 应用管理权限 -->
          <div class="permission-group">
            <div class="group-header">
              <h4>应用管理</h4>
              <label class="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  :checked="isGroupChecked('app')"
                  @change="toggleGroup('app')"
                >
                <span class="checkbox-label">全选</span>
              </label>
            </div>
            <div class="permission-list">
              <label class="checkbox-wrapper" v-for="perm in appPermissions" :key="perm.key">
                <input 
                  type="checkbox" 
                  v-model="selectedPermissions" 
                  :value="perm.key"
                >
                <span class="checkbox-label">{{ perm.name }}</span>
                <span class="permission-desc">{{ perm.description }}</span>
              </label>
            </div>
          </div>

          <!-- 数据管理权限 -->
          <div class="permission-group">
            <div class="group-header">
              <h4>数据管理</h4>
              <label class="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  :checked="isGroupChecked('data')"
                  @change="toggleGroup('data')"
                >
                <span class="checkbox-label">全选</span>
              </label>
            </div>
            <div class="permission-list">
              <label class="checkbox-wrapper" v-for="perm in dataPermissions" :key="perm.key">
                <input 
                  type="checkbox" 
                  v-model="selectedPermissions" 
                  :value="perm.key"
                >
                <span class="checkbox-label">{{ perm.name }}</span>
                <span class="permission-desc">{{ perm.description }}</span>
              </label>
            </div>
          </div>

          <!-- 团队管理权限 -->
          <div class="permission-group">
            <div class="group-header">
              <h4>团队管理</h4>
              <label class="checkbox-wrapper">
                <input 
                  type="checkbox" 
                  :checked="isGroupChecked('team')"
                  @change="toggleGroup('team')"
                >
                <span class="checkbox-label">全选</span>
              </label>
            </div>
            <div class="permission-list">
              <label class="checkbox-wrapper" v-for="perm in teamPermissions" :key="perm.key">
                <input 
                  type="checkbox" 
                  v-model="selectedPermissions" 
                  :value="perm.key"
                >
                <span class="checkbox-label">{{ perm.name }}</span>
                <span class="permission-desc">{{ perm.description }}</span>
              </label>
            </div>
          </div>
        </div>
      </div>

      <div class="dialog-footer">
        <button class="secondary-button" @click="handleClose">取消</button>
        <button class="primary-button" @click="handleSave">保存</button>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, watch } from 'vue'

interface Role {
  id: number
  name: string
  description: string
  permissions?: string[]
}

interface Permission {
  key: string
  name: string
  description: string
  group: string
}

const props = defineProps<{
  visible: boolean
  role: Role | null
}>()

const emit = defineEmits<{
  (e: 'update:visible', value: boolean): void
  (e: 'save', permissions: string[]): void
}>()

// 权限定义
const appPermissions: Permission[] = [
  {
    key: 'app:view',
    name: '查看应用',
    description: '查看应用列表和详情',
    group: 'app'
  },
  {
    key: 'app:create',
    name: '创建应用',
    description: '创建新的应用',
    group: 'app'
  },
  {
    key: 'app:edit',
    name: '编辑应用',
    description: '编辑应用信息',
    group: 'app'
  },
  {
    key: 'app:delete',
    name: '删除应用',
    description: '删除应用',
    group: 'app'
  }
]

const dataPermissions: Permission[] = [
  {
    key: 'data:view',
    name: '查看数据',
    description: '查看应用数据统计',
    group: 'data'
  },
  {
    key: 'data:export',
    name: '导出数据',
    description: '导出应用数据',
    group: 'data'
  },
  {
    key: 'data:analyze',
    name: '数据分析',
    description: '进行数据分析',
    group: 'data'
  }
]

const teamPermissions: Permission[] = [
  {
    key: 'team:view',
    name: '查看成员',
    description: '查看团队成员',
    group: 'team'
  },
  {
    key: 'team:invite',
    name: '邀请成员',
    description: '邀请新成员加入',
    group: 'team'
  },
  {
    key: 'team:edit',
    name: '编辑成员',
    description: '编辑成员信息',
    group: 'team'
  },
  {
    key: 'team:remove',
    name: '移除成员',
    description: '移除团队成员',
    group: 'team'
  }
]

// 选中的权限
const selectedPermissions = ref<string[]>([])

// 监听角色变化，更新选中的权限
watch(() => props.role, (newRole) => {
  if (newRole?.permissions) {
    selectedPermissions.value = [...newRole.permissions]
  } else {
    selectedPermissions.value = []
  }
}, { immediate: true })

// 检查权限组是否全选
const isGroupChecked = (group: string) => {
  const groupPermissions = [...appPermissions, ...dataPermissions, ...teamPermissions]
    .filter(p => p.group === group)
    .map(p => p.key)
  return groupPermissions.every(key => selectedPermissions.value.includes(key))
}

// 切换权限组
const toggleGroup = (group: string) => {
  const groupPermissions = [...appPermissions, ...dataPermissions, ...teamPermissions]
    .filter(p => p.group === group)
    .map(p => p.key)
  
  if (isGroupChecked(group)) {
    // 如果全选，则取消全选
    selectedPermissions.value = selectedPermissions.value.filter(
      key => !groupPermissions.includes(key)
    )
  } else {
    // 如果未全选，则全选
    const newPermissions = new Set([...selectedPermissions.value, ...groupPermissions])
    selectedPermissions.value = Array.from(newPermissions)
  }
}

// 关闭对话框
const handleClose = () => {
  emit('update:visible', false)
}

// 保存权限设置
const handleSave = () => {
  emit('save', selectedPermissions.value)
  handleClose()
}
</script>

<style scoped>
.permission-dialog {
  width: 800px;
  max-width: 90vw;
  max-height: 90vh;
  display: flex;
  flex-direction: column;
}

.dialog-body {
  flex: 1;
  overflow-y: auto;
  padding: 20px;
}

.permission-groups {
  display: flex;
  flex-direction: column;
  gap: 20px;
}

.permission-group {
  background: #fafafa;
  border-radius: 8px;
  padding: 15px;
}

.group-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 15px;
}

.group-header h4 {
  margin: 0;
  color: #333;
}

.permission-list {
  display: flex;
  flex-direction: column;
  gap: 12px;
}

.checkbox-wrapper {
  display: flex;
  align-items: flex-start;
  gap: 8px;
  cursor: pointer;
}

.checkbox-wrapper input[type="checkbox"] {
  margin-top: 4px;
}

.checkbox-label {
  font-weight: 500;
  color: #333;
}

.permission-desc {
  color: #666;
  font-size: 12px;
  margin-left: 24px;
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
  z-index: 1000;
}

.dialog {
  background: #fff;
  border-radius: 8px;
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
}

.dialog-header {
  padding: 20px;
  border-bottom: 1px solid #eee;
  display: flex;
  justify-content: space-between;
  align-items: center;
}

.dialog-header h3 {
  margin: 0;
  color: #333;
}

.dialog-footer {
  padding: 20px;
  border-top: 1px solid #eee;
  display: flex;
  justify-content: flex-end;
  gap: 10px;
}

.close-button {
  background: none;
  border: none;
  font-size: 20px;
  cursor: pointer;
  color: #666;
}

.primary-button,
.secondary-button {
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

.primary-button:hover {
  background: #40a9ff;
}

.secondary-button:hover {
  background: #d9d9d9;
}
</style> 