#!/usr/bin/env bash
# 部署 HeroUI Pro Remake 到 NAS，并通过 Cloudflare Tunnel 暴露为
# https://lab.peyt.org/heroui/。
#
# 前置：
#   - 本机可 ssh "$REMOTE"（默认 nas）
#   - NAS 上已有 cloudflare-tunnel 网络和 cloudflared-peyt 容器
#   - 首次部署需要执行一次 deploy/update-tunnel.py 并重启 cloudflared-peyt
# 用法：
#   bash scripts/deploy-nas.sh [ssh别名]
set -euo pipefail

REMOTE="${REMOTE:-${1:-nas}}"
BASE="${BASE:-/heroui/}"
ROOT="$(cd "$(dirname "$0")/.." && pwd)"
REMOTE_DIR="heroui-pro-remake"
TARBALL="$(mktemp -t peyt-heroui-site.XXXXXX).tar.gz"
trap 'rm -f "$TARBALL"' EXIT

# 可选：把额外的 ssh/scp 选项放进 NAS_SSH_OPTS（例如本机需 HTTP2 代理时）
SSH_OPTS=(-o ConnectTimeout=20 -o BatchMode=yes)
if [ -n "${NAS_SSH_OPTS:-}" ]; then
  read -r -a EXTRA_SSH_OPTS <<< "${NAS_SSH_OPTS}"
  SSH_OPTS+=("${EXTRA_SSH_OPTS[@]}")
fi
if [ -n "${NAS_SSH_PROXY_COMMAND:-}" ]; then
  SSH_OPTS+=(-o "ProxyCommand=$NAS_SSH_PROXY_COMMAND")
fi

# 公网隧道偶发在 banner 阶段断开；部署动作都幂等，失败重试即可
retry() {
  local attempt=1
  until "$@"; do
    if [ "$attempt" -ge 8 ]; then
      return 1
    fi
    attempt=$((attempt + 1))
    sleep 10
  done
}

# 不走 scp：部分 Cloudflare SSH 代理会在 scp 握手阶段断开；ssh stdin 通道稳定。
upload_file() {
  local src="$1" dest="$2" attempt=1
  until cat "$src" | ssh "${SSH_OPTS[@]}" "$REMOTE" "cat > $dest"; do
    if [ "$attempt" -ge 8 ]; then
      return 1
    fi
    attempt=$((attempt + 1))
    sleep 10
  done
}

cd "$ROOT"

echo "==> typecheck"
pnpm typecheck

echo "==> build (base=$BASE)"
# Git Bash 会把 --base=/heroui/ 当成本地路径，必须关闭 MSYS 路径转换
MSYS_NO_PATHCONV=1 pnpm --filter @peyt/heroui-remake-lab exec tsc --noEmit
MSYS_NO_PATHCONV=1 pnpm --filter @peyt/heroui-remake-lab exec vite build --base="$BASE"
test -f apps/lab/dist/index.html

echo "==> pack"
tar -C apps/lab/dist -czf "$TARBALL" .

echo "==> upload"
retry ssh "${SSH_OPTS[@]}" "$REMOTE" "mkdir -p ~/$REMOTE_DIR/staging"
upload_file "$TARBALL" "~/$REMOTE_DIR/staging/site.tar.gz"
upload_file deploy/nginx.conf "~/$REMOTE_DIR/nginx.conf"

echo "==> atomic swap"
retry ssh "${SSH_OPTS[@]}" "$REMOTE" '
  set -e
  cd ~/heroui-pro-remake
  rm -rf site-new
  mkdir -p site-new
  tar -xzf staging/site.tar.gz -C site-new
  test -f site-new/index.html
  rm -rf site-old
  if [ -d site ]; then mv site site-old; fi
  mv site-new site
'

echo "==> recreate nginx container"
retry ssh "${SSH_OPTS[@]}" "$REMOTE" '
  set -e
  docker rm -f heroui-pro-remake >/dev/null 2>&1 || true
  docker run -d \
    --name heroui-pro-remake \
    --restart unless-stopped \
    --network cloudflare-tunnel \
    -v "$HOME/heroui-pro-remake/site:/usr/share/nginx/html/heroui:ro" \
    -v "$HOME/heroui-pro-remake/nginx.conf:/etc/nginx/conf.d/default.conf:ro" \
    nginx:alpine >/dev/null
  sleep 2
  docker exec heroui-pro-remake wget -qO- http://127.0.0.1/heroui/ >/dev/null
  echo "container healthy"
'

echo "==> public check"
curl -fsS --max-time 15 -o /dev/null -w "https://lab.peyt.org/heroui/ -> %{http_code}\n" \
  "https://lab.peyt.org/heroui/" || \
  echo "warning: 本机直连检查失败（可能需要代理），容器已部署完成"
echo "done: https://lab.peyt.org/heroui/"