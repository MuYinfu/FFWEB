#!/usr/bin/env bash
set -euo pipefail

# ff-web 部署脚本：支持参数与环境控制、免密认证优先、上传策略（安全/清空）、
# 发布清单与标签保留清理（覆盖 assets/static 全量资源）。

# 默认测试/生产环境（可通过环境变量或 CLI 参数覆盖）
TEST_HOST="${TEST_HOST:-101.200.230.25}"
TEST_USER="${TEST_USER:-root}"
TEST_PASS="${TEST_PASS:-9U8K1pBD}"
TEST_DIR="${TEST_DIR:-/www/wwwroot/www.flowfusion.cn/ff-web}"

PROD_HOST="${PROD_HOST:-101.200.230.25}"
PROD_USER="${PROD_USER:-root}"
PROD_PASS="${PROD_PASS:-9U8K1pBD}"
PROD_DIR="${PROD_DIR:-/www/wwwroot/www.flowfusion.cn/ff-web}"

# 环境名与模式默认值（严格模式下避免未赋值报错）
ENV_NAME="${ENV_NAME:-test}"
BUILD_MODE="${BUILD_MODE:-production}"

# 行为开关
USE_PROD=${USE_PROD:-0}
UPLOAD_ONLY=${UPLOAD_ONLY:-1}  # 默认安全上传（仅覆盖，不删除）
KEEP_COUNT="${KEEP_COUNT:-${KEEP_RELEASES:-5}}"

# 参数解析：--prod/--test, --upload-only, --clear, --keep=N
for arg in "$@"; do
  case "$arg" in
    --prod)
      USE_PROD=1
      ;;
    --test)
      USE_PROD=0
      ;;
    --upload-only)
      UPLOAD_ONLY=1
      ;;
    --clear)
      UPLOAD_ONLY=0
      ;;
    --keep=*)
      KEEP_COUNT="${arg#*=}"
      ;;
    *)
      ;;
  esac
done

# 选择目标服务器（SERVER_* / REMOTE_DIR 可覆盖）
if [[ "$USE_PROD" == "1" ]]; then
  SERVER_HOST="${SERVER_HOST:-$PROD_HOST}"
  SERVER_USER="${SERVER_USER:-$PROD_USER}"
  SERVER_PASS="${SERVER_PASS:-$PROD_PASS}"
  REMOTE_DIR="${REMOTE_DIR:-$PROD_DIR}"
  ENV_NAME="prod"
  BUILD_MODE="production"

  # 仅允许 master 分支进行生产环境部署/打包
  get_current_branch_prod() {
    local branch="${GITHUB_REF_NAME:-}"
    if [[ -z "$branch" ]]; then branch="${CI_COMMIT_REF_NAME:-}"; fi
    if [[ -z "$branch" ]]; then branch="${CI_COMMIT_BRANCH:-}"; fi
    if [[ -z "$branch" ]]; then branch="${BRANCH_NAME:-}"; fi
    if [[ -z "$branch" ]]; then
      branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo HEAD)"
    fi
    echo "$branch"
  }

  CURRENT_BRANCH_PROD="$(get_current_branch_prod)"
  BRANCH_TO_PRINT_PROD="${CURRENT_BRANCH_PROD:-unknown}"
  if [[ "${CURRENT_BRANCH_PROD:-}" != "master" ]]; then
    echo "错误：仅允许在 master 分支进行生产环境部署/打包（当前分支：${BRANCH_TO_PRINT_PROD})." >&2
    echo "请切换到 master 分支，或使用测试环境：bash scripts/deploy-ff-web.sh --test" >&2
    exit 1
  fi
else
  SERVER_HOST="${SERVER_HOST:-$TEST_HOST}"
  SERVER_USER="${SERVER_USER:-$TEST_USER}"
  SERVER_PASS="${SERVER_PASS:-$TEST_PASS}"
  REMOTE_DIR="${REMOTE_DIR:-$TEST_DIR}"
  ENV_NAME="test"
  BUILD_MODE="test"

  # 仅允许 test 分支进行测试环境部署/打包
  get_current_branch() {
    local branch="${GITHUB_REF_NAME:-}"
    if [[ -z "$branch" ]]; then branch="${CI_COMMIT_REF_NAME:-}"; fi
    if [[ -z "$branch" ]]; then branch="${CI_COMMIT_BRANCH:-}"; fi
    if [[ -z "$branch" ]]; then branch="${BRANCH_NAME:-}"; fi
    if [[ -z "$branch" ]]; then
      branch="$(git rev-parse --abbrev-ref HEAD 2>/dev/null || echo HEAD)"
    fi
    echo "$branch"
  }

  CURRENT_BRANCH="$(get_current_branch)"
  BRANCH_TO_PRINT="${CURRENT_BRANCH:-unknown}"
  if [[ "${CURRENT_BRANCH:-}" != "test" ]]; then
    echo "错误：仅允许在 test 分支进行测试环境部署/打包（当前分支：${BRANCH_TO_PRINT})." >&2
    echo "请切换到 test 分支，或使用生产环境：bash scripts/deploy-ff-web.sh --prod" >&2
    exit 1
  fi
