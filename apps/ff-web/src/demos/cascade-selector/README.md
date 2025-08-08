# 级联选择器组件 (CascadeSelector)

## 功能概述

这是一个功能完整的级联选择器组件，支持多级数据选择，具有左侧选择区和右侧已选区的布局设计。

## 核心功能

### 1. 双模式支持
- **单选模式**: 只能选择一个选项
- **多选模式**: 支持选择多个选项，包含全选功能

### 2. 智能父子级联动
- **选中父级**: 自动选中所有子级，但输出结果只包含父级ID
- **半选状态**: 当子级未全部选中时，父级显示半选状态
- **智能合并**: 当所有子级都被选中时，自动合并为父级
- **智能展开**: 取消部分子级时，父级自动展开为剩余子级

### 3. 数据输出规则
- 只输出完全选中的节点（半选节点不包含在结果中）
- 优先输出最高级别的选中项目
- 避免冗余数据（父级选中时不输出子级）

### 4. 用户体验优化
- **搜索功能**: 右侧已选区支持搜索过滤
- **快速操作**: 支持导出、清空等批量操作
- **视觉反馈**: 清晰的选中、半选、活跃状态显示
- **响应式布局**: 适配不同屏幕尺寸

## 组件接口

### Props
```typescript
interface Props {
  data: CascadeOption[]        // 级联数据
  multiple?: boolean           // 是否多选，默认true
  modelValue?: string | string[] // 绑定值
}
```

### Events
```typescript
// 值变化事件
'update:modelValue': [value: string | string[]]

// 选择变化事件
'change': [value: string | string[], selectedItems: SelectedItem[]]

// 导出事件
'export': [selectedItems: SelectedItem[]]
```

### 数据结构
```typescript
interface CascadeOption {
  label: string              // 显示文本
  value: string             // 选项值
  children?: CascadeOption[] // 子选项
}

interface SelectedItem {
  label: string  // 显示文本
  value: string  // 选项值
  level: number  // 层级（0开始）
}
```

## 使用示例

### 基础用法
```vue
<template>
  <CascadeSelector
    v-model="selectedValue"
    :data="cascadeData"
    :multiple="true"
    @change="handleChange"
  />
</template>

<script setup>
import CascadeSelector from './CascadeSelector.vue'

const selectedValue = ref([])
const cascadeData = [
  {
    label: '北京市',
    value: 'beijing',
    children: [
      {
        label: '朝阳区',
        value: 'chaoyang',
        children: [
          { label: '三里屯街道', value: 'sanlitun' }
        ]
      }
    ]
  }
]

const handleChange = (value, items) => {
  console.log('选中值:', value)
  console.log('选中项:', items)
}
</script>
```

## 核心算法

### 1. 选中逻辑
- **选中父级**: 移除所有子级，只保留父级
- **选中子级**: 添加子级，检查是否需要合并为父级

### 2. 取消选中逻辑
- **取消父级**: 直接移除父级
- **取消子级**: 如果父级被选中，展开为剩余子级

### 3. 状态检查
- **选中状态**: 直接检查值是否在选中列表中，或所有子级都被选中
- **半选状态**: 有子级被选中但不是全部，且父级本身未被选中

## 测试场景

1. **选中父级测试**: 选中"北京市"，验证所有子级自动选中，输出只包含"beijing"
2. **部分选中测试**: 选中部分区县，验证父级显示半选状态
3. **合并测试**: 逐个选中所有子级，验证自动合并为父级
4. **展开测试**: 选中父级后取消部分子级，验证父级展开为剩余子级
5. **搜索测试**: 在已选区搜索，验证过滤功能
6. **单选测试**: 切换到单选模式，验证只能选择一个选项

## 文件结构

```
src/
├── components/
│   └── CascadeSelector.vue           # 主组件
└── demos/
    └── cascade-selector/             # 演示文件夹
        ├── index.vue                 # 演示页面
        ├── README.md                 # 功能说明文档
        └── FIX.md                    # 修复说明文档
```

## 路由配置

组件演示页面已添加到独立的组件演示菜单下，可通过以下路径访问：
`/component-demo/cascade-selector`

演示页面位置：`src/demos/cascade-selector/index.vue`

## 技术特点

1. **TypeScript支持**: 完整的类型定义和类型检查
2. **Vue 3 Composition API**: 使用最新的Vue 3语法
3. **Element Plus集成**: 基于Element Plus组件库
4. **响应式设计**: 支持不同屏幕尺寸
5. **性能优化**: 高效的数据处理和状态管理
6. **可扩展性**: 易于扩展和定制

## 注意事项

1. 确保数据结构符合`CascadeOption`接口定义
2. 在多选模式下，建议使用数组类型的`modelValue`
3. 大数据量时注意性能优化，可考虑虚拟滚动
4. 自定义样式时注意保持组件的可用性和可访问性