#!/usr/bin/env node
// Cloudflare Access SSH ProxyCommand 的缓冲包装：
// OpenSSH 会在 stdio 建好后立刻写出 client banner；cloudflared access ssh 在
// WebSocket 就绪前收到 stdin 会直接 EOF。这里先缓冲 stdin，收到服务端 banner
// 后再把缓冲和新数据转给 cloudflared，适用于 NAS 的公网 SSH 隧道。
//
// 用法：
//   NAS_SSH_PROXY_COMMAND="node $PWD/scripts/cf-ssh-proxy.mjs ssh.yzjtiantian.cn" \
//     bash scripts/deploy-nas.sh nas
import { spawn } from "node:child_process";

const host = process.argv[2] ?? "ssh.yzjtiantian.cn";
const child = spawn("cloudflared", ["access", "ssh", "--hostname", host], {
  stdio: ["pipe", "pipe", "inherit"],
  env: process.env,
});

let open = false;
const pending = [];

process.stdin.on("data", (chunk) => {
  if (open) child.stdin.write(chunk);
  else pending.push(chunk);
});
process.stdin.on("end", () => {
  if (open) child.stdin.end();
  else pending.push(null);
});
process.stdin.resume();

child.stdout.on("data", (chunk) => {
  if (!open) {
    open = true;
    for (const item of pending) {
      if (item === null) child.stdin.end();
      else child.stdin.write(item);
    }
    pending.length = 0;
  }
  process.stdout.write(chunk);
});

child.on("error", (err) => {
  console.error("cloudflared spawn failed:", err.message);
  process.exit(1);
});
child.on("exit", (code) => process.exit(code ?? 0));