fi

# 路径
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
APP_DIR="$PROJECT_ROOT/apps/ff-web"
DIST_DIR="$APP_DIR/dist"

echo "[1/4] 构建 ff-web (env: ${ENV_NAME}, mode: ${BUILD_MODE})"
cd "$PROJECT_ROOT"
BUILD_TS="$(date "+%Y%m%d%H%M%S")"
DEPLOY_TAG="${DEPLOY_TAG:-$BUILD_TS}"
if [[ "$ENV_NAME" == "test" ]]; then
  pnpm --filter ./apps/ff-web build:test
else
  pnpm --filter ./apps/ff-web build:prod
fi

echo "[2/4] 检查构建输出目录: $DIST_DIR"
if [[ ! -d "$DIST_DIR" ]]; then
  echo "构建输出目录不存在: $DIST_DIR" >&2
  exit 1
fi

if [[ "$UPLOAD_ONLY" == "1" ]]; then
  echo "[3/4] 上传（安全模式：仅覆盖、不删除）到: ${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR} (env: ${ENV_NAME})"
else
  echo "[3/4] 上传（不安全：清空远端后上传）到: ${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR} (env: ${ENV_NAME})"
fi

# 规范远程目录
REMOTE_DIR="${REMOTE_DIR%/}"

# 认证优先级：SSH 密钥 > sshpass > expect > 交互式
SSH_KEY="${SSH_KEY:-}"
SSH_COMMON_OPTS="-o StrictHostKeyChecking=no"
USE_SSH_KEY=0
if [[ -n "$SSH_KEY" && -f "$SSH_KEY" ]]; then
  USE_SSH_KEY=1
fi
if [[ "$USE_SSH_KEY" == "0" ]]; then
  for candidate in "$HOME/.ssh/id_ed25519" "$HOME/.ssh/id_rsa"; do
    if [[ -f "$candidate" ]]; then
      SSH_KEY="$candidate"; USE_SSH_KEY=1; break
    fi
  done
fi
if [[ "$USE_SSH_KEY" == "1" ]]; then
  if ! ssh $SSH_COMMON_OPTS -i "$SSH_KEY" -o PreferredAuthentications=publickey "$SERVER_USER@$SERVER_HOST" "true" >/dev/null 2>&1; then
    echo "检测到 SSH 密钥认证失败，回退到密码方式"
    USE_SSH_KEY=0
  fi
fi

