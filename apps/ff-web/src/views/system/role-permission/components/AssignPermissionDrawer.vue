<template>
  <el-drawer
    v-model="visible"
    size="520px"
    direction="rtl"
    :show-close="true"
    :close-on-click-modal="false"
    class="assign-permission-drawer"
  >
    <template #header>
      <div class="drawer-title">[{{ roleName }}] 权限分配</div>
    </template>

    <div class="drawer-toolbar">
      <el-input
        v-model="keyword"
        placeholder="菜单权限名称"
        clearable
        class="keyword-input"
      />
      <el-button @click="toggleExpand">{{ expanded ? '收缩' : '展开' }}</el-button>
    </div>

    <el-tree
      ref="treeRef"
      node-key="id"
      show-checkbox
      :data="treeData"
      :props="treeProps"
      :filter-node-method="filterNode"
      class="permission-tree"
    />

    <template #footer>
      <div class="drawer-footer">
        <el-button @click="visible = false">取消</el-button>
        <el-button type="primary" :loading="loading" @click="onSubmit">确定</el-button>
      </div>
    </template>
  </el-drawer>
</template>

<script setup lang="ts">
import { computed, ref, watch } from 'vue';
import type { ElTree } from 'element-plus';
import type { PermissionTreeNode } from '@/types/role-permission';

interface Props {
  modelValue: boolean;
  roleName: string;
  treeData: PermissionTreeNode[];
  checkedCodes: string[];
  loading?: boolean;
}

interface Emits {
  (e: 'update:modelValue', value: boolean): void;
  (e: 'submit', permissionCodes: string[]): void;
}

const props = withDefaults(defineProps<Props>(), {
  loading: false,
});
const emit = defineEmits<Emits>();

const treeRef = ref<InstanceType<typeof ElTree>>();
const keyword = ref('');
const expanded = ref(true);

const visible = computed({
  get: () => props.modelValue,
  set: (value: boolean) => emit('update:modelValue', value),
});

const treeProps = {
  label: 'label',
  children: 'children',
};

const filterNode = (value: string, data: PermissionTreeNode) => {
  if (!value) return true;
  return data.label.includes(value);
};

const collectLeafCodes = (nodes: PermissionTreeNode[]): string[] => {
  const result: string[] = [];
  nodes.forEach((node) => {
    if (node.children?.length) {
      result.push(...collectLeafCodes(node.children));
      return;
    }
    result.push(node.code);
  });
  return result;
};

const setExpanded = (nodes: PermissionTreeNode[], value: boolean) => {
  nodes.forEach((node) => {
    const nodeRef = treeRef.value?.getNode(node.id);
    if (nodeRef) {
      nodeRef.expanded = value;
    }
    if (node.children?.length) {
      setExpanded(node.children, value);
    }
  });
};

const toggleExpand = () => {
  expanded.value = !expanded.value;
  setExpanded(props.treeData, expanded.value);
};

watch(keyword, (val) => {
  treeRef.value?.filter(val);
});

watch(
  () => props.modelValue,
  (show) => {
    if (!show) return;
    keyword.value = '';
    expanded.value = true;
    setTimeout(() => {
      const leafCodeSet = new Set(collectLeafCodes(props.treeData));
      // 仅回显“后端返回且在当前树中存在”的叶子权限码，避免父节点码联动勾选整组
      const checkedLeafCodes = props.checkedCodes.filter((code) =>
        leafCodeSet.has(code)
      );
      treeRef.value?.setCheckedKeys([]);
      treeRef.value?.setCheckedKeys(checkedLeafCodes);
      setExpanded(props.treeData, true);
    }, 0);
  }
);

const onSubmit = () => {
  // 仅提交叶子节点，避免把目录型父节点权限码（如 system）写入后端
  const checkedLeafCodes = (treeRef.value?.getCheckedKeys(true) || []) as string[];
  // 若勾选按钮权限（如 system.user:list:query），自动补齐其上级路由权限（如 system.user:list）
  const parentRouteCodes = checkedLeafCodes
    .filter((code) => code.includes(':'))
    .map((code) => code.split(':')[0])
    .filter(Boolean);
  emit('submit', Array.from(new Set([...checkedLeafCodes, ...parentRouteCodes])));
};
</script>

<style scoped lang="scss">
.drawer-title {
  font-size: 16px;
  font-weight: 500;
}

.drawer-toolbar {
  display: flex;
  gap: 12px;
  margin-bottom: 12px;

  .keyword-input {
    flex: 1;
  }
}

.permission-tree {
  height: calc(100vh - 220px);
  overflow: auto;
}

.drawer-footer {
  display: flex;
  justify-content: flex-end;
  gap: 8px;
}
</style>
