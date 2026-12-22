#!/usr/bin/env bash
# 从 PEYT Dashboard 抽取 HeroUI 复刻源码，更新本仓库。
#
# 用法：
#   bash scripts/sync-from-dashboard.sh <dashboard-dir> <remake-dir>
# 默认：
#   <dashboard-dir> = ../PEYT Dashboard
#   <remake-dir>    = 当前仓库根目录
#
# 只同步「复刻源码」：components、lab demos/manifests、charts host、pro.css 与画廊 CSS。
# 不同步 README/LICENSE/deploy/.github/apps/lab/ProLab.tsx/lib/theme.ts。
set -euo pipefail

SCRIPT_DIR="$(cd "$(dirname "$0")" && pwd)"
REMAKE_DIR="$(cd "${2:-$SCRIPT_DIR/..}" && pwd)"
DASHBOARD_DIR="$(cd "${1:-$REMAKE_DIR/../PEYT Dashboard}" && pwd)"
SRC="$DASHBOARD_DIR/apps/web/src/pro"
STYLES="$DASHBOARD_DIR/apps/web/src/styles"
TARGET="$REMAKE_DIR/packages/react/src"

for p in "$SRC/components" "$STYLES/pro.css" "$DASHBOARD_DIR/apps/web/src/pages/dashboards/charts.tsx"   "$DASHBOARD_DIR/apps/web/src/components/AppTooltip.tsx" "$DASHBOARD_DIR/apps/web/src/components/DenseTooltip.tsx"; do
  if [ ! -e "$p" ]; then
    echo "missing source: $p" >&2
    exit 1
  fi
done

echo "dashboard: $DASHBOARD_DIR"
echo "remake:    $REMAKE_DIR"

# 1) 组件与组件局部 CSS
rm -rf "$TARGET/components"
mkdir -p "$TARGET/components"
cp -R "$SRC/components/." "$TARGET/components/"
# 复刻组件共用的 Tooltip 原语（dashboard 主应用组件，不属于 pro/components）
cp "$DASHBOARD_DIR/apps/web/src/components/AppTooltip.tsx" "$TARGET/components/AppTooltip.tsx"
cp "$DASHBOARD_DIR/apps/web/src/components/DenseTooltip.tsx" "$TARGET/components/DenseTooltip.tsx"

# Dashboard 冬季圣诞帽叠加层依赖站内登录态/活动数据，独立仓库用空实现占位
cat > "$TARGET/components/HatOverlay.tsx" <<'STUB'
// Standalone placeholder for the PEYT Dashboard winter hat overlay.
export default function HatOverlay(_props: {
  login?: string | null;
  hatYear?: number | null;
  className?: string;
}): null {
  return null;
}
STUB

# Dashboard 组件内的路径 → Remake 包内路径
find "$TARGET/components" -type f -name '*.tsx' -print0 | xargs -0 -r perl -pi -e '
  s#"\.\./\.\./lib/theme"#"../lib/theme"#g;
  s#"\.\./\.\./pages/dashboards/charts"#"../lib/charts"#g;
  s#"\.\./\.\./styles/pro\.css"#"../styles/pro.css"#g;
  s#"\.\./\.\./components/AppTooltip"#"./AppTooltip"#g;
  s#"\.\./\.\./components/DenseTooltip"#"./DenseTooltip"#g;
  s#"\.\./\.\./christmas/HatOverlay"#"./HatOverlay"#g;
'

# 2) 全局 token / 画廊样式
cp "$STYLES/pro.css" "$TARGET/styles/pro.css"
for f in base-gallery agent-gallery agent-dataviz agent-display docs; do
  cp "$STYLES/$f.css" "$TARGET/styles/$f.css"
done

# 3) 图表宿主（原样复制）
cp "$DASHBOARD_DIR/apps/web/src/pages/dashboards/charts.tsx" "$TARGET/lib/charts.tsx"

# 4) Lab demos / manifests / galleries
#    ProLab.tsx 是独立仓库的宿主壳，保留本仓库版本；其它 lab 文件由 dashboard 覆盖。
find "$TARGET/lab" -maxdepth 1 -type f \( -name '*.tsx' -o -name '*.ts' \) ! -name 'ProLab.tsx' -delete
for f in "$SRC"/*.tsx "$SRC"/*.ts; do
  [ -e "$f" ] || continue
  base="$(basename "$f")"
  [ "$base" = "ProLab.tsx" ] && continue
  cp "$f" "$TARGET/lab/$base"
done

find "$TARGET/lab" -maxdepth 1 -type f \( -name '*.tsx' -o -name '*.ts' \) ! -name 'ProLab.tsx' -print0 |
  xargs -0 -r perl -pi -e '
    s#from "\./components/#from "../components/#g;
    s#"\.\./pages/dashboards/charts"#"../lib/charts"#g;
    s#<span>PEYT Studio</span>#<span>HeroUI Pro Remake</span>#g;
    s/NoWint/Alex Chen/g;
  '

# 5) 重新生成公开入口（新组件文件自动进 barrel）
{
  echo '// HeroUI Pro Remake 组件公开入口。'
  echo '// 每个组件文件都在自己的源码里独立重写，不包含 HeroUI Pro 源码。'
  echo
  for f in "$TARGET"/components/*.tsx; do
    base="$(basename "$f" .tsx)"
    [ "$base" = "pro-carousel-demo" ] && continue
    echo "export * from \"./components/$base\";"
  done
} > "$TARGET/index.ts"

echo "sync complete"
echo "changed files:"
cd "$REMAKE_DIR"
git status --short 2>/dev/null || true