if [[ "$USE_SSH_KEY" == "1" ]]; then
  echo "使用 SSH 密钥非交互式部署: key=$SSH_KEY"
  ssh $SSH_COMMON_OPTS -i "$SSH_KEY" -o PreferredAuthentications=publickey "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR'"
  if [[ "$UPLOAD_ONLY" == "1" ]]; then
    # 检查本地和远程是否都有 rsync
    REMOTE_HAS_RSYNC=0
    if command -v rsync >/dev/null 2>&1; then
      if ssh $SSH_COMMON_OPTS -i "$SSH_KEY" -o PreferredAuthentications=publickey "$SERVER_USER@$SERVER_HOST" "command -v rsync >/dev/null 2>&1" 2>/dev/null; then
        REMOTE_HAS_RSYNC=1
      fi
    fi
    if [[ "$REMOTE_HAS_RSYNC" == "1" ]]; then
      echo "上传模式：rsync（无删除）"
      rsync -avz --progress \
        -e "ssh $SSH_COMMON_OPTS -i $SSH_KEY -o PreferredAuthentications=publickey" \
        "$DIST_DIR"/ "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
    else
      echo "上传模式：scp（无删除，远程服务器未安装 rsync）"
      echo "正在上传文件，请稍候（这可能需要几分钟，文件大小约 20MB，112 个文件）..."
      # 添加超时和进度显示
      if scp $SSH_COMMON_OPTS -i "$SSH_KEY" -o PreferredAuthentications=publickey -o ConnectTimeout=30 -o ServerAliveInterval=10 -r "$DIST_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/" 2>&1; then
        echo "✓ 文件上传完成"
      else
        echo "✗ 文件上传失败或超时，请检查网络连接" >&2
        exit 1
      fi
    fi
  else
    ssh $SSH_COMMON_OPTS -i "$SSH_KEY" -o PreferredAuthentications=publickey "$SERVER_USER@$SERVER_HOST" "rm -rf '$REMOTE_DIR'/*"
    scp $SSH_COMMON_OPTS -i "$SSH_KEY" -r "$DIST_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
  fi
  # 生成并上传清单 + 记录标签
  TMP_MANIFEST="$(mktemp -t deploy_manifest.XXXXXX)"; trap 'rm -f "$TMP_MANIFEST"' EXIT
  > "$TMP_MANIFEST"
  for dir in assets static; do
    if [[ -d "$DIST_DIR/$dir" ]]; then
      (cd "$DIST_DIR/$dir" && find . -type f | sed "s#^\\./#${dir}/#") >> "$TMP_MANIFEST"
    fi
  done
  ssh $SSH_COMMON_OPTS -i "$SSH_KEY" -o PreferredAuthentications=publickey "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR/.manifests' && touch '$REMOTE_DIR/.deploy_tags' && grep -Fxq '$DEPLOY_TAG' '$REMOTE_DIR/.deploy_tags' || echo '$DEPLOY_TAG' >> '$REMOTE_DIR/.deploy_tags'"
  scp $SSH_COMMON_OPTS -i "$SSH_KEY" "$TMP_MANIFEST" "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/.manifests/$DEPLOY_TAG.list"
elif command -v sshpass >/dev/null 2>&1; then
  echo "使用 sshpass 执行非交互式部署"
  sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR'"
  if [[ "$UPLOAD_ONLY" == "1" ]]; then
    # 检查本地和远程是否都有 rsync
    REMOTE_HAS_RSYNC=0
    if command -v rsync >/dev/null 2>&1; then
      if sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password "$SERVER_USER@$SERVER_HOST" "command -v rsync >/dev/null 2>&1" 2>/dev/null; then
        REMOTE_HAS_RSYNC=1
      fi
    fi
    if [[ "$REMOTE_HAS_RSYNC" == "1" ]]; then
      echo "上传模式：rsync（无删除）"
      sshpass -p "$SERVER_PASS" rsync -avz --progress \
        -e "ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password" \
        "$DIST_DIR"/ "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
    else
      echo "上传模式：scp（无删除，远程服务器未安装 rsync）"
      echo "正在上传文件，请稍候（这可能需要几分钟，文件大小约 20MB，112 个文件）..."
      # 添加超时和进度显示
      if sshpass -p "$SERVER_PASS" scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password -o ConnectTimeout=30 -o ServerAliveInterval=10 -r "$DIST_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/" 2>&1; then
        echo "✓ 文件上传完成"
      else
        echo "✗ 文件上传失败或超时，请检查网络连接" >&2
        exit 1
      fi
    fi
  else
    sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password "$SERVER_USER@$SERVER_HOST" "rm -rf '$REMOTE_DIR'/*"
    sshpass -p "$SERVER_PASS" scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password -r "$DIST_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
  fi
  TMP_MANIFEST="$(mktemp -t deploy_manifest.XXXXXX)"; trap 'rm -f "$TMP_MANIFEST"' EXIT
  > "$TMP_MANIFEST"
  for dir in assets static; do
    if [[ -d "$DIST_DIR/$dir" ]]; then
      (cd "$DIST_DIR/$dir" && find . -type f | sed "s#^\\./#${dir}/#") >> "$TMP_MANIFEST"
    fi
  done
  sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR/.manifests' && touch '$REMOTE_DIR/.deploy_tags' && grep -Fxq '$DEPLOY_TAG' '$REMOTE_DIR/.deploy_tags' || echo '$DEPLOY_TAG' >> '$REMOTE_DIR/.deploy_tags'"
  sshpass -p "$SERVER_PASS" scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password "$TMP_MANIFEST" "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/.manifests/$DEPLOY_TAG.list"
elif command -v expect >/dev/null 2>&1; then
  echo "未检测到 sshpass，使用 expect 进行非交互式部署"
  TMP_EXP="$(mktemp -t deploy_ff_web.exp.XXXXXX)"; trap 'rm -f "$TMP_EXP"' EXIT
  cat > "$TMP_EXP" <<'EOF'
