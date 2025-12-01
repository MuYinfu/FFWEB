#!/usr/bin/env bash
set -euo pipefail

# 部署 ff-web（Vite/Vue 项目）：先打包再上传到服务器
# 默认服务器（可通过环境变量覆盖）：
#   SERVER_HOST=101.200.230.25
#   SERVER_USER=root
#   SERVER_PASS=9U8K1pBD
#   REMOTE_DIR=/www/wwwroot/www.flowfusion.cn/ff-web

SERVER_HOST="${SERVER_HOST:-101.200.230.25}"
SERVER_USER="${SERVER_USER:-root}"
SERVER_PASS="${SERVER_PASS:-9U8K1pBD}"
REMOTE_DIR="${REMOTE_DIR:-/www/wwwroot/www.flowfusion.cn/ff-web/}"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
APP_DIR="$PROJECT_ROOT/apps/ff-web"
DIST_DIR="$APP_DIR/dist"

echo "[1/4] 构建 ff-web (vite build --mode production)"
cd "$PROJECT_ROOT"
pnpm --filter ./apps/ff-web build:prod

echo "[2/4] 检查构建输出目录: $DIST_DIR"
if [[ ! -d "$DIST_DIR" ]]; then
  echo "构建输出目录不存在: $DIST_DIR" >&2
  exit 1
fi

echo "[3/4] 上传构建文件到服务器: ${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR}"
REMOTE_DIR="${REMOTE_DIR%/}"

if command -v sshpass >/dev/null 2>&1; then
  echo "使用 sshpass 执行非交互式部署"
  sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR' && rm -rf '$REMOTE_DIR'/*"
  sshpass -p "$SERVER_PASS" scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password -r "$DIST_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
elif command -v expect >/dev/null 2>&1; then
  echo "未检测到 sshpass，使用 expect 进行非交互式部署"
  TMP_EXP="$(mktemp -t deploy_ff_web.exp.XXXXXX)"
  trap 'rm -f "$TMP_EXP"' EXIT
  cat > "$TMP_EXP" <<'EOF'
#!/usr/bin/expect -f
set timeout 60
set host [lindex $argv 0]
set user [lindex $argv 1]
set pass [lindex $argv 2]
set remote_dir [lindex $argv 3]
set dist_dir [lindex $argv 4]

spawn ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password $user@$host "mkdir -p '$remote_dir' && rm -rf '$remote_dir'/*"
expect {
  "yes/no" { send "yes\r"; exp_continue }
  -re "(?i)password:" { send -- "$pass\r" }
}
expect eof

spawn sh -c "scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password -r '$dist_dir'/* $user@$host:'$remote_dir/'"
expect {
  "yes/no" { send "yes\r"; exp_continue }
  -re "(?i)password:" { send -- "$pass\r" }
}
expect eof
EOF
  chmod +x "$TMP_EXP"
  expect "$TMP_EXP" "$SERVER_HOST" "$SERVER_USER" "$SERVER_PASS" "$REMOTE_DIR" "$DIST_DIR"
else
  echo "未检测到 sshpass/expect，将使用交互式 ssh/scp（需要手动输入密码）"
  ssh -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR' && rm -rf '$REMOTE_DIR'/*"
  scp -o StrictHostKeyChecking=no -r "$DIST_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
fi

echo "[4/4] 部署完成：${DIST_DIR} → ${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR}"
