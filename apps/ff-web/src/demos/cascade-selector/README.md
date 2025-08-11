# 级联选择器组件 (CascadeSelector)

## 功能概述

这是一个功能完整的多级级联选择器组件，支持无限层级的数据选择，具有左侧选择区和右侧已选区的双面板布局设计。组件已经过五级数据（省市区街道社区）的完整测试验证。

## 核心功能

### 1. 双模式支持
- **单选模式**: 只能选择一个选项，使用单选按钮
- **多选模式**: 支持选择多个选项，使用复选框，包含分级全选功能

### 1.5. 搜索功能
- **外层搜索**: 组件顶部提供搜索框，支持按名称搜索地域信息
- **下拉选择**: 搜索结果以下拉选择器形式展示，显示完整层级路径

### 2. 智能父子级联动
- **选中父级**: 自动选中所有子级，但输出结果只包含父级ID
- **半选状态**: 当子级部分选中时，父级显示半选状态（橙色方框）
- **智能合并**: 当所有子级都被选中时，自动合并为父级
- **智能展开**: 取消部分子级时，父级自动展开为剩余子级
- **递归级联**: 支持无限层级的父子级联动

### 3. 数据输出规则
- 只输出完全选中的节点（半选节点不包含在结果中）
- 优先输出最高级别的选中项目
- 避免冗余数据（父级选中时不输出子级）
- 支持深层级数据的智能合并和展开

### 4. 用户体验优化
- **搜索功能**: 右侧已选区支持实时搜索过滤
- **快速操作**: 支持导出、清空等批量操作
- **视觉反馈**: 清晰的选中、半选、活跃状态显示
- **调试信息**: 实时显示选中值和选中项详情
- **响应式布局**: 适配不同屏幕尺寸

## 组件接口

### Props
```typescript
interface Props {
  data: CascadeOption[]                    // 级联数据，支持无限层级
  multiple?: boolean                       // 是否多选，默认true
  modelValue?: string | string[]           // 绑定值，单选时为string，多选时为string[]
  showSearch?: boolean                     // 是否显示外层搜索功能，默认false
}
```

| 参数 | 类型 | 必填 | 默认值 | 说明 |
|------|------|------|--------|------|
| data | CascadeOption[] | 是 | - | 级联数据源 |
| modelValue | string \| string[] | 否 | [] | 选中的值 |
| multiple | boolean | 否 | true | 是否多选模式 |
| showSearch | boolean | 否 | false | 是否显示外层搜索功能 |

### Events
```typescript
// 值变化事件（v-model双向绑定）
'update:modelValue': [value: string | string[]]

// 选择变化事件（提供详细的选中信息）
'change': [value: string | string[], selectedItems: SelectedItem[]]

// 导出事件（点击导出按钮时触发）
'export': [selectedItems: SelectedItem[]]
```

### 数据结构
```typescript
// 级联选项数据结构
interface CascadeOption {
  label: string                    // 显示文本
  value: string                   // 选项值（唯一标识）
  children?: CascadeOption[]      // 子选项（可选，支持无限层级）
}

// 选中项信息结构
interface SelectedItem {
  label: string    // 显示文本
  value: string    // 选项值
  level: number    // 层级（0开始，0=省级，1=市级，2=区级...）
}

// 级联层级结构（内部使用）
interface CascadeLevel {
  title: string              // 层级标题（如：省份、城市、区县等）
  options: CascadeOption[]   // 当前层级的选项列表
}
```

## 使用示例

### 基础用法（多选模式）
```vue
<template>
  <!-- 不带搜索功能（默认） -->
  <CascadeSelector
    v-model="selectedValue"
    :data="cascadeData"
    :multiple="true"
    @change="handleChange"
    @export="handleExport"
  />
  
  <!-- 带搜索功能 -->
  <CascadeSelector
    v-model="selectedValueWithSearch"
    :data="cascadeData"
    :multiple="true"
    :show-search="true"
    @change="handleChange"
    @export="handleExport"
  />
</template>

<script setup>
import { ref } from 'vue'
import CascadeSelector from '@/components/CascadeSelector.vue'

const selectedValue = ref([])

// 五级级联数据示例（省市区街道社区）
const cascadeData = [
  {
    label: '北京市',
    value: 'beijing',
    children: [
      {
        label: '东城区',
        value: 'dongcheng',
        children: [
          {
            label: '王府井街道',
            value: 'wangfujing',
            children: [
              {
                label: '王府井社区',
                value: 'wangfujing_community',
                children: [
                  { label: '王府井第一居委会', value: 'wangfujing_1' },
                  { label: '王府井第二居委会', value: 'wangfujing_2' },
                  { label: '王府井第三居委会', value: 'wangfujing_3' }
                ]
              }
            ]
          }
        ]
      }
    ]
  }
]

const handleChange = (value, items) => {
  console.log('选中值:', value)
  console.log('选中项详情:', items)
}

const handleExport = (items) => {
  console.log('导出数据:', items)
  // 可以在这里处理导出逻辑
}
</script>
```

