from datetime import datetime
from pathlib import Path

path = Path.home() / ".cloudflared" / "peyt-account.yml"
source = path.read_text(encoding="utf-8")
backup = path.with_name(path.name + ".bak.heroui-" + datetime.now().strftime("%Y%m%d-%H%M%S"))

# 已存在 /heroui 规则：只把旧容器名迁移到新容器名
if "path: ^/heroui" in source:
    if "http://peyt-heroui-replica:80" in source:
        backup.write_text(source, encoding="utf-8")
        path.write_text(
            source.replace("http://peyt-heroui-replica:80", "http://heroui-pro-remake:80"),
            encoding="utf-8",
        )
        print(f"migrated service to heroui-pro-remake; backup={backup.name}")
    else:
        print("tunnel rule already present")
    raise SystemExit(0)

needle = "- hostname: lab.peyt.org\n"
if source.count(needle) != 1:
    raise SystemExit("expected exactly one lab.peyt.org ingress rule")

rule = (
    "- hostname: lab.peyt.org\n"
    "  path: ^/heroui(/.*)?$\n"
    "  service: http://heroui-pro-remake:80\n"
    "  originRequest:\n"
    "    connectTimeout: 30s\n"
)

backup.write_text(source, encoding="utf-8")
path.write_text(source.replace(needle, rule + needle, 1), encoding="utf-8")
print(f"updated; backup={backup.name}")