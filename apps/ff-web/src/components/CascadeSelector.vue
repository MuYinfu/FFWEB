<template>
  <div class="cascade-selector">
    <!-- 左侧选择区 -->
    <div class="selector-panel">
      <!-- 级联选择面板 -->
      <div class="cascade-levels">
        <div 
          v-for="(level, levelIndex) in cascadeLevels" 
          :key="levelIndex"
          class="level-panel"
        >
          <!-- 级别标题 -->
          <div class="level-header">
            <span class="level-title">{{ level.title }}</span>
            <!-- 全选选项（仅多选模式显示） -->
            <el-checkbox
              v-if="multiple && level.options.length > 0"
              :model-value="isLevelAllSelected(levelIndex)"
              :indeterminate="isLevelIndeterminate(levelIndex)"
              @change="(val) => handleLevelSelectAll(levelIndex, !!val)"
              class="select-all-checkbox"
            >
              全选
            </el-checkbox>
          </div>
          
          <!-- 选项列表 -->
          <div class="options-list">
            <div
              v-for="option in level.options"
              :key="option.value"
              class="option-item"
              :class="{ 
                'has-children': option.children && option.children.length > 0,
                'selected': isOptionSelected(option.value),
                'active': activeOptions[levelIndex] === option.value
              }"
              @click="handleOptionClick(levelIndex, option)"
            >
              <!-- 选择框（多选模式） -->
              <el-checkbox
                v-if="multiple"
                :model-value="isOptionSelected(option.value)"
                :indeterminate="isOptionIndeterminate(option.value)"
                @change="(val) => handleOptionSelect(option.value, !!val)"
                @click.stop
                class="option-checkbox"
              />
              
              <!-- 单选框（单选模式） -->
              <el-radio
                v-else
                :model-value="selectedValues[0]"
                :label="option.value"
                @change="handleOptionSelect(option.value, true)"
                @click.stop
                class="option-radio"
              />
              
              <!-- 选项标签 -->
              <span class="option-label">{{ option.label }}</span>
              
              <!-- 箭头图标（有子级时显示） -->
              <el-icon 
                v-if="option.children && option.children.length > 0"
                class="arrow-icon"
              >
                <ArrowRight />
              </el-icon>
            </div>
          </div>
        </div>
      </div>
    </div>

    <!-- 右侧已选区 -->
    <div class="selected-panel">
      <div class="selected-header">
        <span class="selected-title">已选</span>
        <div class="selected-actions">
          <el-button 
            type="primary" 
            text 
            @click="handleExport"
            :disabled="selectedItems.length === 0"
          >
            导出
          </el-button>
          <el-button 
            type="primary" 
            text 
            @click="handleClear"
            :disabled="selectedItems.length === 0"
          >
            清空
          </el-button>
        </div>
      </div>

      <!-- 搜索框 -->
      <div class="search-box">
        <el-input
          v-model="searchKeyword"
          placeholder="请输入省/市/区县搜索..."
          :prefix-icon="Search"
          clearable
        />
      </div>

      <!-- 已选项列表 -->
      <div class="selected-list">
        <div
          v-for="item in filteredSelectedItems"
          :key="item.value"
          class="selected-item"
        >
          <span class="selected-item-label">{{ item.label }}</span>
          <el-icon 
            class="remove-icon"
            @click="handleRemoveItem(item.value)"
          >
            <Close />
          </el-icon>
        </div>
        
        <!-- 空状态 -->
        <div v-if="filteredSelectedItems.length === 0" class="empty-state">
          <span v-if="selectedItems.length === 0">暂无选择</span>
          <span v-else>无匹配结果</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script setup lang="ts">
import { ref, computed, watch, onMounted } from 'vue'
import { ElCheckbox, ElRadio, ElButton, ElInput, ElIcon } from 'element-plus'
import { ArrowRight, Search, Close } from '@element-plus/icons-vue'

// 接口定义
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

// 组件属性
interface Props {
  data: CascadeOption[]
  multiple?: boolean
  modelValue?: string | string[]
}

const props = withDefaults(defineProps<Props>(), {
  multiple: true,
  modelValue: () => []
})

// 事件定义
const emit = defineEmits<{
  'update:modelValue': [value: string | string[]]
  'change': [value: string | string[], selectedItems: SelectedItem[]]
  'export': [selectedItems: SelectedItem[]]
}>()

// 响应式数据
const selectedValues = ref<string[]>([])
const activeOptions = ref<Record<number, string>>({})
const searchKeyword = ref('')
const selectedItems = ref<SelectedItem[]>([])

