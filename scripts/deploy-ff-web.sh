#!/usr/bin/env bash
set -euo pipefail

# ff-web 统一部署脚本
# - test 包部署到 TEST_DIR，prod 包部署到 PROD_DIR（默认不同目录）
# - 支持 --test / --prod、--no-branch-check、--upload-only / --clear、--keep=N
# - 认证：SSH 密钥优先，其次 sshpass，最后交互式密码

# 测试环境（test 包 -> 默认 /www/wwwroot/admin-web/ff-web）
TEST_HOST="${TEST_HOST:-101.200.230.25}"
TEST_USER="${TEST_USER:-root}"
TEST_PASS="${TEST_PASS:-9U8K1pBD}"
TEST_DIR="${TEST_DIR:-/www/wwwroot/admin-web/ff-web}"

# 生产环境（prod 包 -> 默认 /www/wwwroot/www.flowfusion.cn/ff-web）
PROD_HOST="${PROD_HOST:-101.200.230.25}"
PROD_USER="${PROD_USER:-root}"
PROD_PASS="${PROD_PASS:-9U8K1pBD}"
PROD_DIR="${PROD_DIR:-/www/wwwroot/www.flowfusion.cn/ff-web}"

ENV_NAME="${ENV_NAME:-test}"
BUILD_MODE="${BUILD_MODE:-test}"

# 行为开关
USE_PROD=${USE_PROD:-0}
UPLOAD_ONLY=${UPLOAD_ONLY:-1}  # 默认仅覆盖，不删远端
KEEP_COUNT="${KEEP_COUNT:-${KEEP_RELEASES:-5}}"
# 打包分支限制：默认校验（test 包仅允许 test 分支，prod 包仅允许 master）；跳过时传 --no-branch-check
SKIP_BRANCH_CHECK="${SKIP_BRANCH_CHECK:-0}"

# 参数解析
for arg in "$@"; do
  case "$arg" in
    --prod)
      USE_PROD=1
      ;;
    --test|--dev)
      USE_PROD=0
      ;;
    --no-branch-check)
      SKIP_BRANCH_CHECK=1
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

# 根据环境选择服务器配置与构建模式（test/prod 推送到不同目录）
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

if [[ "$USE_PROD" == "1" ]]; then
  SERVER_HOST="${SERVER_HOST:-$PROD_HOST}"
  SERVER_USER="${SERVER_USER:-$PROD_USER}"
  SERVER_PASS="${SERVER_PASS:-$PROD_PASS}"
  REMOTE_DIR="${REMOTE_DIR:-$PROD_DIR}"
  BUILD_MODE="production"
  ENV_NAME="prod"

  if [[ "$SKIP_BRANCH_CHECK" != "1" && "${CURRENT_BRANCH:-}" != "master" ]]; then
    echo "错误：仅允许在 master 分支进行生产打包（当前分支：${BRANCH_TO_PRINT})." >&2
    echo "请切换到 master 分支或使用测试环境：bash scripts/deploy-ff-web.sh --test" >&2
    echo "或跳过分支检查：bash scripts/deploy-ff-web.sh --prod --no-branch-check" >&2
    exit 1
  fi
else
  SERVER_HOST="${SERVER_HOST:-$TEST_HOST}"
  SERVER_USER="${SERVER_USER:-$TEST_USER}"
  SERVER_PASS="${SERVER_PASS:-$TEST_PASS}"
  REMOTE_DIR="${REMOTE_DIR:-$TEST_DIR}"
  BUILD_MODE="test"
  ENV_NAME="test"

  if [[ "$SKIP_BRANCH_CHECK" != "1" && "${CURRENT_BRANCH:-}" != "test" ]]; then
    echo "错误：仅允许在 test 分支进行测试打包（当前分支：${BRANCH_TO_PRINT})." >&2
    echo "请切换到 test 分支，或使用生产环境：bash scripts/deploy-ff-web.sh --prod" >&2
    echo "或跳过分支检查：bash scripts/deploy-ff-web.sh --test --no-branch-check" >&2
    exit 1
  fi
fi

