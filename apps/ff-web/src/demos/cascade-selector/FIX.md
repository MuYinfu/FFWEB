# 级联选择器交互问题修复说明

## 修复的问题

### 1. 选中父级时子级未显示选中状态
**问题描述**：直接选中北京市时，子级（如东城区、西城区等）在UI上没有显示为选中状态。

**修复方案**：
- 修改了 `isOptionSelected` 函数的逻辑
- 现在会检查是否有父级被选中，如果有，子级也会显示为选中状态
- 保持了数据输出的正确性（只输出父级ID）

### 2. 多级半选状态显示不正确
**问题描述**：选中第三级时，第二级显示半选，但第一级没有显示半选。

**修复方案**：
- 修改了 `isOptionIndeterminate` 函数的逻辑
- 现在会递归检查子级的选中和半选状态
- 确保多级半选状态正确向上传播

## 测试场景

### 测试1：选中父级
1. 直接点击"北京市"的复选框
2. **预期结果**：
   - 北京市显示为选中状态 ✓
   - 所有子级（东城区、西城区等）在UI上也显示为选中状态 ✓
   - 右侧已选区域只显示"北京市" ✓

### 测试2：多级半选状态
1. 先选中"朝阳区"（北京市下的一个区）
2. **预期结果**：
   - 朝阳区显示为选中状态 ✓
   - 北京市显示为半选状态（indeterminate）✓
   - 省份级别也显示为半选状态 ✓

### 测试3：子级全选自动合并
1. 逐个选中北京市下的所有区县
2. **预期结果**：
   - 当最后一个区县被选中时，自动合并为"北京市"
   - 右侧已选区域只显示"北京市"
   - 所有子级在UI上显示为选中状态

## 核心修复代码

### isOptionSelected 函数修复
```javascript
// 检查是否有父级被选中（如果父级被选中，子级也应该显示为选中）
const path = getOptionPath(value)
for (let i = 0; i < path.length - 1; i++) {
  if (selectedValues.value.includes(path[i].value)) {
    return true
  }
}
```

### isOptionIndeterminate 函数修复
```javascript
// 递归检查是否有子级被选中或半选中但不是全部选中
const hasSelectedOrIndeterminateChildren = option.children.some(child => 
  isOptionSelected(child.value) || isOptionIndeterminate(child.value)
)
```

## 验证方法

1. 启动开发服务器
2. 访问 `/component-demo/cascade-selector` 路由
3. 按照上述测试场景进行验证
4. 观察UI状态变化和右侧已选区域的数据输出

修复后的组件应该能够正确处理所有级联选择的交互逻辑，包括选中状态的显示和半选状态的传播。