### 单选模式
```vue
<template>
  <CascadeSelector
    v-model="singleValue"
    :data="cascadeData"
    :multiple="false"
    @change="handleSingleChange"
  />
</template>

<script setup>
const singleValue = ref('')

const handleSingleChange = (value, items) => {
  console.log('单选值:', value)
  console.log('选中项:', items[0])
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

### 五级数据测试场景
组件提供了完整的五级数据测试场景，包含省市区街道社区五个层级：

1. **场景1 - 选中一级（省级）**: 选中"北京市"，验证所有五级子级都显示选中，但数据只包含 `["beijing"]`
2. **场景2 - 选中二级（市级）**: 选中"东城区"，验证该区下所有子级显示选中，数据只包含 `["dongcheng"]`
3. **场景3 - 选中三级（区级）**: 选中"王府井街道"，验证该街道下所有子级显示选中
4. **场景4 - 选中四级（街道级）**: 选中"王府井社区"，验证该社区下所有居委会显示选中
5. **场景5 - 选中五级（社区级）**: 选中具体居委会，验证最底层选择
6. **场景6 - 混合选择**: 混合选择不同层级的项目，验证复杂场景
7. **复杂场景 - 深层展开**: 先选北京市，再取消某个深层居委会，验证智能展开逻辑

### 半选状态测试
- **半选状态测试**: 直接选中"东华门第二居委会"，验证北京市、东城区、东华门街道、东华门社区都正确显示半选状态（橙色方框）

### 四级数据专项测试
- **4级案例测试**: 选中"王府井社区"（第4级），验证：
  - 王府井社区下的所有居委会（第5级）都显示为选中状态
  - 北京市、东城区、王府井街道显示半选状态
  - 数据只包含 `["wangfujing_community"]`

### 功能测试
- **搜索测试**: 在已选区搜索，验证实时过滤功能
- **导出测试**: 点击导出按钮，验证导出事件触发
- **清空测试**: 点击清空按钮，验证所有选择被清除
- **单选测试**: 切换到单选模式，验证只能选择一个选项

## 文件结构

```
src/
├── components/
│   └── CascadeSelector.vue           # 主组件（706行，完整实现）
└── demos/
    └── cascade-selector/             # 演示文件夹
        ├── index.vue                 # 演示页面（包含五级数据和完整测试场景）
        └── README.md                 # 功能说明文档
```

## 访问路径

组件演示页面可通过以下路径访问：
- **开发环境**: `http://localhost:8082/demos/cascade-selector`
- **演示页面位置**: `src/demos/cascade-selector/index.vue`

## 技术特点

1. **TypeScript支持**: 完整的类型定义和类型检查，所有接口都有明确的类型约束
2. **Vue 3 Composition API**: 使用最新的Vue 3语法，响应式数据管理
3. **Element Plus集成**: 基于Element Plus组件库，UI组件统一
4. **无限层级支持**: 支持任意深度的级联数据结构
5. **智能算法**: 高效的父子级联动、智能合并和展开算法
6. **性能优化**: 优化的数据处理和状态管理，支持大数据量
7. **调试友好**: 内置调试信息显示，方便开发和测试
8. **响应式设计**: 适配不同屏幕尺寸，双面板布局
9. **🆕 外层搜索**: 独立搜索框，不影响主体级联选择界面
10. **🆕 下拉展示**: 搜索结果以下拉选择器形式展示，用户体验更佳
11. **🆕 Sass变量系统**: 集成项目公共Sass变量，保持设计系统一致性
12. **🆕 主题支持**: 支持主题切换，便于品牌定制

## 核心算法说明

### 1. 选中逻辑（addSelection）
- **选中父级**: 移除所有子级，只保留父级ID，避免数据冗余
- **选中子级**: 添加子级，检查是否需要智能合并为父级
- **向上合并**: 如果兄弟节点全部选中，则合并为父级

### 2. 取消选中逻辑（removeSelection）
- **取消父级**: 直接移除父级
- **取消子级**: 如果父级被选中，智能展开为剩余子级
- **展开逻辑**: 如果通过父级选中，展开父级并添加其他兄弟节点

### 3. 状态检查算法
- **选中状态**: 递归检查值是否在选中列表中，或所有子级都被选中
- **半选状态**: 递归检查所有后代的选中情况，确保半选状态正确传播

### 4. 🆕 外层搜索算法（`handleRemoteSearch`）
- **异步搜索**: 模拟远程搜索，支持防抖优化
- **递归遍历**: 深度优先搜索所有层级的选项
- **关键词匹配**: 支持模糊匹配，不区分大小写
- **路径构建**: 为每个匹配项构建完整的层级路径

### 5. 🆕 搜索结果处理（`handleSearchSelect`）
- **自动展开**: 选择搜索结果后自动展开到对应层级
- **自动选中**: 自动选中搜索结果对应的选项
- **界面清理**: 选择后自动清空搜索框和结果