# 路径（test 与 prod 均构建到 dist，并推送 dist 内容）
SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
PROJECT_ROOT="$(cd "$SCRIPT_DIR/.." && pwd)"
DIST_DIR="$PROJECT_ROOT/apps/ff-web/dist"

echo "=================================================="
echo "   FF-Web 部署 (test/prod -> 不同目录)"
echo "=================================================="
echo "   环境   : ${ENV_NAME} (${BUILD_MODE})"
echo "   分支   : ${CURRENT_BRANCH:-unknown}"
echo "   目标   : ${REMOTE_DIR}"
echo "   时间   : $(date '+%Y-%m-%d %H:%M:%S')"
echo "=================================================="
echo ""

echo "[1/4] 构建 ff-web (env: ${ENV_NAME}, mode: ${BUILD_MODE})"
cd "$PROJECT_ROOT"

# 使用部署时刻作为构建产物时间戳，便于与上传时间一致
BUILD_TS="$(date "+%Y%m%d%H%M%S")"
DEPLOY_TAG="${DEPLOY_TAG:-$BUILD_TS}"

if [[ "$USE_PROD" == "1" ]]; then
  pnpm --filter ./apps/ff-web build:prod
else
  pnpm --filter ./apps/ff-web build:test
fi

echo "[2/4] 检查构建输出目录: $DIST_DIR"
if [[ ! -d "$DIST_DIR" ]]; then
  echo "构建输出目录不存在: $DIST_DIR" >&2
  exit 1
fi