#!/usr/bin/expect -f
set timeout 60
set host [lindex $argv 0]
set user [lindex $argv 1]
set pass [lindex $argv 2]
set remote_dir [lindex $argv 3]
set dist_dir [lindex $argv 4]
set upload_only [lindex $argv 5]

proc login_ssh {user host pass cmd} {
  spawn ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password $user@$host $cmd
  expect {
    "yes/no" { send "yes\r"; exp_continue }
    -re "(?i)password:" { send -- "$pass\r" }
  }
  expect eof
}

login_ssh $user $host $pass "mkdir -p '$remote_dir'"
if {$upload_only == 1} {
  spawn sh -c "scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password -r '$dist_dir'/* $user@$host:'$remote_dir/'"
  expect {
    "yes/no" { send "yes\r"; exp_continue }
    -re "(?i)password:" { send -- "$pass\r" }
  }
  expect eof
} else {
  login_ssh $user $host $pass "rm -rf '$remote_dir'/*"
  spawn sh -c "scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password -r '$dist_dir'/* $user@$host:'$remote_dir/'"
  expect {
    "yes/no" { send "yes\r"; exp_continue }
    -re "(?i)password:" { send -- "$pass\r" }
  }
  expect eof
}
EOF
  chmod +x "$TMP_EXP"
  expect "$TMP_EXP" "$SERVER_HOST" "$SERVER_USER" "$SERVER_PASS" "$REMOTE_DIR" "$DIST_DIR" "$UPLOAD_ONLY"
  # 上传清单与标签
  TMP_MANIFEST="$(mktemp -t deploy_manifest.XXXXXX)"; trap 'rm -f "$TMP_MANIFEST"' EXIT
  > "$TMP_MANIFEST"
  for dir in assets static; do
    if [[ -d "$DIST_DIR/$dir" ]]; then
      (cd "$DIST_DIR/$dir" && find . -type f | sed "s#^\\./#${dir}/#") >> "$TMP_MANIFEST"
    fi
  done
  TMP_EXP2="$(mktemp -t deploy_manifest.exp.XXXXXX)"; trap 'rm -f "$TMP_EXP2"' EXIT
  cat > "$TMP_EXP2" <<'EOF'
#!/usr/bin/expect -f
set timeout 60
set host [lindex $argv 0]
set user [lindex $argv 1]
set pass [lindex $argv 2]
set remote_dir [lindex $argv 3]
set manifest_path [lindex $argv 4]
set deploy_tag [lindex $argv 5]

spawn ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password $user@$host "mkdir -p '$remote_dir/.manifests' && touch '$remote_dir/.deploy_tags' && grep -Fxq '$deploy_tag' '$remote_dir/.deploy_tags' || echo '$deploy_tag' >> '$remote_dir/.deploy_tags'"
expect {
  "yes/no" { send "yes\r"; exp_continue }
  -re "(?i)password:" { send -- "$pass\r" }
}
expect eof

spawn sh -c "scp -o StrictHostKeyChecking=no -o PreferredAuthentications=password '$manifest_path' $user@$host:'$remote_dir/.manifests/'$deploy_tag'.list'"
expect {
  "yes/no" { send "yes\r"; exp_continue }
  -re "(?i)password:" { send -- "$pass\r" }
}
expect eof
EOF
  chmod +x "$TMP_EXP2"
  expect "$TMP_EXP2" "$SERVER_HOST" "$SERVER_USER" "$SERVER_PASS" "$REMOTE_DIR" "$TMP_MANIFEST" "$DEPLOY_TAG"
