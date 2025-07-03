# 认证系统使用指南

本文档介绍如何在 ff-web 应用中使用新的认证系统。

## 功能特性

- ✅ 统一的认证状态管理
- ✅ 自动token过期检测和刷新
- ✅ 记住登录状态（Cookie存储）
- ✅ 权限和角色管理
- ✅ 响应式认证状态
- ✅ 自动添加认证头的HTTP请求
- ✅ 路由守卫保护
- ✅ 类型安全

## 基础使用

### 1. 在组件中使用认证状态

```vue
<template>
  <div>
    <div v-if="isAuthenticated">
      <h1>欢迎，{{ userName }}！</h1>
      <p>邮箱：{{ userEmail }}</p>
      <el-button @click="handleLogout">退出登录</el-button>
    </div>
    <div v-else>
      <el-button @click="goToLogin">去登录</el-button>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables';
import { useRouter } from 'vue-router';

const router = useRouter();
const {
  isAuthenticated,
  userName,
  userEmail,
  logout
} = useAuth();

const handleLogout = async () => {
  await logout();
};

const goToLogin = () => {
  router.push('/login');
};
</script>
```

### 2. 登录处理

```typescript
import { useAuth } from '@/composables';
import { authApi } from '@/api';

const { login } = useAuth();

// 登录函数
const handleLogin = async (email: string, password: string, remember = false) => {
  try {
    // 调用登录API
    const loginResponse = await authApi.login({ email, password });
    
    // 使用认证系统登录
    const success = await login(loginResponse, remember);
    
    if (success) {
      console.log('登录成功');
      // 跳转到首页或重定向页面
    }
  } catch (error) {
    console.error('登录失败:', error);
  }
};
```

### 3. 权限检查

```vue
<template>
  <div>
    <!-- 基于权限显示内容 -->
    <el-button v-if="hasPermission('user:create')" @click="createUser">
      创建用户
    </el-button>
    
    <!-- 基于角色显示内容 -->
    <div v-if="hasRole('admin')">
      <h2>管理员面板</h2>
    </div>
    
    <!-- 检查多个权限 -->
    <div v-if="hasAllPermissions(['user:read', 'user:write'])">
      <h3>用户管理</h3>
    </div>
  </div>
</template>

<script setup lang="ts">
import { useAuth } from '@/composables';

const {
  hasPermission,
  hasRole,
  hasAllPermissions,
  hasAnyPermission
} = useAuth();

const createUser = () => {
  console.log('创建用户');
};
</script>
```

### 4. API请求（自动添加认证头）

使用自定义http实例进行API请求，自动处理认证：

```typescript
import http from '@/utils/http';

// API请求会自动添加认证头
const data = await http.get('/protected-endpoint');

// 如果token过期，会自动处理登录状态清除和重定向
```

```typescript
import http from '@/utils/http';

// GET请求
const getUsers = async () => {
  try {
    const response = await http.get('/users');
    return response.data;
  } catch (error) {
    console.error('获取用户列表失败:', error);
  }
};

// POST请求
const createUser = async (userData: any) => {
  try {
    const response = await http.post('/users', userData);
    return response.data;
  } catch (error) {
    console.error('创建用户失败:', error);
  }
};
```

### 5. 路由守卫（已自动配置）

路由守卫已在 `src/router/index.ts` 中配置，会自动：

- 检查用户登录状态
- 未登录用户访问受保护页面时重定向到登录页
- 已登录用户访问登录页时重定向到应用首页
- 检查token过期状态

## 高级功能

### 1. Token自动刷新

```typescript
import { useAuth } from '@/composables';
import { authApi } from '@/api';

const { refreshToken, isTokenExpiringSoon } = useAuth();

// 检查并刷新token
const checkAndRefreshToken = async () => {
  if (isTokenExpiringSoon.value) {
    try {
      await refreshToken();
      console.log('Token刷新成功');
    } catch (error) {
      console.error('Token刷新失败:', error);
      // 刷新失败，需要重新登录
    }
  }
};

// 可以在应用中定期调用
setInterval(checkAndRefreshToken, 5 * 60 * 1000); // 每5分钟检查一次
```