# 函数：执行部署逻辑
deploy_to_server() {
  local HOST="$1"
  local USER="$2"
  local PASS="$3"
  local DIR="$4"
  local DESC="$5"

  echo "--------------------------------------------------"
  echo "正在部署到 ${DESC}: ${USER}@${HOST}:${DIR}"
  echo "--------------------------------------------------"

  # 规范远程目录
  DIR="${DIR%/}"

  # 认证方式检测逻辑
  local KEY="${SSH_KEY:-}"
  local USE_KEY=0
  local OPTS="-o StrictHostKeyChecking=no"
  
  if [[ -n "$KEY" && -f "$KEY" ]]; then
    USE_KEY=1
  fi
  
  if [[ "$USE_KEY" == "0" ]]; then
    for candidate in "$HOME/.ssh/id_ed25519" "$HOME/.ssh/id_rsa"; do
      if [[ -f "$candidate" ]]; then
        KEY="$candidate"
        USE_KEY=1
        break
      fi
    done
  fi

  # 预探测 SSH Key
  if [[ "$USE_KEY" == "1" ]]; then
    if ! ssh $OPTS -i "$KEY" -o PreferredAuthentications=publickey "$USER@$HOST" "true" >/dev/null 2>&1; then
      echo "[$DESC] SSH 密钥认证失败，回退到密码方式"
      USE_KEY=0
    fi
  fi

  if [[ "$USE_KEY" == "1" ]]; then
    echo "[$DESC] 使用 SSH 密钥部署"
    ssh $OPTS -i "$KEY" -o PreferredAuthentications=publickey "$USER@$HOST" "mkdir -p '$DIR'"
    
    if [[ "$UPLOAD_ONLY" == "1" ]]; then
      if command -v rsync >/dev/null 2>&1; then
        echo "[$DESC] 上传模式：rsync（无删除）"
        if ! rsync -avzh \
          -e "ssh $OPTS -i $KEY -o PreferredAuthentications=publickey" \
          "$DIST_DIR"/ "$USER@$HOST:$DIR/"; then
          echo "[$DESC] rsync 失败（可能远程未安装 rsync），回退到 scp"
          scp $OPTS -i "$KEY" -r "$DIST_DIR"/* "$USER@$HOST:$DIR/"
        fi
      else
        echo "[$DESC] 上传模式：scp（无删除）"
        scp $OPTS -v -i "$KEY" -r "$DIST_DIR"/* "$USER@$HOST:$DIR/"
      fi
    else
      ssh $OPTS -i "$KEY" -o PreferredAuthentications=publickey "$USER@$HOST" "rm -rf '$DIR'/*"
      scp $OPTS -v -i "$KEY" -r "$DIST_DIR"/* "$USER@$HOST:$DIR/"
    fi

    # 上传部署清单
    TMP_MF="$(mktemp -t deploy_manifest.XXXXXX)"; trap 'rm -f "$TMP_MF"' EXIT
    > "$TMP_MF"
    for d in assets static; do
      if [[ -d "$DIST_DIR/$d" ]]; then
        (cd "$DIST_DIR/$d" && find . -type f | sed "s#^\\./#${d}/#") >> "$TMP_MF"
      fi
    done
    ssh $OPTS -i "$KEY" -o PreferredAuthentications=publickey "$USER@$HOST" "mkdir -p '$DIR/.manifests' && touch '$DIR/.deploy_tags' && grep -Fxq '$DEPLOY_TAG' '$DIR/.deploy_tags' || echo '$DEPLOY_TAG' >> '$DIR/.deploy_tags'"
    scp $OPTS -i "$KEY" "$TMP_MF" "$USER@$HOST:$DIR/.manifests/$DEPLOY_TAG.list"
    rm -f "$TMP_MF"

  elif command -v sshpass >/dev/null 2>&1 && [[ -n "${PASS:-}" ]]; then
    echo "[$DESC] 使用 sshpass 部署"
    sshpass -p "$PASS" ssh $OPTS -o PreferredAuthentications=password "$USER@$HOST" "mkdir -p '$DIR'"
    
    if [[ "$UPLOAD_ONLY" == "1" ]]; then
      if command -v rsync >/dev/null 2>&1; then
        echo "[$DESC] 上传模式：rsync（无删除）"
        if ! sshpass -p "$PASS" rsync -avzh --progress \
          -e "ssh $OPTS -o PreferredAuthentications=password" \
          "$DIST_DIR"/ "$USER@$HOST:$DIR/"; then
          echo "[$DESC] rsync 失败（可能远程未安装 rsync），回退到 scp"
          sshpass -p "$PASS" scp $OPTS -o PreferredAuthentications=password -r "$DIST_DIR"/* "$USER@$HOST:$DIR/"
        fi
      else
        echo "[$DESC] 上传模式：scp（无删除）"
        sshpass -p "$PASS" scp $OPTS -o PreferredAuthentications=password -r "$DIST_DIR"/* "$USER@$HOST:$DIR/"
      fi
    else
      sshpass -p "$PASS" ssh $OPTS -o PreferredAuthentications=password "$USER@$HOST" "rm -rf '$DIR'/*"
      sshpass -p "$PASS" scp $OPTS -v -o PreferredAuthentications=password -r "$DIST_DIR"/* "$USER@$HOST:$DIR/"
    fi
    
    # 上传部署清单
    TMP_MF="$(mktemp -t deploy_manifest.XXXXXX)"; trap 'rm -f "$TMP_MF"' EXIT
    > "$TMP_MF"
    for d in assets static; do
      if [[ -d "$DIST_DIR/$d" ]]; then
        (cd "$DIST_DIR/$d" && find . -type f | sed "s#^\\./#${d}/#") >> "$TMP_MF"
      fi
    done
    sshpass -p "$PASS" ssh $OPTS -o PreferredAuthentications=password "$USER@$HOST" "mkdir -p '$DIR/.manifests' && touch '$DIR/.deploy_tags' && grep -Fxq '$DEPLOY_TAG' '$DIR/.deploy_tags' || echo '$DEPLOY_TAG' >> '$DIR/.deploy_tags'"
    sshpass -p "$PASS" scp $OPTS -o PreferredAuthentications=password "$TMP_MF" "$USER@$HOST:$DIR/.manifests/$DEPLOY_TAG.list"
    rm -f "$TMP_MF"

  else
    echo "[$DESC] 使用交互式部署（需手动输入密码）"
    ssh $OPTS "$USER@$HOST" "mkdir -p '$DIR'"
    if [[ "$UPLOAD_ONLY" == "1" ]]; then
      scp $OPTS -v -r "$DIST_DIR"/* "$USER@$HOST:$DIR/"
    else
      ssh $OPTS "$USER@$HOST" "rm -rf '$DIR'/*"
      scp $OPTS -v -r "$DIST_DIR"/* "$USER@$HOST:$DIR/"
    fi

    # 上传部署清单
    TMP_MF="$(mktemp -t deploy_manifest.XXXXXX)"; trap 'rm -f "$TMP_MF"' EXIT
    > "$TMP_MF"
    for d in assets static; do
      if [[ -d "$DIST_DIR/$d" ]]; then
        (cd "$DIST_DIR/$d" && find . -type f | sed "s#^\\./#${d}/#") >> "$TMP_MF"
      fi
    done
    ssh $OPTS "$USER@$HOST" "mkdir -p '$DIR/.manifests' && touch '$DIR/.deploy_tags' && grep -Fxq '$DEPLOY_TAG' '$DIR/.deploy_tags' || echo '$DEPLOY_TAG' >> '$DIR/.deploy_tags'"
    scp $OPTS "$TMP_MF" "$USER@$HOST:$DIR/.manifests/$DEPLOY_TAG.list"
    rm -f "$TMP_MF"
  fi

  # 远端清理
  if [[ "$UPLOAD_ONLY" == "1" && "$KEEP_COUNT" -gt 0 ]]; then
    echo "[$DESC] 执行远端资产清理，保留最近 ${KEEP_COUNT} 次"
    local CLEAN_CMD='set -e; REMOTE_DIR="'"$DIR"'"; assets="$REMOTE_DIR/assets"; static="$REMOTE_DIR/static"; tags_file="$REMOTE_DIR/.deploy_tags"; manifests="$REMOTE_DIR/.manifests"; if [ -d "$REMOTE_DIR" ]; then mkdir -p "$assets" "$static"; fi; if [ -f "$tags_file" ] && [ -d "$manifests" ]; then allow=$(tail -n '"$KEEP_COUNT"' "$tags_file"); if [ -n "$allow" ]; then keep_tmp=$(mktemp -t keep_manifest.XXXXXX); : > "$keep_tmp"; for t in $allow; do mf="$manifests/$t.list"; [ -f "$mf" ] && cat "$mf" >> "$keep_tmp"; done; sort -u "$keep_tmp" -o "$keep_tmp"; for t in $(cat "$tags_file"); do echo "$allow" | grep -Fqx "$t" && continue; mf="$manifests/$t.list"; if [ -f "$mf" ]; then while IFS= read -r f; do [ -n "$f" ] || continue; if ! grep -Fqx "$f" "$keep_tmp"; then echo "[CLEAN] 删除: $REMOTE_DIR/$f"; rm -f "$REMOTE_DIR/$f"; fi; done < "$mf"; rm -f "$mf"; fi; done; printf "%s\n" "$allow" > "$tags_file"; rm -f "$keep_tmp"; fi; fi; find "$assets" -type d -empty -delete; find "$static" -type d -empty -delete'
    
    if [[ "$USE_KEY" == "1" ]]; then
      ssh $OPTS -i "$KEY" -o PreferredAuthentications=publickey "$USER@$HOST" "$CLEAN_CMD"
    elif command -v sshpass >/dev/null 2>&1 && [[ -n "${PASS:-}" ]]; then
      sshpass -p "$PASS" ssh $OPTS -o PreferredAuthentications=password "$USER@$HOST" "$CLEAN_CMD"
    else
      echo "[$DESC] 需要手动输入密码执行清理..."
      ssh $OPTS "$USER@$HOST" "$CLEAN_CMD"
    fi
  fi
}

if [[ "$UPLOAD_ONLY" == "1" ]]; then
  echo "[3/4] 开始上传（安全模式：仅上传覆盖）"
else
  echo "[3/4] 开始上传（不安全：清空后上传）"
fi

# 执行主服务器部署
deploy_to_server "$SERVER_HOST" "$SERVER_USER" "$SERVER_PASS" "$REMOTE_DIR" "目标服务器"

echo "所有部署任务完成！"
exit 0
