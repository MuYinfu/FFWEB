# FlowFusion 前端项目部署指南

本文档详细说明了 FlowFusion Monorepo 工程中两个核心前端项目的部署流程。这两个项目共享同一套标准化的部署架构，但在构建和发布策略上有所区分。

## 📂 项目概览

| 项目名称 | 源码路径 | 部署脚本 | 类型 | 构建命令 | 备注 |
| :--- | :--- | :--- | :--- | :--- | :--- |
| **FF-Web** | `apps/ff-web` | `scripts/deploy-ff-web.sh` | Web 应用 | `pnpm build` | 需构建，支持增量更新 |
| **Website** | `apps/website` | `scripts/deploy-website.sh` | 静态官网 | 无 | 纯静态源码直接上传 |

---

## 🚀 快速开始

### 1. 部署 FF-Web (Web 应用)

**test 包与 prod 包推送到不同目录**（默认 test → `/www/wwwroot/admin-web/ff-web`，prod → `/www/wwwroot/www.flowfusion.cn/ff-web`）。

**测试环境** (默认要求在 `test` 分支):
```bash
# 默认部署到测试目录
bash scripts/deploy-ff-web.sh
# 或显式指定
bash scripts/deploy-ff-web.sh --test

# 不校验分支
bash scripts/deploy-ff-web.sh --test --no-branch-check
```

**生产环境** (默认要求在 `master` 分支):
```bash
bash scripts/deploy-ff-web.sh --prod

# 不校验分支
bash scripts/deploy-ff-web.sh --prod --no-branch-check
```

### 2. 部署 Website (静态官网)

**测试环境** (必须在 `test` 分支):
```bash
bash scripts/deploy-website.sh --test
```

**生产环境** (必须在 `master` 分支):
```bash
bash scripts/deploy-website.sh --prod
```

---

## 🔧 环境配置助手

本项目提供了一键配置 SSH 免密登录的脚本，建议首次部署前运行。该脚本会自动检测本地密钥，并将公钥上传至所有相关服务器（包括测试、生产及 FlowFusion 服务器）。

```bash
# 运行配置助手
bash scripts/setup-ssh.sh
```

**功能说明：**
*   自动生成 SSH 密钥（如果本地没有）。
*   自动将公钥添加到服务器信任列表。
*   如果安装了 `sshpass`，全程零交互；否则只需输入一次服务器密码。

---

## 🛠 通用功能与配置

这两个脚本均采用了标准化的 **Deploy-to-Server** 架构，具备以下通用特性：

### 1. 认证机制 (SSH Key 优先)
脚本会自动按以下顺序尝试认证，无需手动配置密码：
1. **环境变量 `SSH_KEY`**: 如果指定了私钥路径。
2. **默认 SSH Key**: 自动探测 `~/.ssh/id_ed25519` 或 `~/.ssh/id_rsa`。
3. **SSH Pass**: 如果安装了 `sshpass` 且提供了 `PASS` 变量。
4. **交互式密码**: 最后回退到手动输入密码。

### 2. 智能清理 (Manifest Cleanup)
为了防止磁盘空间耗尽，同时保证部署的原子性：
*   **清单机制**: 每次部署都会生成文件清单 (`.manifests/*.list`)。
*   **自动保留**: 默认保留最近 **5** 个版本的部署文件。
*   **安全清理**: 仅删除不再被任何保留版本引用的旧文件，**不会误删**用户上传的非部署文件。

### 3. 分支保护
为了防止误操作，脚本内置了严格的分支检查：
*   **Production 环境**: 必须在 `master` 分支执行。
*   **Test 环境**: 必须在 `test` 分支执行。

### 4. 常用参数
所有脚本支持以下参数：

| 参数 | 说明 | 示例 |
| :--- | :--- | :--- |
| `--prod` | 部署到生产环境 | `bash script.sh --prod` |
| `--test` / `--dev` | 部署到测试环境 (默认) | `bash script.sh --test` |
| `--upload-only` | **[默认开启]** 仅覆盖上传，不强制清空远程目录 | `bash script.sh --upload-only` |
| `--clear` | **[慎用]** 强制清空远程目录后上传 | `bash script.sh --clear` |
| `--keep=N` | 设置保留的历史版本数量 (默认 5) | `bash script.sh --keep=10` |

---

## ⚙️ 详细配置说明

### FF-Web (`deploy-ff-web.sh`)

*   **构建逻辑**:
    *   生产环境: `pnpm --filter ./apps/ff-web build:prod`
    *   测试环境: `pnpm --filter ./apps/ff-web build:test`
*   **输出目录**: `apps/ff-web/dist`
*   **服务器配置**:
    *   Server: `101.200.230.25`
    *   Path: `/www/wwwroot/www.flowfusion.cn/ff-web`

### Website (`deploy-website.sh`)

*   **构建逻辑**: **无** (纯静态项目)
*   **上传逻辑**: 直接上传 `apps/website` 目录下的所有源文件。
*   **服务器配置**:
    *   Server: `101.200.230.25`
    *   Test Path: `/www/wwwroot/admin-web/website`
    *   Prod Path: `/www/wwwroot/www.flowfusion.cn/website`

---

## ❓ 常见问题

**Q: 为什么部署时提示 "SSH 密钥认证失败，回退到密码方式"?**
A: 请检查你的本地 SSH Key 是否已添加到服务器的 `~/.ssh/authorized_keys` 中。如果没有，脚本会尝试使用默认密码（如果脚本中配置了的话）或提示输入密码。

**Q: 如何回滚版本?**
A: 目前脚本主要支持向前部署。由于使用了增量上传，重新运行旧版本的部署命令（需要切换代码分支）即可快速恢复。

**Q: 静态资源缓存问题?**
A: 脚本使用 `rsync` 进行增量更新，文件内容变更后会更新。对于 Website 项目，建议在 HTML 中使用版本号或哈希引用资源以避免浏览器强缓存。
