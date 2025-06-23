<template>
  <div class="inheritance-graph">
    <div class="graph-header">
      <h3>角色继承关系</h3>
      <div class="graph-actions">
        <button class="secondary-button" @click="addInheritance">
          添加继承关系
        </button>
      </div>
    </div>

    <div class="graph-container" ref="graphContainer">
      <!-- 角色节点 -->
      <div
        v-for="role in roles"
        :key="role.id"
        class="role-node"
        :class="{ selected: selectedRole?.id === role.id }"
        :style="getNodeStyle(role)"
        @click="selectRole(role)"
      >
        <div class="role-name">{{ role.name }}</div>
        <div class="role-permissions">
          {{ getPermissionCount(role) }} 个权限
        </div>
      </div>

      <!-- 继承关系连线 -->
      <svg class="inheritance-lines">
        <path
          v-for="(inheritance, index) in inheritances"
          :key="index"
          :d="getInheritancePath(inheritance)"
          class="inheritance-path"
        />
      </svg>
    </div>

    <!-- 添加继承关系对话框 -->
    <div v-if="showInheritanceDialog" class="dialog-overlay">
      <div class="dialog">
        <div class="dialog-header">
          <h3>添加继承关系</h3>
          <button class="close-button" @click="closeInheritanceDialog">
            &times;
          </button>
        </div>
        <div class="dialog-body">
          <div class="form-group">
            <label>子角色</label>
            <select v-model="inheritanceForm.childRole">
              <option
                v-for="role in availableChildRoles"
                :key="role.id"
                :value="role.id"
              >
                {{ role.name }}
              </option>
            </select>
          </div>
          <div class="form-group">
            <label>父角色</label>
            <select v-model="inheritanceForm.parentRole">
              <option
                v-for="role in availableParentRoles"
                :key="role.id"
                :value="role.id"
              >
                {{ role.name }}
              </option>
            </select>
          </div>
        </div>
        <div class="dialog-footer">
          <button class="secondary-button" @click="closeInheritanceDialog">
            取消
          </button>
          <button class="primary-button" @click="saveInheritance">保存</button>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed } from 'vue';

interface Role {
  id: number;
  name: string;
  description: string;
  permissions?: string[];
}

interface Inheritance {
  childId: number;
  parentId: number;
}

const props = defineProps<{
  roles: Role[];
  inheritances: Inheritance[];
}>();

const emit = defineEmits<{
  (e: 'update:inheritances', value: Inheritance[]): void;
  (e: 'select-role', role: Role): void;
}>();

// 状态
const graphContainer = ref<HTMLElement | null>(null);
const selectedRole = ref<Role | null>(null);
const showInheritanceDialog = ref(false);
const inheritanceForm = ref({
  childRole: '',
  parentRole: '',
});

// 计算可用角色
const availableChildRoles = computed(() => {
  return props.roles.filter((role) => {
    // 不能选择已经有父角色的角色
    return !props.inheritances.some(
      (inheritance) => inheritance.childId === role.id
    );
  });
});

const availableParentRoles = computed(() => {
  return props.roles.filter((role) => {
    // 不能选择已经有子角色的角色
    return !props.inheritances.some(
      (inheritance) => inheritance.parentId === role.id
    );
  });
});

// 获取权限数量
const getPermissionCount = (role: Role) => {
  return role.permissions?.length || 0;
};

// 获取节点样式
const getNodeStyle = (role: Role) => {
  const index = props.roles.findIndex((r) => r.id === role.id);
  const totalRoles = props.roles.length;
  const angle = (index / totalRoles) * 2 * Math.PI;
  const radius = 200; // 圆的半径
  const centerX = 300; // 圆心X坐标
  const centerY = 300; // 圆心Y坐标

  const x = centerX + radius * Math.cos(angle);
  const y = centerY + radius * Math.sin(angle);

  return {
    left: `${x}px`,
    top: `${y}px`,
  };
};

