# 路由懒加载优化指南

## 概述

本项目实现了智能的路由懒加载优化策略，通过代码分割、预加载和错误处理来提升应用性能和用户体验。

## 主要特性

### 1. 智能分包策略

通过 Vite 配置实现按功能模块分包：

- **vendor-vue**: Vue 核心库
- **vendor-element**: Element Plus 组件库
- **auth**: 认证相关页面（登录、注册、重置密码）
- **management**: 管理相关页面（应用管理、SDK管理、团队管理）
- **profile**: 个人中心相关页面
- **analytics**: 数据分析相关页面

### 2. 路由懒加载函数

```typescript
const lazyLoad = (componentPath: string, chunkName?: string) => {
  return () => {
    const importPromise = chunkName 
      ? import(/* webpackChunkName: "[request]" */ `../views/${componentPath}`)
      : import(`../views/${componentPath}`);
    
    return importPromise.catch(error => {
      // 错误处理逻辑
    });
  };
};
```

### 3. 智能预加载策略

#### 基于优先级的预加载
- **高优先级**: 核心业务页面（应用管理）
- **中优先级**: 常用功能页面（个人中心）
- **低优先级**: 次要功能页面（团队管理）

#### 基于用户行为的预加载
- **鼠标悬停预加载**: 用户悬停在链接上时预加载对应页面
- **空闲时间预加载**: 利用浏览器空闲时间预加载重要页面
- **网络状态感知**: 只在良好网络条件下进行预加载

### 4. 错误处理机制

- 组件加载失败时显示友好的错误页面
- 提供重试和返回首页功能
- 错误日志记录便于调试

## 使用方法

### 添加新路由

```typescript
{
  path: '/new-page',
  name: 'NewPage',
  component: lazyLoad('new-page/index.vue', 'new-module'),
}
```

### 配置预加载

```typescript
routePreloader.addToQueue([
  { 
    path: 'new-page/index.vue', 
    config: { 
      priority: 'medium', 
      delay: 1500,
      condition: () => someCondition()
    } 
  }
]);
```

### 手动预加载

```typescript
// 立即预加载
routePreloader.preloadRoute('app-management/index.vue');

// 条件预加载
if (userIsVip) {
  routePreloader.preloadRoute('premium-features/index.vue');
}
```

## 性能优化建议

### 1. 分包策略

- 将相关功能的组件打包到同一个 chunk
- 避免过度分割导致 HTTP 请求过多
- 控制每个 chunk 的大小在合理范围内（建议 100KB - 500KB）

### 2. 预加载时机

- 在用户可能访问的页面上设置预加载
- 避免在移动设备或慢网络下过度预加载
- 使用 `requestIdleCallback` 在空闲时间预加载

### 3. 缓存策略

- 利用浏览器缓存减少重复加载
- 设置合适的缓存头
- 使用版本号或哈希值进行缓存控制

## 监控和调试

### 1. 性能监控

```typescript
// 监控组件加载时间
const startTime = performance.now();
import('./component.vue').then(() => {
  const loadTime = performance.now() - startTime;
  console.log(`组件加载时间: ${loadTime}ms`);
});
```

### 2. 网络状态检测

```typescript
if ('connection' in navigator) {
  const connection = (navigator as any).connection;
  console.log('网络类型:', connection.effectiveType);
  console.log('省流模式:', connection.saveData);
}
```

### 3. 错误追踪

- 所有加载错误都会被记录到控制台
- 可以集成错误监控服务（如 Sentry）
- 提供用户友好的错误提示

## 最佳实践

1. **合理分包**: 按功能模块而非文件大小分包
2. **渐进式预加载**: 优先加载核心功能，逐步预加载次要功能
3. **网络感知**: 根据网络状况调整预加载策略
4. **用户体验**: 提供加载状态和错误处理
5. **性能监控**: 定期检查分包效果和加载性能

## 配置文件说明

### Vite 配置 (`vite.config.ts`)

```typescript
build: {
  rollupOptions: {
    output: {
      manualChunks: {
        // 分包配置
      }
    }
  }
}
```

### 路由配置 (`router/index.ts`)

- 使用 `lazyLoad` 函数包装所有路由组件
- 配置预加载策略
- 设置错误处理

### 预加载工具 (`utils/route-preloader.ts`)

- 提供智能预加载功能
- 支持优先级和条件控制
- 网络状态感知

通过这些优化，应用的首屏加载时间可以显著减少，用户体验得到明显提升。