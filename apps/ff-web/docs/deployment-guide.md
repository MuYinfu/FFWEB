# 部署指南

## 问题诊断与解决

### 主要问题
打包后部署到服务器上页面报错，主要原因包括：

1. **路径配置不匹配**：
   - 路由器配置与构建配置不一致
   - 静态资源路径与路由路径不匹配

2. **API 请求路径错误**：
   - HTTP 请求 baseURL 配置不正确
   - 缺少环境变量配置
   - 生产环境与开发环境配置混淆

### 已修复的问题

✅ **环境变量配置**
- 创建 `.env` 和 `.env.production` 文件
- 配置不同环境的 API 基础路径和应用基础路径
- 添加 TypeScript 类型定义

✅ **动态路径配置**
- 修改 `vite.config.ts` 根据构建模式动态设置 `base` 路径
- 修改路由器配置使用环境变量
- 修改 HTTP 请求配置使用环境变量

## 部署配置

### 1. 环境变量配置

#### 开发环境 (`.env`)
```env
VITE_API_BASE_URL=http://localhost:8080
VITE_APP_BASE_PATH=/
```

#### 生产环境 (`.env.production`)
```env
VITE_API_BASE_URL=http://101.200.230.25:8080
VITE_APP_BASE_PATH=/ff-web/
```

### 2. 构建配置
```typescript
// vite.config.ts
export default defineConfig(({ mode }) => ({
  base: mode === 'production' ? '/ff-web/' : '/', // 根据环境动态设置
  // ... 其他配置
}));
```

### 3. 路由配置
```typescript
// src/router/index.ts
const router = createRouter({
  history: createWebHistory(import.meta.env.VITE_APP_BASE_PATH || '/'), // 使用环境变量
  // ... 路由配置
});
```

### 4. HTTP 请求配置
```typescript
// src/utils/http.ts
const http = createRequest({
  baseURL: import.meta.env.VITE_API_BASE_URL || '/', // 使用环境变量
  // ... 其他配置
});
```

### 5. 服务器配置

#### Nginx 配置示例
```nginx
server {
    listen 80;
    server_name your-domain.com;
    
    # 静态资源
    location /ff-web/ {
        alias /path/to/your/dist/;
        try_files $uri $uri/ /ff-web/index.html;
        
        # 静态资源缓存
        location ~* \.(js|css|png|jpg|jpeg|gif|ico|svg)$ {
            expires 1y;
            add_header Cache-Control "public, immutable";
        }
    }
    
    # API 代理
    location /api/ {
        proxy_pass http://101.200.230.25:8080;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}
```

#### Apache 配置示例
```apache
<VirtualHost *:80>
    ServerName your-domain.com
    DocumentRoot /path/to/your/dist
    
    # 处理 Vue Router 的 history 模式
    <Directory "/path/to/your/dist">
        RewriteEngine On
        RewriteBase /ff-web/
        RewriteRule ^index\.html$ - [L]
        RewriteCond %{REQUEST_FILENAME} !-f
        RewriteCond %{REQUEST_FILENAME} !-d
        RewriteRule . /ff-web/index.html [L]
    </Directory>
    
    # API 代理
    ProxyPass /api/ http://101.200.230.25:8080/
    ProxyPassReverse /api/ http://101.200.230.25:8080/
</VirtualHost>
```

## 构建与部署流程

### 1. 本地构建
```bash
# 安装依赖
pnpm install

# 构建项目
pnpm run build
```

### 2. 部署到服务器
```bash
# 将 dist 目录上传到服务器
scp -r dist/* user@server:/path/to/web/root/ff-web/

# 或使用 rsync
rsync -av dist/ user@server:/path/to/web/root/ff-web/
```

### 3. 验证部署
- 访问 `http://your-domain.com/ff-web/`
- 检查静态资源是否正常加载
- 测试路由跳转功能
- 验证 API 请求是否正常

## 常见问题与解决方案

### 1. 静态资源 404 错误
**原因**：`base` 配置与实际部署路径不匹配
**解决**：确保 `vite.config.ts` 中的 `base` 配置与服务器部署路径一致

### 2. 路由刷新 404 错误
**原因**：服务器未正确配置 SPA 回退
**解决**：配置服务器将所有路由请求回退到 `index.html`

### 3. API 请求跨域错误
**原因**：生产环境未配置 API 代理
**解决**：在服务器配置中添加 API 代理规则

### 4. 动态导入失败
**原因**：代码分割的 chunk 文件路径错误
**解决**：确保 `base` 配置正确，检查 `manualChunks` 配置

## 性能优化建议

### 1. 启用 Gzip 压缩
```nginx
gzip on;
gzip_types text/plain text/css application/json application/javascript text/xml application/xml application/xml+rss text/javascript;
```

### 2. 设置缓存策略
- HTML 文件：不缓存或短期缓存
- JS/CSS 文件：长期缓存（带版本号）
- 图片资源：长期缓存

### 3. 使用 CDN
- 将静态资源部署到 CDN
- 修改 `vite.config.ts` 中的 `base` 为 CDN 地址

## 监控与日志

### 1. 错误监控
- 集成前端错误监控服务（如 Sentry）
- 监控路由加载失败
- 监控 API 请求错误

### 2. 性能监控
- 监控页面加载时间
- 监控代码分割效果
- 监控资源加载性能

### 3. 服务器日志
- 监控 Nginx/Apache 访问日志
- 关注 404 错误和异常请求
- 定期检查错误日志