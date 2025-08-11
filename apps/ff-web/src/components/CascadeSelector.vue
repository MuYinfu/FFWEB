<template>
  <div class="cascade-selector-wrapper">
    <!-- 外层搜索框 -->
    <div v-if="props.showSearch" class="external-search-section">
      <el-select
        v-model="selectedSearchValue"
        filterable
        remote
        reserve-keyword
        placeholder="请输入关键词搜索地域信息"
        :remote-method="handleRemoteSearch"
        :loading="searchLoading"
        clearable
        @change="handleSearchSelect"
        class="search-select"
      >
        <el-option
          v-for="result in searchResults"
          :key="result.value"
          :label="result.fullPath"
          :value="result.value"
        >
          <span class="search-option-label">{{ result.label }}</span>
          <span class="search-option-path">{{ result.fullPath }}</span>
        </el-option>
      </el-select>
    </div>

    <!-- 级联选择器主体 -->
    <div class="cascade-selector">
      <!-- 左侧选择面板 -->
      <div class="selector-panel">
        <!-- 级联层级面板 -->
        <div class="cascade-levels">
          <div 
            v-for="(level, levelIndex) in cascadeLevels" 
            :key="levelIndex"
            class="level-panel"
          >
            <div class="level-header">
              <span class="level-title">{{ level.title }}</span>
              <el-checkbox 
                v-if="props.multiple && level.options.length > 0"
                :model-value="isLevelAllSelected(levelIndex)"
                :indeterminate="isLevelIndeterminate(levelIndex)"
                @change="(checked: boolean) => handleLevelSelectAll(levelIndex, checked)"
                class="select-all-checkbox"
              >
                全选
              </el-checkbox>
            </div>
            <div class="options-list">
              <div 
                v-for="option in level.options" 
                :key="option.value"
                class="option-item"
                :class="{
                  selected: isOptionSelected(option.value),
                  active: activeOptions[levelIndex] === option.value
                }"
                @click="handleOptionClick(levelIndex, option)"
              >
                <el-checkbox 
                  v-if="props.multiple"
                  :model-value="isOptionSelected(option.value)"
                  :indeterminate="isOptionIndeterminate(option.value)"
                  @change="(checked: boolean) => handleOptionSelect(option.value, checked)"
                  @click.stop
                  class="option-checkbox"
                />
                <el-radio 
                  v-else
                  :model-value="selectedValues[0]"
                  :value="option.value"
                  @change="handleOptionSelect(option.value, true)"
                  class="option-radio"
                />
                <span class="option-label">{{ option.label }}</span>
                <span v-if="option.children?.length" class="arrow-icon">›</span>
              </div>
            </div>
          </div>
        </div>
      </div>

    <!-- 右侧已选面板 -->
    <div v-if="props.multiple" class="selected-panel">
      <div class="selected-header">
        <span class="selected-title">已选</span>
        <div class="selected-actions">
          <el-button @click="handleExport" size="small" type="primary">导出</el-button>
          <el-button @click="handleClear" size="small">清空</el-button>
        </div>
      </div>
      <div class="search-box">
        <el-input 
          v-model="searchKeyword" 
          placeholder="请输入省/市/区县搜索..."
          size="small"
          clearable
        />
      </div>
      <div class="selected-list">
        <div 
          v-for="item in filteredSelectedItems" 
          :key="item.value"
          class="selected-item"
        >
          <span class="selected-item-label">{{ item.label }}</span>
          <span class="remove-icon" @click="handleRemoveItem(item.value)">×</span>
        </div>
      </div>
    </div>
  </div>

  <!-- 调试信息 -->
  <div style="margin-top: 20px; padding: 10px; background: #f5f5f5; border-radius: 4px;">
    <h4>选择结果:</h4>
    <p><strong>选中值:</strong> {{ JSON.stringify(selectedValues) }}</p>
    <p><strong>选中数量:</strong> {{ selectedValues.length }}</p>
    <h4>选中项详情:</h4>
    <div v-for="(item, index) in displayItems" :key="index" style="margin: 2px 0; padding: 4px; background: white; border-radius: 2px;">
      {{ item.label }} ({{ item.value }}) - 级别: {{ item.level }}
    </div>
  </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'

// 类型定义
interface CascadeOption {
  label: string
  value: string
  children?: CascadeOption[]
}

interface CascadeLevel {
  title: string
  options: CascadeOption[]
}

interface SelectedItem {
  label: string
  value: string
  level: number
}