### 2. 记住登录状态

```typescript
// 登录时启用记住功能
const loginWithRemember = async (email: string, password: string) => {
  const loginResponse = await authApi.login({ email, password });
  
  // 第二个参数为true表示记住登录状态
  await login(loginResponse, true);
};
```

### 3. 用户信息更新

```typescript
import { useAuth } from '@/composables';
import { authApi } from '@/api';

const { updateUser } = useAuth();

// 更新用户信息
const updateProfile = async (updates: Partial<UserInfo>) => {
  try {
    // 调用API更新
    const updatedUser = await authApi.updateProfile(updates);
    
    // 更新本地状态
    updateUser(updatedUser);
    
    console.log('用户信息更新成功');
  } catch (error) {
    console.error('更新用户信息失败:', error);
  }
};
```

### 4. 自定义权限指令

```typescript
// 创建权限指令
import { App, Directive } from 'vue';
import { authManager } from '@/utils/auth';

const permissionDirective: Directive = {
  mounted(el, binding) {
    const permission = binding.value;
    if (!authManager.hasPermission(permission)) {
      el.style.display = 'none';
    }
  },
  updated(el, binding) {
    const permission = binding.value;
    if (!authManager.hasPermission(permission)) {
      el.style.display = 'none';
    } else {
      el.style.display = '';
    }
  }
};

// 在main.ts中注册
app.directive('permission', permissionDirective);
```

使用权限指令：

```vue
<template>
  <div>
    <!-- 只有拥有指定权限的用户才能看到这个按钮 -->
    <el-button v-permission="'user:delete'" @click="deleteUser">
      删除用户
    </el-button>
  </div>
</template>
```

## 配置说明

### 环境变量

在 `.env` 文件中配置API基础URL：

```env
VITE_API_BASE_URL=https://api.example.com
```

### 缓存配置

认证系统使用 `@ai/cache` 包进行数据存储，支持：

- **localStorage**: 持久化存储token和用户信息
- **sessionStorage**: 会话级存储
- **Cookie**: 记住登录状态

### 类型定义

```typescript
// 用户信息接口
interface UserInfo {
  id: string | number;
  username: string;
  email?: string;
  avatar?: string;
  roles?: string[];
  permissions?: string[];
}

// 登录响应接口
interface LoginResponse {
  token: string;
  refreshToken?: string;
  user: UserInfo;
  expiresIn?: number;
}
```

## 最佳实践

1. **统一使用 `useAuth` 组合式函数**：避免直接操作 `authManager`
2. **合理设置token过期时间**：平衡安全性和用户体验
3. **实现自动刷新机制**：减少用户重新登录的频率
4. **权限检查前置**：在路由和组件级别进行权限验证
5. **错误处理**：妥善处理认证失败和网络错误
6. **安全存储**：敏感信息使用加密存储

## 故障排除

### 常见问题

1. **登录后页面没有更新**
   - 检查是否正确使用了 `useAuth` 组合式函数
   - 确认组件中使用了响应式数据

2. **API请求没有携带认证头**
   - 确认使用了 `@/utils/request` 中的请求方法
   - 检查token是否正确存储

3. **路由守卫不生效**
   - 检查路由配置是否正确
   - 确认认证状态初始化是否完成

4. **权限检查失败**
   - 验证用户信息中是否包含正确的权限数据
   - 检查权限字符串是否匹配

### 调试技巧

```typescript
// 在浏览器控制台中检查认证状态
console.log('登录状态:', authManager.isLoggedIn());
console.log('用户信息:', authManager.getUserInfo());
console.log('Token:', authManager.getToken());
console.log('登录时间:', new Date(authManager.getLoginTime() || 0));
```

## 总结

新的认证系统提供了完整的登录状态管理功能，包括：

- 🔐 安全的token管理
- 👤 用户信息存储
- 🔄 自动状态同步
- 🛡️ 权限控制
- 📱 响应式状态
- 🚀 开箱即用的API集成

通过合理使用这些功能，可以构建安全、高效的用户认证体验。