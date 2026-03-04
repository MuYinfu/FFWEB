# Vue 3 + TypeScript + Vite

This template should help get you started developing with Vue 3 and TypeScript in Vite. The template uses Vue 3 `<script setup>` SFCs, check out the [script setup docs](https://v3.vuejs.org/api/sfc-script-setup.html#sfc-script-setup) to learn more.

Learn more about the recommended Project Setup and IDE Support in the [Vue Docs TypeScript Guide](https://vuejs.org/guide/typescript/overview.html#project-setup).

---

## 两个后端 API

| 路径 | 用途 | 后端项目 | 前端使用的实例 |
|------|------|----------|----------------|
| `/api` | 登录、注册、品牌、SDK、App、用户等 | ad_admin | `http`（默认） |
| `/ad/v1` | SSP、DSP、广告位、数据看板等 | ad_api | `httpAd` |

本地开发时，`vite.config.ts` 已配置代理：`/api` → ad_admin（如 8080），`/ad/v1` → ad_api（如 8089）。部署时可在 env 中分别配置 `VITE_API_BASE_URL` 与可选 `VITE_AD_API_BASE_URL`。

---

## 部署：测试环境 vs 线上环境

### 1. 配置环境变量（必做）

在 `apps/ff-web` 目录下维护两个 env 文件，构建时会按 **mode** 自动选用：

| 文件 | 用途 | 构建命令 |
|------|------|----------|
| `.env.test` | 测试环境 | `pnpm build:test` |
| `.env.production` | 线上环境 | `pnpm build:prod` |

**必须配置的变量：**

```bash
# 主后台 API（/api：登录、品牌、SDK、App 等，对应 ad_admin）
VITE_API_BASE_URL=https://test-api.xxx.com   # 或相对路径 /
# 广告 API（/ad/v1：SSP、DSP、广告位、数据等，对应 ad_api）。不填则与上面同源
# VITE_AD_API_BASE_URL=https://ad-api.xxx.com
VITE_APP_BASE_PATH=/ff-web/                  # 部署子路径，与 Nginx 一致
```

- **测试**：`VITE_API_BASE_URL` 填测试环境主 API 地址（或 `/` 走同域 Nginx 反向代理）。
- **线上**：同上；若广告接口在另一域名，再配置 `VITE_AD_API_BASE_URL`。

### 2. 本地构建（不部署时）

```bash
# 在 apps/ff-web 下
pnpm build:test   # 测试环境产物 → dist/
pnpm build:prod   # 线上环境产物 → dist/
```

### 3. 一键部署到远程服务器

在 **ff-web 仓库根目录**（不是 apps/ff-web）执行：

```bash
# 部署到测试环境（会执行 build:test 并上传）
pnpm run deploy:ff-web -- --test

# 部署到线上环境（会执行 build:prod 并上传）
pnpm run deploy:ff-web -- --prod
```

**分支限制（脚本强制校验）：**

- 测试部署：当前分支必须是 **`test`**，否则脚本报错。
- 线上部署：当前分支必须是 **`master`**，否则脚本报错。

### 4. 测试与线上用不同服务器时

通过环境变量覆盖默认服务器与目录，再执行上述部署命令：

```bash
# 测试环境（覆盖默认）
export TEST_HOST=test-server.example.com
export TEST_USER=deploy
export TEST_DIR=/www/ff-web-test
pnpm run deploy:ff-web -- --test

# 线上环境（覆盖默认）
export PROD_HOST=prod-server.example.com
export PROD_USER=deploy
export PROD_DIR=/www/ff-web
pnpm run deploy:ff-web -- --prod
```

### 5. 检查清单

- [ ] `.env.test`、`.env.production` 中已配置 `VITE_API_BASE_URL`、`VITE_APP_BASE_PATH`。
- [ ] 测试部署前在 `test` 分支，线上部署前在 `master` 分支。
- [ ] 若测试/线上不同机子，已设置对应的 `TEST_*` / `PROD_*` 环境变量。