// 获取继承关系路径
const getInheritancePath = (inheritance: Inheritance) => {
  const childRole = props.roles.find((r) => r.id === inheritance.childId);
  const parentRole = props.roles.find((r) => r.id === inheritance.parentId);

  if (!childRole || !parentRole) return '';

  const childStyle = getNodeStyle(childRole);
  const parentStyle = getNodeStyle(parentRole);

  const childX = parseInt(childStyle.left);
  const childY = parseInt(childStyle.top);
  const parentX = parseInt(parentStyle.left);
  const parentY = parseInt(parentStyle.top);

  // 使用贝塞尔曲线绘制连线
  const controlX = (childX + parentX) / 2;
  const controlY = (childY + parentY) / 2 - 50;

  return `M ${childX} ${childY} Q ${controlX} ${controlY} ${parentX} ${parentY}`;
};

// 选择角色
const selectRole = (role: Role) => {
  selectedRole.value = role;
  emit('select-role', role);
};

// 添加继承关系
const addInheritance = () => {
  inheritanceForm.value = {
    childRole: '',
    parentRole: '',
  };
  showInheritanceDialog.value = true;
};

// 关闭继承关系对话框
const closeInheritanceDialog = () => {
  showInheritanceDialog.value = false;
};

// 保存继承关系
const saveInheritance = () => {
  if (inheritanceForm.value.childRole && inheritanceForm.value.parentRole) {
    const newInheritance: Inheritance = {
      childId: parseInt(inheritanceForm.value.childRole),
      parentId: parseInt(inheritanceForm.value.parentRole),
    };

    // 检查是否形成循环继承
    if (checkCircularInheritance(newInheritance)) {
      alert('不能形成循环继承关系！');
      return;
    }

    const updatedInheritances = [...props.inheritances, newInheritance];
    emit('update:inheritances', updatedInheritances);
    closeInheritanceDialog();
  }
};

// 检查循环继承
const checkCircularInheritance = (newInheritance: Inheritance): boolean => {
  const visited = new Set<number>();

  const checkCycle = (roleId: number): boolean => {
    if (visited.has(roleId)) return true;
    visited.add(roleId);

    const inheritances = props.inheritances.concat(newInheritance);
    const childInheritances = inheritances.filter((i) => i.parentId === roleId);

    for (const inheritance of childInheritances) {
      if (checkCycle(inheritance.childId)) return true;
    }

    visited.delete(roleId);
    return false;
  };

  return checkCycle(newInheritance.parentId);
};
</script>

<style scoped>
.inheritance-graph {
  background: #fff;
  border-radius: 8px;
  padding: 20px;
  box-shadow: 0 2px 4px rgba(0, 0, 0, 0.1);
}

.graph-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 20px;
}

.graph-header h3 {
  margin: 0;
  color: #333;
}

.graph-container {
  position: relative;
  height: 600px;
  border: 1px solid #eee;
  border-radius: 4px;
  overflow: hidden;
}

.role-node {
  position: absolute;
  width: 120px;
  padding: 10px;
  background: #fafafa;
  border: 1px solid #ddd;
  border-radius: 4px;
  text-align: center;
  cursor: pointer;
  transition: all 0.3s ease;
  transform: translate(-50%, -50%);
}

.role-node:hover {
  box-shadow: 0 2px 8px rgba(0, 0, 0, 0.1);
}

.role-node.selected {
  border-color: #1890ff;
  box-shadow: 0 0 0 2px rgba(24, 144, 255, 0.2);
}

.role-name {
  font-weight: 500;
  color: #333;
  margin-bottom: 4px;
}

.role-permissions {
  font-size: 12px;
  color: #666;
}

.inheritance-lines {
  position: absolute;
  top: 0;
  left: 0;
  width: 100%;
  height: 100%;
  pointer-events: none;
}

.inheritance-path {
  fill: none;
  stroke: #1890ff;
  stroke-width: 2;
  stroke-dasharray: 5, 5;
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
  width: 400px;
  max-width: 90%;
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

.form-group select {
  width: 100%;
  padding: 8px 12px;
  border: 1px solid #ddd;
  border-radius: 4px;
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
