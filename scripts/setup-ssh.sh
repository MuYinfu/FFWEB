#!/usr/bin/env bash
set -e

# 配置信息（与 deploy-webview.sh 保持一致）
# 格式: "IP|USER|PASSWORD|DESC"
SERVERS=(
  "101.200.230.25|root|9U8K1pBD|FlowFusion服务器"
)

echo "=================================================="
echo "   H5 AI Helper - SSH 免密登录配置助手"
echo "=================================================="
echo "此脚本将帮助您配置本地到所有部署服务器的 SSH 免密登录。"
echo "配置完成后，执行部署脚本将无需输入任何密码。"
echo "=================================================="
echo ""

# 1. 检查/生成 SSH 密钥
echo "[1/3] 检查本地 SSH 密钥..."
PUB_KEY=""
for key_type in id_ed25519 id_rsa; do
  if [[ -f "$HOME/.ssh/$key_type.pub" ]]; then
    echo "  -> 发现已有公钥: ~/.ssh/$key_type.pub"
    PUB_KEY="$HOME/.ssh/$key_type.pub"
    break
  fi
done

if [[ -z "$PUB_KEY" ]]; then
  echo "  -> 未找到 SSH 密钥，正在生成..."
  ssh-keygen -t rsa -b 4096 -f "$HOME/.ssh/id_rsa" -N "" -q
  PUB_KEY="$HOME/.ssh/id_rsa.pub"
  echo "  -> 密钥已生成: $PUB_KEY"
else
  echo "  -> 使用现有密钥"
fi

# 2. 检查 sshpass（用于自动输入密码）
HAS_SSHPASS=0
if command -v sshpass >/dev/null 2>&1; then
  HAS_SSHPASS=1
  echo "[2/3] 检测到 sshpass，将自动完成配置（无需手动输入密码）。"
else
  echo "[2/3] 未检测到 sshpass。"
  echo "  -> 建议安装 sshpass 以实现全自动配置 (brew install sshpass)。"
  echo "  -> 当前模式：您需要为每台未配置的服务器手动输入密码。"
fi
echo ""

# 3. 遍历服务器进行配置
echo "[3/3] 开始配置服务器免密登录..."

for server_info in "${SERVERS[@]}"; do
  IFS='|' read -r HOST USER PASS DESC <<< "$server_info"

  echo "--------------------------------------------------"
  echo "正在处理: $DESC ($HOST)"

  # 检测是否已经免密
  if ssh -o BatchMode=yes -o StrictHostKeyChecking=no -o ConnectTimeout=5 "$USER@$HOST" "true" 2>/dev/null; then
    echo "  -> [跳过] 已配置免密登录"
    continue
  fi

  echo "  -> 正在上传公钥..."

  if [[ "$HAS_SSHPASS" == "1" ]]; then
    # 使用 sshpass 自动上传
    if sshpass -p "$PASS" ssh-copy-id -o StrictHostKeyChecking=no -i "$PUB_KEY" "$USER@$HOST" >/dev/null 2>&1; then
      echo "  -> [成功] 配置完成"
    else
      echo "  -> [失败] 自动配置失败，请检查网络或密码"
    fi
  else
    # 手动交互上传
    echo "  -> 请输入 $USER@$HOST 的密码："
    if ssh-copy-id -o StrictHostKeyChecking=no -i "$PUB_KEY" "$USER@$HOST"; then
      echo "  -> [成功] 配置完成"
    else
      echo "  -> [失败] 配置失败"
    fi
  fi
done

echo ""
echo "=================================================="
echo "所有配置任务结束！"
echo "现在您可以运行 scripts/deploy-webview.sh 享受极速部署了。"
echo "=================================================="