interface SearchResult {
  label: string
  value: string
  fullPath: string
  hasChildren: boolean
  level: number
}

// Props
interface Props {
  data: CascadeOption[]
  modelValue?: string | string[]
  multiple?: boolean
  showSearch?: boolean
}

const props = withDefaults(defineProps<Props>(), {
  multiple: true,
  modelValue: () => [],
  showSearch: false
})

// Emits
const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
  'change': [value: string | string[], items: SelectedItem[]]
  'export': [items: SelectedItem[]]
}>()

// 响应式数据
const selectedValues = ref<string[]>([])
const activeOptions = ref<Record<number, string>>({})
const searchKeyword = ref('') // 右侧已选区搜索
const selectedSearchValue = ref('') // 外层搜索框的值
const searchResults = ref<SearchResult[]>([])
const searchLoading = ref(false)

// 计算属性 - 级联层级
const cascadeLevels = computed<CascadeLevel[]>(() => {
  const levels: CascadeLevel[] = [
    { title: '省份', options: props.data }
  ]

  let currentOptions = props.data
  let levelIndex = 0

  while (activeOptions.value[levelIndex] && currentOptions) {
    const activeValue = activeOptions.value[levelIndex]
    const activeOption = currentOptions.find(opt => opt.value === activeValue)
    
    if (activeOption?.children && activeOption.children.length > 0) {
      levelIndex++
      const levelTitle = levelIndex === 1 ? '城市' : '区县'
      levels.push({
        title: levelTitle,
        options: activeOption.children
      })
      currentOptions = activeOption.children
    } else {
      break
    }
  }

  return levels
})

// 计算属性 - 显示的选中项
const displayItems = computed<SelectedItem[]>(() => {
  return selectedValues.value.map(value => {
    const option = findOptionByValue(props.data, value)
    const path = getOptionPath(value)
    return {
      label: option?.label || value,
      value: value,
      level: path.length - 1
    }
  })
})

