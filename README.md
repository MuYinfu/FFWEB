# AI广告管理平台

一个基于Vue 3 + TypeScript的现代化广告管理平台，采用Monorepo架构，提供完整的广告投放、管理和数据分析解决方案。

## 📋 项目概述

本项目是一个企业级的广告管理系统，主要服务于移动应用的广告投放和管理需求。系统支持多地区（中国/海外）的广告业务，提供从应用管理、广告配置到数据分析的全流程解决方案。

## 🚀 主要功能

### 核心功能模块

#### 1. 应用管理 (App Management)
- **应用注册与配置**：支持移动应用的注册、配置和管理
- **SDK管理**：提供SDK集成和配置管理
- **广告样式编辑器**：可视化的广告样式配置工具
- **多地区支持**：支持中国和海外地区的应用管理

#### 2. 品牌广告 (Brand Advertising)
- **品牌配置管理**：品牌广告的创建和配置
- **广告列表管理**：广告素材的上传、编辑和管理
- **广告投放配置**：定向投放和预算管理

#### 3. 数据分析 (Data Analysis)
- **转化漏斗分析**：用户转化路径分析
- **增长分析**：用户增长趋势和指标分析
- **用户行为分析**：用户行为数据统计和分析

#### 4. 系统管理 (System Management)
- **用户认证**：登录、注册、密码重置
- **团队管理**：多用户协作和权限管理
- **个人资料**：用户信息管理

#### 5. 工具集合 (Website Tools)
- **图片压缩工具**：在线图片压缩和优化
- **航班数据管理器**：航班信息管理工具
- **Mermaid图表生成器**：流程图和时序图生成工具

## 🛠️ 技术栈

### 前端技术
- **框架**: Vue 3.5+ (Composition API)
- **语言**: TypeScript 5.8+
- **构建工具**: Vite 6.3+
- **UI组件库**: Element Plus 2.9+
- **状态管理**: Pinia 3.0+
- **路由**: Vue Router 4.5+
- **样式**: SCSS + Normalize.css
- **图标**: Element Plus Icons

### 开发工具
- **包管理**: PNPM 10.11+
- **代码规范**: ESLint + Prettier
- **Git钩子**: Husky + Lint-staged
- **提交规范**: Commitlint (Conventional Commits)
- **类型检查**: Vue TSC

### 架构设计
- **Monorepo**: PNPM Workspace
- **模块化**: 独立的工具包 (@ai/cache, @ai/request, @ai/store)
- **组件化**: 可复用的Vue组件
- **代码分割**: 基于路由和功能的智能分包

## 📦 项目结构

```
my-monorepo-master/
├── apps/
│   ├── ff-web/                 # 主应用 (Vue 3 + TypeScript)
│   │   ├── src/
│   │   │   ├── views/          # 页面组件
│   │   │   ├── components/     # 公共组件
│   │   │   ├── api/           # API接口
│   │   │   ├── types/         # TypeScript类型定义
│   │   │   ├── utils/         # 工具函数
│   │   │   └── styles/        # 样式文件
│   │   └── package.json
│   └── website/               # 静态工具网站
│       ├── *.html            # 各种工具页面
│       ├── js/               # JavaScript文件
│       └── styles/           # CSS样式
├── packages/                  # 共享包
│   ├── cache/                # 缓存工具包
│   ├── request/              # HTTP请求工具包
│   └── store/                # 状态管理工具包
├── .husky/                   # Git钩子配置
├── package.json              # 根配置文件
└── pnpm-workspace.yaml       # PNPM工作区配置
```

## 🚀 快速开始

### 环境要求
- Node.js >= 18.0.0
- PNPM >= 10.11.0

### 安装依赖
```bash
# 安装所有依赖
pnpm install
```

### 开发命令
```bash
# 启动主应用开发服务器
pnpm run dev:x-app
# 或者
cd apps/ff-web && pnpm dev

# 开发服务器将在 http://localhost:8080 启动
```

### 构建命令
```bash
# 构建生产版本
cd apps/ff-web && pnpm build

# 构建开发版本
cd apps/ff-web && pnpm build:dev

# 构建生产版本
cd apps/ff-web && pnpm build:prod

# 预览构建结果
cd apps/ff-web && pnpm preview
```

### 代码质量
```bash
# 代码格式化
pnpm prettier --write .

# ESLint检查
pnpm eslint . --ext .vue,.js,.ts

# 类型检查
cd apps/ff-web && pnpm vue-tsc --noEmit
```

## 🔧 配置说明

### 环境变量
项目支持多环境配置：
- `.env` - 通用环境变量
- `.env.production` - 生产环境变量

### 代理配置
开发环境API代理配置在 `apps/ff-web/vite.config.ts` 中：
```typescript
server: {
  port: 8080,
  proxy: {
    '/api': {
      target: 'http://101.200.230.25:8080',
      changeOrigin: true,
      secure: false
    }
  }
}
```

## 📱 功能特性

- **响应式设计**: 支持桌面端和移动端
- **国际化支持**: 支持中国和海外地区
- **权限管理**: 基于角色的访问控制
- **数据可视化**: 丰富的图表和数据展示
- **实时更新**: 支持数据的实时刷新
- **文件上传**: 支持图片和文件的上传管理
- **导出功能**: 支持数据的导出和下载

## 🤝 贡献指南

1. Fork 项目
2. 创建功能分支 (`git checkout -b feature/AmazingFeature`)
3. 提交更改 (`git commit -m 'Add some AmazingFeature'`)
4. 推送到分支 (`git push origin feature/AmazingFeature`)
5. 打开 Pull Request

### 提交规范
项目使用 [Conventional Commits](https://www.conventionalcommits.org/) 规范：
- `feat`: 新功能
- `fix`: 修复bug
- `docs`: 文档更新
- `style`: 代码格式调整
- `refactor`: 代码重构
- `test`: 测试相关
- `chore`: 构建过程或辅助工具的变动

## 📄 许可证

ISC License

## 📞 联系方式

如有问题或建议，请通过以下方式联系：
- 提交 Issue
- 发送邮件
- 项目讨论区

---

**注意**: 本项目仅供学习和参考使用，请遵守相关法律法规。