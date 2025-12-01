#!/usr/bin/env bash
set -euo pipefail

# 部署 website（纯静态站点）：无打包，直接上传到服务器
# 默认服务器（可通过环境变量覆盖）：
#   SERVER_HOST=101.200.230.25
#   SERVER_USER=root
#   SERVER_PASS=9U8K1pBD
#   REMOTE_DIR=/www/wwwroot/www.flowfusion.cn/website

SERVER_HOST="${SERVER_HOST:-101.200.230.25}"
SERVER_USER="${SERVER_USER:-root}"
SERVER_PASS="${SERVER_PASS:-9U8K1pBD}"
REMOTE_DIR="${REMOTE_DIR:-/www/wwwroot/www.flowfusion.cn/website/}"

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
LOCAL_DIR="$PROJECT_ROOT/apps/website"

echo "[1/3] 校验本地 website 目录: $LOCAL_DIR"
if [[ ! -d "$LOCAL_DIR" ]]; then
  echo "本地目录不存在: $LOCAL_DIR" >&2
  exit 1
fi

echo "[2/3] 上传静态文件到服务器: ${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR}"
REMOTE_DIR="${REMOTE_DIR%/}"

if command -v sshpass >/dev/null 2>&1; then
  echo "使用 sshpass 执行非交互式部署"
  sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR' && rm -rf '$REMOTE_DIR'/*"
  sshpass -p "$SERVER_PASS" scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password -r "$LOCAL_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
elif command -v expect >/dev/null 2>&1; then
  echo "未检测到 sshpass，使用 expect 进行非交互式部署"
  TMP_EXP="$(mktemp -t deploy_website.exp.XXXXXX)"
  trap 'rm -f "$TMP_EXP"' EXIT
  cat > "$TMP_EXP" <<'EOF'
#!/usr/bin/expect -f
set timeout 60
set host [lindex $argv 0]
set user [lindex $argv 1]
set pass [lindex $argv 2]
set remote_dir [lindex $argv 3]
set local_dir [lindex $argv 4]

spawn ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password $user@$host "mkdir -p '$remote_dir' && rm -rf '$remote_dir'/*"
expect {
  "yes/no" { send "yes\r"; exp_continue }
  -re "(?i)password:" { send -- "$pass\r" }
}
expect eof

spawn sh -c "scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password -r '$local_dir'/* $user@$host:'$remote_dir/'"
expect {
  "yes/no" { send "yes\r"; exp_continue }
  -re "(?i)password:" { send -- "$pass\r" }
}
expect eof
EOF
  chmod +x "$TMP_EXP"
  expect "$TMP_EXP" "$SERVER_HOST" "$SERVER_USER" "$SERVER_PASS" "$REMOTE_DIR" "$LOCAL_DIR"
else
  echo "未检测到 sshpass/expect，将使用交互式 ssh/scp（需要手动输入密码）"
  ssh -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR' && rm -rf '$REMOTE_DIR'/*"
  scp -o StrictHostKeyChecking=no -r "$LOCAL_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
fi

echo "[3/3] 部署完成：${LOCAL_DIR} → ${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR}"
