# NAS / Cloudflare 部署

当前公网地址：<https://lab.peyt.org/heroui/>

## 架构

```text
Internet
  └─ lab.peyt.org
       └─ Cloudflare Tunnel (cloudflared-peyt)
            ├─ /            → peyt-dashboard-preview:3211   (existing)
            └─ /heroui/*    → heroui-pro-remake:80        (this repo)
                                 └─ nginx:alpine
                                      └─ ~/heroui-pro-remake/site
```

- 静态产物按 `/heroui/` 作为 Vite `base` 构建，前端路由使用同一 basename。
- nginx 只暴露 `/heroui/`；`/` 返回 302 到 `/heroui/`，SPA 深链回落到 `index.html`。
- 隧道入口规则位于 NAS 的 `~/.cloudflared/peyt-account.yml`，由容器 `cloudflared-peyt` 读取。

## 日常部署

```bash
bash scripts/deploy-nas.sh nas
```

如果本机的 `ssh nas` 因 Cloudflare Access 在 banner 阶段断开，用仓库里的
`scripts/cf-ssh-proxy.mjs`（先缓冲 stdin，收到服务端 banner 后再转发）：

```bash
export TUNNEL_TRANSPORT_PROTOCOL=http2
export HTTPS_PROXY=http://127.0.0.1:7897
export HTTP_PROXY="$HTTPS_PROXY"
NAS_SSH_PROXY_COMMAND="node $PWD/scripts/cf-ssh-proxy.mjs ssh.yzjtiantian.cn" \
  bash scripts/deploy-nas.sh nas
```

脚本会：

1. 跑 `pnpm typecheck`；
2. 以 `--base=/heroui/` 构建 `apps/lab/dist`；
3. 打包、上传到 NAS 的 `~/heroui-pro-remake/staging/`；
4. 解压到 `site-new`，成功后原子切换 `site`；
5. 重建 `heroui-pro-remake` nginx 容器并做容器内健康检查。

旧版本保留在 `~/heroui-pro-remake/site-old`，回滚时交换 `site`/`site-old` 并重启容器即可。

## 首次部署 / 隧道规则

首次部署需要为现有 `lab.peyt.org` 主机名增加路径规则：

```bash
# 在 NAS 上执行（脚本会先备份 peyt-account.yml）
python3 ~/heroui-pro-remake/update-tunnel.py
docker restart cloudflared-peyt
```

新增规则必须位于 `lab.peyt.org` 的 catch-all 规则之前：

```yaml
- hostname: lab.peyt.org
  path: ^/heroui(/.*)?$
  service: http://heroui-pro-remake:80
  originRequest:
    connectTimeout: 30s
```

验证：

```bash
docker run --rm \
  -v "$HOME/.cloudflared/peyt-account.yml:/etc/cloudflared/config.yml:ro" \
  -v "$HOME/.cloudflared/7b505a02-5e65-423e-b891-faf64277496a.json:/etc/cloudflared/7b505a02-5e65-423e-b891-faf64277496a.json:ro" \
  072c067d25cc tunnel --config /etc/cloudflared/config.yml ingress validate
```

回滚隧道规则：恢复 `~/.cloudflared/peyt-account.yml.bak.heroui-*`，再 `docker restart cloudflared-peyt`。

## 前置条件

- NAS 已存在 `cloudflare-tunnel` Docker 网络；
- 已有 `cloudflared-peyt` 容器；
- 本机可通过 `ssh nas` 访问 NAS；
- 首次部署已拉取 `nginx:alpine`。