else
  echo "未检测到 sshpass/expect，将使用交互式 ssh/scp（需要手动输入密码）"
  ssh -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR'"
  if [[ "$UPLOAD_ONLY" == "1" ]]; then
    scp -o StrictHostKeyChecking=no -r "$DIST_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
  else
    ssh -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_HOST" "rm -rf '$REMOTE_DIR'/*"
    scp -o StrictHostKeyChecking=no -r "$DIST_DIR"/* "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/"
  fi
  TMP_MANIFEST="$(mktemp -t deploy_manifest.XXXXXX)"; trap 'rm -f "$TMP_MANIFEST"' EXIT
  > "$TMP_MANIFEST"
  for dir in assets static; do
    if [[ -d "$DIST_DIR/$dir" ]]; then
      (cd "$DIST_DIR/$dir" && find . -type f | sed "s#^\\./#${dir}/#") >> "$TMP_MANIFEST"
    fi
  done
  ssh -o StrictHostKeyChecking=no "$SERVER_USER@$SERVER_HOST" "mkdir -p '$REMOTE_DIR/.manifests' && touch '$REMOTE_DIR/.deploy_tags' && grep -Fxq '$DEPLOY_TAG' '$REMOTE_DIR/.deploy_tags' || echo '$DEPLOY_TAG' >> '$REMOTE_DIR/.deploy_tags'"
  scp -o StrictHostKeyChecking=no "$TMP_MANIFEST" "$SERVER_USER@$SERVER_HOST:$REMOTE_DIR/.manifests/$DEPLOY_TAG.list"
fi

# 远端清理：仅在安全上传且 KEEP_COUNT>0 时进行
if [[ "$UPLOAD_ONLY" == "1" && "${KEEP_COUNT}" -gt 0 ]]; then
  echo "[4/4] 远端资产清理，保留最近 ${KEEP_COUNT} 次（按标签清单，并集判定）"
  CLEAN_CMD='set -e; REMOTE_DIR="'"$REMOTE_DIR"'"; assets="$REMOTE_DIR/assets"; static="$REMOTE_DIR/static"; tags_file="$REMOTE_DIR/.deploy_tags"; manifests="$REMOTE_DIR/.manifests"; if [ -d "$REMOTE_DIR" ]; then mkdir -p "$assets" "$static"; fi; if [ -f "$tags_file" ] && [ -d "$manifests" ]; then allow=$(tail -n '"$KEEP_COUNT"' "$tags_file"); if [ -n "$allow" ]; then keep_tmp=$(mktemp -t keep_manifest.XXXXXX); : > "$keep_tmp"; for t in $allow; do mf="$manifests/$t.list"; [ -f "$mf" ] && cat "$mf" >> "$keep_tmp"; done; sort -u "$keep_tmp" -o "$keep_tmp"; for t in $(cat "$tags_file"); do echo "$allow" | grep -Fqx "$t" && continue; mf="$manifests/$t.list"; if [ -f "$mf" ]; then while IFS= read -r f; do [ -n "$f" ] || continue; if ! grep -Fqx "$f" "$keep_tmp"; then echo "[CLEAN] 删除: $REMOTE_DIR/$f"; rm -f "$REMOTE_DIR/$f"; fi; done < "$mf"; rm -f "$mf"; fi; done; printf "%s\n" "$allow" > "$tags_file"; rm -f "$keep_tmp"; fi; fi; find "$assets" -type d -empty -delete; find "$static" -type d -empty -delete'
  if [[ "$USE_SSH_KEY" == "1" ]]; then
    ssh $SSH_COMMON_OPTS -i "$SSH_KEY" -o PreferredAuthentications=publickey "$SERVER_USER@$SERVER_HOST" "$CLEAN_CMD"
  elif command -v sshpass >/dev/null 2>&1; then
    sshpass -p "$SERVER_PASS" ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password "$SERVER_USER@$SERVER_HOST" "$CLEAN_CMD"
  elif command -v expect >/dev/null 2>&1; then
    TMP_EXP_CLEAN="$(mktemp -t deploy_ff_web_clean.exp.XXXXXX)"; trap 'rm -f "$TMP_EXP_CLEAN"' EXIT
    cat > "$TMP_EXP_CLEAN" <<'EOF'
#!/usr/bin/expect -f
set timeout 60
set host [lindex $argv 0]
set user [lindex $argv 1]
set pass [lindex $argv 2]
set cmd  [lindex $argv 3]

spawn ssh -o StrictHostKeyChecking=no -o PreferredAuthentications=password $user@$host $cmd
expect {
  "yes/no" { send "yes\r"; exp_continue }
  -re "(?i)password:" { send -- "$pass\r" }
}
expect eof
EOF
    chmod +x "$TMP_EXP_CLEAN"
    expect "$TMP_EXP_CLEAN" "$SERVER_HOST" "$SERVER_USER" "$SERVER_PASS" "$CLEAN_CMD"
  else
    ssh $SSH_COMMON_OPTS "$SERVER_USER@$SERVER_HOST" "$CLEAN_CMD"
  fi
else
  echo "[4/4] 跳过远端清理（KEEP_COUNT=0 或非安全上传模式）"
fi

echo "部署完成：${DIST_DIR} → ${SERVER_USER}@${SERVER_HOST}:${REMOTE_DIR} (env: ${ENV_NAME})"