// 计算属性 - 过滤后的选中项（用于搜索）
const filteredSelectedItems = computed(() => {
  if (!searchKeyword.value) return displayItems.value
  
  return displayItems.value.filter(item =>
    item.label.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
})

// 工具函数 - 查找选项
const findOptionByValue = (options: CascadeOption[], value: string): CascadeOption | null => {
  for (const option of options) {
    if (option.value === value) return option
    if (option.children) {
      const found = findOptionByValue(option.children, value)
      if (found) return found
    }
  }
  return null
}

// 工具函数 - 获取所有子级值
const getAllChildrenValues = (option: CascadeOption): string[] => {
  const values: string[] = []
  if (option.children) {
    for (const child of option.children) {
      values.push(child.value)
      values.push(...getAllChildrenValues(child))
    }
  }
  return values
}

// 工具函数 - 获取选项路径
const getOptionPath = (value: string): CascadeOption[] => {
  const path: CascadeOption[] = []
  
  const findPath = (options: CascadeOption[], targetValue: string): boolean => {
    for (const option of options) {
      path.push(option)
      
      if (option.value === targetValue) {
        return true
      }
      
      if (option.children && findPath(option.children, targetValue)) {
        return true
      }
      
      path.pop()
    }
    return false
  }
  
  findPath(props.data, value)
  return path
}

// 工具函数 - 获取直接父级
const getDirectParent = (value: string): CascadeOption | null => {
  const path = getOptionPath(value)
  return path.length >= 2 ? path[path.length - 2] : null
}

// 工具函数 - 获取直接子级
const getDirectChildren = (value: string): CascadeOption[] => {
  const option = findOptionByValue(props.data, value)
  return option?.children || []
}

// 选中状态检查
const isOptionSelected = (value: string): boolean => {
  // 1. 直接检查是否在选中列表中
  if (selectedValues.value.includes(value)) {
    return true
  }

  // 2. 检查是否有父级被选中
  const path = getOptionPath(value)
  for (let i = 0; i < path.length - 1; i++) {
    if (selectedValues.value.includes(path[i].value)) {
      return true
    }
  }

  // 3. 如果是父级节点，检查是否所有直接子级都被选中
  const directChildren = getDirectChildren(value)
  if (directChildren.length > 0) {
    return directChildren.every(child => isOptionSelected(child.value))
  }

  return false
}

// 半选状态检查
const isOptionIndeterminate = (value: string): boolean => {
  const directChildren = getDirectChildren(value)
  if (directChildren.length === 0) return false

  // 如果自己被选中，不显示半选
  if (selectedValues.value.includes(value)) return false

  // 检查是否有父级被选中
  const path = getOptionPath(value)
  for (let i = 0; i < path.length - 1; i++) {
    if (selectedValues.value.includes(path[i].value)) {
      return false
    }
  }

  // 递归检查所有后代的选中情况
  const hasSelectedDescendant = (nodeValue: string): boolean => {
    // 如果当前节点被选中，返回true
    if (selectedValues.value.includes(nodeValue)) {
      return true
    }
    
    // 检查所有直接子级
    const children = getDirectChildren(nodeValue)
    return children.some(child => hasSelectedDescendant(child.value))
  }

  // 检查所有直接子级的选中情况（包括它们的后代）
  const childrenWithSelection = directChildren.filter(child => hasSelectedDescendant(child.value))
  const allChildrenSelected = directChildren.every(child => isOptionSelected(child.value))
  
  // 有部分子级（或其后代）被选中，但不是全部子级都被选中
  return childrenWithSelection.length > 0 && !allChildrenSelected
}

// 级别选中状态检查
const isLevelAllSelected = (levelIndex: number): boolean => {
  const level = cascadeLevels.value[levelIndex]
  if (!level || level.options.length === 0) return false
  
  return level.options.every(option => isOptionSelected(option.value))
}

const isLevelIndeterminate = (levelIndex: number): boolean => {
  const level = cascadeLevels.value[levelIndex]
  if (!level || level.options.length === 0) return false
  
  const hasSelected = level.options.some(option => isOptionSelected(option.value))
  const allSelected = level.options.every(option => isOptionSelected(option.value))
  
  return hasSelected && !allSelected
}

// 搜索功能
const performSearch = (keyword: string) => {
  if (!keyword.trim()) {
    searchResults.value = []
    return
  }

  const results: SearchResult[] = []
  
  const searchInOptions = (options: CascadeOption[], parentPath: string[] = []) => {
    options.forEach(option => {
      const currentPath = [...parentPath, option.label]
      
      // 检查当前选项是否匹配搜索关键词
      if (option.label.toLowerCase().includes(keyword.toLowerCase())) {
        results.push({
          label: option.label,
          value: option.value,
          fullPath: currentPath.join(' / '),
          hasChildren: !!(option.children && option.children.length > 0),
          level: currentPath.length
        })
      }
      
      // 递归搜索子选项
      if (option.children && option.children.length > 0) {
        searchInOptions(option.children, currentPath)
      }
    })
  }
  
  searchInOptions(props.data)
  searchResults.value = results
}

// 处理远程搜索
const handleRemoteSearch = (query: string) => {
  if (query) {
    searchLoading.value = true
    // 模拟异步搜索，实际项目中可以添加防抖
    setTimeout(() => {
      performSearch(query)
      searchLoading.value = false
    }, 200)
  } else {
    searchResults.value = []
  }
}

// 处理搜索选择
const handleSearchSelect = (value: string) => {
  if (!value) return
  
  // 获取选项路径并设置活跃状态，展开到该选项
  const path = getOptionPath(value)
  activeOptions.value = {}
  
  // 设置每一级的活跃状态，展开到目标选项
  path.forEach((option, index) => {
    if (index < path.length - 1) {
      activeOptions.value[index] = option.value
    }
  })
  
  // 如果有子级，还要设置当前选项为活跃状态以显示其子级
  const option = findOptionByValue(props.data, value)
  if (option?.children && option.children.length > 0) {
    activeOptions.value[path.length - 1] = value
  }
  
  // 选择该选项
  handleOptionSelect(value, true)
  
  // 清空搜索
  selectedSearchValue.value = ''
  searchResults.value = []
}

// 事件处理 - 选项点击（展开下级）
const handleOptionClick = (levelIndex: number, option: CascadeOption) => {
  if (option.children && option.children.length > 0) {
    activeOptions.value[levelIndex] = option.value
    
    // 清除后续级别的活跃状态
    Object.keys(activeOptions.value).forEach(key => {
      const keyNum = parseInt(key)
      if (keyNum > levelIndex) {
        delete activeOptions.value[keyNum]
      }
    })
  }
}

// 核心函数 - 处理选项选择
const handleOptionSelect = (value: string, checked: boolean) => {
  console.log(`\n=== 处理选择: ${value}, 选中: ${checked} ===`)
  console.log('操作前选中值:', [...selectedValues.value])

  if (!props.multiple) {
    selectedValues.value = checked ? [value] : []
    emitChange()
    return
  }

  if (checked) {
    // 选中操作
    addSelection(value)
  } else {
    // 取消选中操作
    removeSelection(value)
  }

  console.log('操作后选中值:', [...selectedValues.value])
  emitChange()
}

// 添加选择
const addSelection = (value: string) => {
  const option = findOptionByValue(props.data, value)
  if (!option) return

  // 1. 移除所有子级（如果有）
  const allChildren = getAllChildrenValues(option)
  selectedValues.value = selectedValues.value.filter(v => !allChildren.includes(v))

  // 2. 添加当前项（如果不存在）
  if (!selectedValues.value.includes(value)) {
    selectedValues.value.push(value)
  }

  // 3. 检查是否可以向上合并
  tryMergeUp(value)
}

// 移除选择
const removeSelection = (value: string) => {
  if (selectedValues.value.includes(value)) {
    // 直接移除
    selectedValues.value = selectedValues.value.filter(v => v !== value)
  } else {
    // 可能需要展开父级
    expandParentForRemoval(value)
  }
}

// 尝试向上合并
const tryMergeUp = (value: string) => {
  const parent = getDirectParent(value)
  if (!parent) return

  console.log(`检查是否可以合并到父级: ${parent.value}`)

  // 如果父级已经被选中，无需合并
  if (selectedValues.value.includes(parent.value)) {
    console.log('父级已被选中，无需合并')
    return
  }

  // 检查父级的所有直接子级是否都被选中
  const siblings = getDirectChildren(parent.value)
  const allSiblingsSelected = siblings.every(sibling => 
    selectedValues.value.includes(sibling.value)
  )

  console.log('兄弟节点:', siblings.map(s => s.value))
  console.log('所有兄弟节点都被选中:', allSiblingsSelected)

  if (allSiblingsSelected) {
    // 移除所有兄弟节点，添加父级
    const siblingValues = siblings.map(s => s.value)
    selectedValues.value = selectedValues.value.filter(v => !siblingValues.includes(v))
    selectedValues.value.push(parent.value)
    
    console.log(`成功合并到父级: ${parent.value}`)
    
    // 递归检查是否可以继续向上合并
    tryMergeUp(parent.value)
  }
}

// 为移除操作展开父级
const expandParentForRemoval = (valueToRemove: string) => {
  const path = getOptionPath(valueToRemove)
  if (path.length < 2) return
  
  // 从最顶级开始检查，找到被选中的父级
  for (let i = 0; i < path.length - 1; i++) {
    const parent = path[i]
    const parentValue = parent.value
    
    if (selectedValues.value.includes(parentValue)) {
      console.log(`展开父级 ${parentValue} 以移除 ${valueToRemove}`)
      
      // 移除这个被选中的父级
      selectedValues.value = selectedValues.value.filter(v => v !== parentValue)
      
      // 获取这个父级的所有直接子级
      const directChildren = getDirectChildren(parentValue)
      
      // 找到包含要移除项目的子级路径
      const targetChildPath = path.slice(i + 1)
      
      // 添加所有直接子级，但需要特殊处理包含要移除项目的子级
      directChildren.forEach(child => {
        if (targetChildPath.length > 0 && child.value === targetChildPath[0].value) {
          // 这是包含要移除项目的子级
          if (targetChildPath.length === 1) {
            // 如果要移除的就是这个直接子级，跳过
            return
          } else {
            // 如果要移除的是更深层的子级，需要添加这个子级的其他子级
            const grandChildren = getDirectChildren(child.value)
            grandChildren.forEach(grandChild => {
              if (grandChild.value !== valueToRemove) {
                selectedValues.value.push(grandChild.value)
              }
            })
          }
        } else {
          // 其他子级直接添加
          selectedValues.value.push(child.value)
        }
      })
      
      console.log(`展开后的选中值:`, [...selectedValues.value])
      // 只处理第一个找到的被选中父级
      break
    }
  }
}

// 级别全选
const handleLevelSelectAll = (levelIndex: number, checked: boolean) => {
  const level = cascadeLevels.value[levelIndex]
  if (!level) return

  level.options.forEach(option => {
    handleOptionSelect(option.value, checked)
  })
}

// 移除项目
const handleRemoveItem = (value: string) => {
  removeSelection(value)
  emitChange()
}

// 清空
const handleClear = () => {
  selectedValues.value = []
  emitChange()
}

// 导出
const handleExport = () => {
  emit('export', displayItems.value)
}

// 发送变更事件
const emitChange = () => {
  const value = props.multiple ? selectedValues.value : selectedValues.value[0] || ''
  emit('update:modelValue', value)
  emit('change', value, displayItems.value)
}

// 初始化
const initializeData = () => {
  if (props.modelValue) {
    selectedValues.value = Array.isArray(props.modelValue) 
      ? [...props.modelValue] 
      : [props.modelValue]
  }
}

// 监听器
watch(() => props.modelValue, initializeData, { immediate: true })

onMounted(() => {
  initializeData()
})

// 在 script setup 中，所有顶级变量和函数都会自动暴露给模板
</script>

<style lang="scss" scoped>
@use '@/styles/variables' as *;

.cascade-selector-wrapper {
    width: 100%;

    .external-search-section {
      margin-bottom: $spacing-large;

      .search-select {
        width: 100%;
      }

      .search-option-label {
        font-weight: 500;
        color: $text-dark;
      }

      .search-option-path {
        font-size: $font-size-tiny;
        color: $text-light;
        margin-left: $spacing-small;
      }
    }

    .cascade-selector {
      display: flex;
      height: 400px;
      border: 1px solid $border-color;
      border-radius: $border-radius-xs;
      overflow: hidden;

      .selector-panel {
        flex: 1;
        display: flex;
        flex-direction: column;
        background: $bg-white;

        .cascade-levels {
          display: flex;
          width: 100%;

          .level-panel {
            flex: 1;
            border-right: 1px solid $border-light;
            display: flex;
            flex-direction: column;

            &:last-child {
              border-right: none;
            }

            .level-header {
              padding: 0 $spacing-large;
              background: $bg-light;
              border-bottom: 1px solid $border-light;
              display: flex;
              justify-content: space-between;
              align-items: center;
              height: $menu-item-height;
              box-sizing: border-box;

              .level-title {
                font-weight: 500;
                color: $text-dark;
                line-height: 1.4;
              }

              .select-all-checkbox {
                font-size: $font-size-tiny;
                line-height: 1.4;
              }
            }

            .options-list {
              flex: 1;
              overflow-y: auto;

              .option-item {
                display: flex;
                align-items: center;
                padding: $spacing-small $spacing-large;
                cursor: pointer;
                border-bottom: 1px solid $border-color-app;
                transition: background-color $transition-fast;

                &:hover {
                  background: $bg-hover;
                }

                &.selected {
                  background: $info-bg;
                  color: $color-primary;
                }

                &.active {
                  background: $bg-active;
                  color: $bg-white;
                }

                .option-checkbox,
                .option-radio {
                  margin-right: $spacing-small;
                }

                .option-label {
                  flex: 1;
                  font-size: $font-size-small;
                }

                .arrow-icon {
                  color: $text-placeholder;
                  font-size: $font-size-tiny;
                }
              }
            }
          }
        }
      }

      .selected-panel {
        width: 300px;
        border-left: 1px solid $border-light;
        display: flex;
        flex-direction: column;
        background: $bg-lighter;

        .selected-header {
          padding: 0 $spacing-large;
          background: $bg-light;
          border-bottom: 1px solid $border-light;
          display: flex;
          justify-content: space-between;
          align-items: center;
          height: $menu-item-height;
          box-sizing: border-box;

          .selected-title {
            font-weight: 500;
            color: $text-dark;
            line-height: 1.4;
          }

          .selected-actions {
            display: flex;
            gap: $spacing-small;
            align-items: center;
          }
        }

        .search-box {
          padding: $spacing-small $spacing-large;
          border-bottom: 1px solid $border-light;
          height: $menu-item-height;
          box-sizing: border-box;
          display: flex;
          align-items: center;
        }

        .selected-list {
          flex: 1;
          padding: $spacing-large;
          overflow-y: auto;

          .selected-item {
            display: flex;
            justify-content: space-between;
            align-items: center;
            padding: $spacing-xs $spacing-medium;
            margin-bottom: $spacing-tiny;
            background: $bg-white;
            border: 1px solid $border-lighter;
            border-radius: $border-radius-tiny;
            font-size: $font-size-tiny;

            .selected-item-label {
              flex: 1;
              color: $text-medium;
            }

            .remove-icon {
              color: $text-placeholder;
              cursor: pointer;
              font-size: $font-size-small;
              margin-left: $spacing-small;

              &:hover {
                color: $color-danger;
              }
            }
          }
        }
      }
    }
  }
</style>