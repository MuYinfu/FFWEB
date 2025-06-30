# CreateAppDrawer 新建应用组件

这是一个用于创建新应用的抽屉组件，支持iOS和Android两种平台的应用创建。

## 功能特性

### 基础功能
- 🌍 **国家地区选择**：支持中国和海外地区（当前中国置灰，默认选择海外）
- 🖼️ **应用图标上传**：支持JPEG、PNG、JPG格式，最大500K
- 📝 **应用信息填写**：应用名称、应用类型等基础信息
- 📱 **多平台支持**：iOS和Android平台

### iOS平台功能
- **App Store已上架**：需要提供AppStore URL、货币类型、时区
- **App Store待批准/未发布**：需要提供国家、App ID、货币类型、时区

### Android平台功能
- **Google Play已上架**：需要提供GooglePlay URL、货币类型、时区
- **Google Play待批准/未发布**：需要提供安卓包名、货币类型、时区
- **三方应用商店上架**：需要提供安卓包名、渠道名称、App URL、货币类型、时区

### 数据验证
- ✅ **实时验证**：应用名称、URL、包名等重复性检查
- ✅ **格式验证**：URL格式、包名格式、App ID格式等
- ✅ **错误提示**：详细的错误信息提示

## 使用方法

### 1. 导入组件

```vue
<script setup lang="ts">
import CreateAppDrawer from './components/CreateAppDrawer.vue';
</script>
```

### 2. 在模板中使用

```vue
<template>
  <!-- 触发按钮 -->
  <el-button type="primary" @click="openCreateAppDrawer">
    新建应用
  </el-button>

  <!-- 新建应用抽屉 -->
  <CreateAppDrawer
    v-model="createAppDrawerVisible"
    @success="handleCreateAppSuccess"
  />
</template>
```

### 3. 添加响应式数据和方法

```vue
<script setup lang="ts">
const createAppDrawerVisible = ref(false);

// 打开新建应用抽屉
const openCreateAppDrawer = () => {
  createAppDrawerVisible.value = true;
};

// 处理创建应用成功
const handleCreateAppSuccess = (appData: any) => {
  ElMessage.success(`应用 "${appData.appName}" 创建成功`);
  // 可以在这里刷新应用列表或执行其他操作
};
</script>
```

## Props

| 属性名 | 类型 | 默认值 | 说明 |
|--------|------|--------|------|
| modelValue | boolean | false | 控制抽屉的显示/隐藏 |

## Events

| 事件名 | 参数 | 说明 |
|--------|------|------|
| update:modelValue | value: boolean | 抽屉显示状态变化时触发 |
| success | data: object | 应用创建成功时触发，返回创建的应用数据 |

## 表单字段说明

### 通用字段
- `region`: 国家地区（china/overseas）
- `icon`: 应用图标（base64字符串）
- `appName`: 应用名称（最多50字符）
- `appType`: 应用类型（游戏、阅读、娱乐影音等）
- `os`: 操作系统（ios/android）
- `currency`: 货币类型
- `timezone`: 时区

### iOS特有字段
- `iosStatus`: iOS上架状态（published/pending）
- `appStoreUrl`: AppStore URL（已上架时）
- `country`: 国家（待发布时）
- `appId`: App ID（待发布时）

### Android特有字段
- `androidStatus`: Android上架状态（googleplay-published/googleplay-pending/thirdparty）
- `googlePlayUrl`: GooglePlay URL（Google Play已上架时）
- `packageName`: 安卓包名
- `channelName`: 渠道名称（三方应用商店时）
- `appUrl`: App URL（三方应用商店时）

## 验证规则

### URL验证
- **AppStore URL**: `https://apps.apple.com/国家/app/app名称/id10位数字`
- **GooglePlay URL**: `https://play.google.com/store/apps/details?id=包名&hl=国家`
- **App URL**: `https://其他`

### App ID验证
- 格式：数字，10位，首位非1或者0
- 示例：`2345678901`

### 包名验证
- 格式：`com.publisher.name`
- 示例：`com.example.myapp`

## 样式定制

组件使用了项目的全局样式变量和混入，支持响应式设计：

- 桌面端：600px宽度抽屉
- 移动端：全屏显示
- 支持深色模式（如果项目配置了）

## 注意事项

1. **图片上传**：当前为模拟上传，实际项目中需要集成真实的文件上传服务
2. **API集成**：组件中的验证逻辑使用了模拟数据，实际使用时需要替换为真实的API调用
3. **错误处理**：建议在实际项目中添加更完善的错误处理和用户反馈
4. **国际化**：如需支持多语言，可以使用项目的国际化方案

## 扩展建议

1. **添加更多应用类型**：根据业务需求扩展应用类型选项
2. **增强图片处理**：添加图片裁剪、压缩等功能
3. **批量操作**：支持批量创建应用
4. **模板功能**：支持应用模板，快速创建相似应用
5. **草稿保存**：支持表单数据的临时保存