## 样式定制

### Sass变量系统
组件使用项目的公共Sass变量系统，确保设计一致性：

```scss
// 组件样式文件中引入公共变量
@use '@/styles/variables' as *;

// 使用统一的设计变量
.cascade-selector {
  border: 1px solid $border-color;
  border-radius: $border-radius-xs;
  background: $bg-white;
}
```

### 主要设计变量
- **颜色系统**: `$primary-color`、`$text-dark`、`$text-light`、`$border-color`
- **间距系统**: `$spacing-large`、`$spacing-medium`、`$spacing-small`
- **尺寸系统**: `$menu-item-height`、`$border-radius-xs`、`$font-size-small`
- **状态颜色**: `$color-primary`、`$color-danger`、`$info-bg`

### 自定义主题
如需自定义主题，可以修改公共变量文件 `@/styles/variables.scss`：

```scss
// 自定义主色调
$primary-color: #your-brand-color;
$color-primary: #your-primary-color;

// 自定义间距
$spacing-large: 20px;
$spacing-medium: 15px;
```

## 性能优化

### 大数据量优化建议
1. **层级控制**: 建议控制在5级以内，避免过深的嵌套
2. **数据分页**: 对于大量选项，考虑实现虚拟滚动或分页加载
3. **搜索防抖**: 外层搜索已实现防抖，避免频繁请求
4. **状态缓存**: 组件内部已优化状态计算，避免重复计算

### 内存优化
- 使用 `computed` 属性缓存计算结果
- 避免在模板中进行复杂计算
- 合理使用 `v-show` 和 `v-if` 控制渲染

## 最佳实践

### 1. 数据结构设计
```typescript
// ✅ 推荐：清晰的层级结构
const goodData = [
  {
    label: '北京市',
    value: 'beijing',
    children: [
      {
        label: '东城区',
        value: 'dongcheng',
        children: [...]
      }
    ]
  }
]

// ❌ 避免：value重复或不规范
const badData = [
  {
    label: '北京市',
    value: '1', // 不够语义化
    children: [
      {
        label: '东城区',
        value: '1', // 重复的value
        children: [...]
      }
    ]
  }
]
```

### 2. 事件处理
```vue
<template>
  <CascadeSelector
    v-model="selectedValue"
    :data="cascadeData"
    @change="handleChange"
    @export="handleExport"
  />
</template>

<script setup>
// ✅ 推荐：合理处理事件
const handleChange = (value, items) => {
  // 更新本地状态
  console.log('选中值:', value)
  
  // 触发业务逻辑
  if (items.length > 0) {
    // 处理选中项
    updateBusinessData(items)
  }
}

const handleExport = (items) => {
  // 导出逻辑
  const exportData = items.map(item => ({
    name: item.label,
    code: item.value,
    level: item.level
  }))
  
  downloadFile(exportData)
}
</script>
```

### 3. 错误处理
```vue
<script setup>
import { ref, watch } from 'vue'

const selectedValue = ref([])
const error = ref('')

// 监听数据变化，进行验证
watch(selectedValue, (newValue) => {
  if (newValue.length > 100) {
    error.value = '选择项过多，请控制在100个以内'
    // 可以限制选择数量
    selectedValue.value = newValue.slice(0, 100)
  } else {
    error.value = ''
  }
})
</script>
```

## 注意事项

1. **数据结构**: 确保数据结构符合`CascadeOption`接口定义，`value`必须唯一
2. **双向绑定**: 在多选模式下，建议使用数组类型的`modelValue`
3. **性能考虑**: 大数据量时组件已优化，但建议合理控制层级深度
4. **样式定制**: 使用公共Sass变量系统，保持设计一致性
5. **事件处理**: 合理使用`change`和`export`事件来处理业务逻辑
6. **错误处理**: 建议添加数据验证和错误处理机制
7. **可访问性**: 组件已支持键盘导航，自定义时请保持可访问性

## 更新日志

### v2.1.0 (2024-12-19)
- 🆕 新增 `showSearch` prop，控制外层搜索功能显示（默认不显示）
- 🔧 优化搜索功能的使用体验，通过传参控制而非默认展示
- 📝 更新文档和演示，展示搜索功能的开启方式

### v2.0.0 (2024-12-19)
- 🆕 新增外层搜索功能，支持按名称搜索地域信息
- 🆕 搜索结果以下拉选择器形式展示，显示完整层级路径
- 🆕 选择搜索结果后自动展开到对应层级并选中
- 🆕 集成项目公共Sass变量，保持设计系统一致性
- 🔧 优化样式结构，使用嵌套规则提高可维护性

### v1.0.0 (2024-12-18)
- 🎉 初始版本发布
- ✅ 支持单选和多选模式
- ✅ 智能父子级联动逻辑
- ✅ 完整的状态管理（选中、半选、未选中）
- ✅ 右侧已选区搜索和移除功能
- ✅ 完整的测试场景和演示