// 计算属性
const cascadeLevels = computed<CascadeLevel[]>(() => {
  const levels: CascadeLevel[] = [
    { title: '省份', options: props.data }
  ]

  // 根据当前选中的路径构建后续级别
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

const filteredSelectedItems = computed(() => {
  if (!searchKeyword.value) return selectedItems.value
  
  return selectedItems.value.filter(item =>
    item.label.toLowerCase().includes(searchKeyword.value.toLowerCase())
  )
})

// 工具函数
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

// 选中状态检查
const isOptionSelected = (value: string): boolean => {
  const option = findOptionByValue(props.data, value)
  if (!option) return false
  
  // 直接检查该值是否在选中列表中
  if (selectedValues.value.includes(value)) {
    return true
  }
  
  // 检查是否有父级被选中（如果父级被选中，子级也应该显示为选中）
  const path = getOptionPath(value)
  for (let i = 0; i < path.length - 1; i++) {
    if (selectedValues.value.includes(path[i].value)) {
      return true
    }
  }
  
  // 如果是父级节点，检查是否所有子级都被选中（用于显示选中状态）
  if (option.children && option.children.length > 0) {
    const allChildrenSelected = option.children.every(child => 
      isOptionSelected(child.value)
    )
    return allChildrenSelected
  }
  
  return false
}

const isOptionIndeterminate = (value: string): boolean => {
  const option = findOptionByValue(props.data, value)
  if (!option?.children || option.children.length === 0) {
    return false
  }
  
  // 如果父级本身被选中，不显示半选状态
  if (selectedValues.value.includes(value)) {
    return false
  }
  
  // 检查是否有父级被选中（如果有父级被选中，不显示半选状态）
  const path = getOptionPath(value)
  for (let i = 0; i < path.length - 1; i++) {
    if (selectedValues.value.includes(path[i].value)) {
      return false
    }
  }
  
  // 递归检查是否有子级被选中或半选中但不是全部选中
  const hasSelectedOrIndeterminateChildren = option.children.some(child => 
    isOptionSelected(child.value) || isOptionIndeterminate(child.value)
  )
  const allChildrenSelected = option.children.every(child => 
    isOptionSelected(child.value)
  )
  
  return hasSelectedOrIndeterminateChildren && !allChildrenSelected
}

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

// 事件处理
const handleOptionClick = (levelIndex: number, option: CascadeOption) => {
  // 设置活跃选项以展开下一级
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

const handleOptionSelect = (value: string, checked: boolean) => {
  if (!props.multiple) {
    // 单选模式
    selectedValues.value = checked ? [value] : []
  } else {
    // 多选模式
    const option = findOptionByValue(props.data, value)
    if (!option) return

    if (checked) {
      // 选中逻辑
      if (option.children && option.children.length > 0) {
        // 选中父级：移除所有子级，只添加父级
        const childrenValues = getAllChildrenValues(option)
        selectedValues.value = selectedValues.value.filter(v => !childrenValues.includes(v))
        if (!selectedValues.value.includes(value)) {
          selectedValues.value.push(value)
        }
      } else {
        // 选中子级：添加子级，检查是否需要合并为父级
        if (!selectedValues.value.includes(value)) {
          selectedValues.value.push(value)
        }
        checkAndMergeToParent(value)
      }
    } else {
      // 取消选中逻辑
      if (selectedValues.value.includes(value)) {
        // 如果取消的是父级，直接移除
        selectedValues.value = selectedValues.value.filter(v => v !== value)
      } else {
        // 如果取消的是子级，需要将父级展开为剩余子级
        checkAndExpandParentToChildren(value)
      }
    }
  }

  updateSelectedItems()
  emitChange()
}

const handleLevelSelectAll = (levelIndex: number, checked: boolean) => {
  const level = cascadeLevels.value[levelIndex]
  if (!level) return

  level.options.forEach(option => {
    handleOptionSelect(option.value, checked)
  })
}

const handleRemoveItem = (value: string) => {
  const option = findOptionByValue(props.data, value)
  if (!option) return

  // 移除该项及其所有子级
  const childrenValues = getAllChildrenValues(option)
  selectedValues.value = selectedValues.value.filter(v => 
    v !== value && !childrenValues.includes(v)
  )

  updateSelectedItems()
  emitChange()
}

const handleClear = () => {
  selectedValues.value = []
  updateSelectedItems()
  emitChange()
}

const handleExport = () => {
  emit('export', selectedItems.value)
}

// 辅助函数
const checkAndMergeToParent = (childValue: string) => {
  const path = getOptionPath(childValue)
  if (path.length < 2) return

  const parent = path[path.length - 2]
  if (!parent.children) return

  // 检查是否所有子级都被选中
  const allChildrenSelected = parent.children.every(child => 
    selectedValues.value.includes(child.value)
  )

  if (allChildrenSelected) {
    // 移除所有子级，添加父级
    const childrenValues = parent.children.map(child => child.value)
    selectedValues.value = selectedValues.value.filter(v => !childrenValues.includes(v))
    selectedValues.value.push(parent.value)
  }
}

const checkAndExpandParentToChildren = (childValue: string) => {
  const path = getOptionPath(childValue)
  if (path.length < 2) return

  const parent = path[path.length - 2]
  if (!parent.children) return

  // 如果父级被选中，需要展开为剩余子级
  if (selectedValues.value.includes(parent.value)) {
    selectedValues.value = selectedValues.value.filter(v => v !== parent.value)
    const remainingChildren = parent.children
      .filter(child => child.value !== childValue)
      .map(child => child.value)
    selectedValues.value.push(...remainingChildren)
  }
}

const updateSelectedItems = () => {
  selectedItems.value = selectedValues.value.map(value => {
    const option = findOptionByValue(props.data, value)
    const path = getOptionPath(value)
    return {
      label: option?.label || value,
      value: value,
      level: path.length - 1
    }
  }).filter(item => {
    // 过滤掉有父级被选中的项目
    const path = getOptionPath(item.value)
    for (let i = 0; i < path.length - 1; i++) {
      if (selectedValues.value.includes(path[i].value)) {
        return false
      }
    }
    return true
  })
}

const emitChange = () => {
  const value = props.multiple ? selectedValues.value : selectedValues.value[0] || ''
  emit('update:modelValue', value)
  emit('change', value, selectedItems.value)
}

// 初始化
const initializeData = () => {
  if (props.modelValue) {
    selectedValues.value = Array.isArray(props.modelValue) 
      ? [...props.modelValue] 
      : [props.modelValue]
  }
  updateSelectedItems()
}

// 监听器
watch(() => props.modelValue, initializeData, { immediate: true })

onMounted(() => {
  initializeData()
})
</script>

<style scoped>
.cascade-selector {
  display: flex;
  height: 400px;
  border: 1px solid #dcdfe6;
  border-radius: 4px;
  overflow: hidden;
}

.selector-panel {
  flex: 1;
  display: flex;
  background: #fff;
}

.cascade-levels {
  display: flex;
  width: 100%;
}

.level-panel {
  flex: 1;
  border-right: 1px solid #ebeef5;
  display: flex;
  flex-direction: column;
}

.level-panel:last-child {
  border-right: none;
}

.level-header {
  padding: 0 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 48px;
  box-sizing: border-box;
}

.level-title {
  font-weight: 500;
  color: #303133;
  line-height: 1.4;
}

.select-all-checkbox {
  font-size: 12px;
  line-height: 1.4;
}

.options-list {
  flex: 1;
  overflow-y: auto;
}

.option-item {
  display: flex;
  align-items: center;
  padding: 8px 16px;
  cursor: pointer;
  border-bottom: 1px solid #f0f0f0;
  transition: background-color 0.2s;
}

.option-item:hover {
  background: #f5f7fa;
}

.option-item.selected {
  background: #ecf5ff;
  color: #409eff;
}

.option-item.active {
  background: #e6f7ff;
}

.option-checkbox,
.option-radio {
  margin-right: 8px;
}

.option-label {
  flex: 1;
  font-size: 14px;
}

.arrow-icon {
  color: #c0c4cc;
  font-size: 12px;
}

.selected-panel {
  width: 300px;
  border-left: 1px solid #ebeef5;
  display: flex;
  flex-direction: column;
  background: #fafafa;
}

.selected-header {
  padding: 0 16px;
  background: #f5f7fa;
  border-bottom: 1px solid #ebeef5;
  display: flex;
  justify-content: space-between;
  align-items: center;
  height: 48px;
  box-sizing: border-box;
}

.selected-title {
  font-weight: 500;
  color: #303133;
  line-height: 1.4;
}

.selected-actions {
  display: flex;
  gap: 8px;
  align-items: center;
}

.search-box {
  padding: 8px 16px;
  border-bottom: 1px solid #ebeef5;
  height: 48px;
  box-sizing: border-box;
  display: flex;
  align-items: center;
}

.selected-list {
  flex: 1;
  padding: 16px;
  overflow-y: auto;
}

.selected-item {
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: 6px 12px;
  margin-bottom: 4px;
  background: #fff;
  border: 1px solid #e4e7ed;
  border-radius: 4px;
  font-size: 12px;
}

.selected-item-label {
  flex: 1;
  color: #606266;
}

.remove-icon {
  color: #c0c4cc;
  cursor: pointer;
  font-size: 14px;
  margin-left: 8px;
}

.remove-icon:hover {
  color: #f56c6c;
}

.empty-state {
  text-align: center;
  color: #909399;
  font-size: 12px;
  padding: 20px;
}
</style>