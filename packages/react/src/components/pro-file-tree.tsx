// HeroUI Pro 复刻 · FileTree（2026-12-05，按官方 Storybook 实测独立重写）
// 官方实测（iframe.html 计算样式）：
// - 根：flex 列 / padding 4 / overflow auto；行 sm 24 · md 28 · lg 36（= 2×行内距 + 行高）
// - 行：padding 2·6 / 4·8 / 6·10，字号 12·16 / 14·20 / 16·24，radius 8，cursor pointer
// - 内容区 gap 2，缩进 sm 10 / md 12 / lg 24（padding-left = 缩进 × (level-1)）
// - 箭头按钮 20×20 radius 6，内含 14×14 指示器；展开 rotate 90°，transition rotate .15s
// - 参考线 1px（前景 10%），落在各级父箭头中心（内容区左缘 +10，每深一级 + 缩进），跨整行高
// - 参考线三态：always 常显 / hover 整棵树悬停时淡入（opacity .15s）/ none 不渲染
// - 图标 14 / 16 / 20 muted；标签 padding 0 2、flex 1 1 0、溢出省略；附加信息 12px muted tabular-nums
// - 选中行与悬停行同为 soft 底色；箭头悬停底色 = 前景 4%（叠在行底色上）
// - 展开 / 折叠容器带 data-tree-motion-section：opacity 100ms cubic-bezier(.23,1,.32,1)，
//   高度按实测轨迹拟合为临界阻尼弹簧（ω≈13.5 rad/s）→ 500ms cubic-bezier(.3,.4,.2,.95)
import { useCallback, useMemo, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { Checkbox, Dropdown, Header, SearchField, Tooltip } from "@heroui/react";
import { FileCode, FileJson, FileText, Folder, FolderOpen, GripVertical, ListFilter, Settings } from "lucide-react";
import "../styles/pro.css";
import "./pro-file-tree.css";

export type ProFileTreeSize = "sm" | "md" | "lg";
export type ProFileTreeGuideLines = "always" | "hover" | "none";

export interface ProFileTreeItem {
  key: string;
  label: string;
  /** 图标；传函数可按展开态切换（文件夹开 / 合） */
  icon?: ReactNode | ((open: boolean) => ReactNode);
  /** 标签右侧的附加信息，如「1664 included」 */
  meta?: ReactNode;
  children?: ProFileTreeItem[];
}

export interface ProFileTreeProps {
  items: ProFileTreeItem[];
  size?: ProFileTreeSize;
  width?: number | string;
  maxHeight?: number;
  defaultExpandedKeys?: string[];
  guideLines?: ProFileTreeGuideLines;
  /** 自定义展开指示器，替换默认箭头 */
  indicator?: ReactNode;
  selectionMode?: "none" | "single" | "multiple";
  defaultSelectedKeys?: string[];
  selectedKeys?: string[];
  onSelectionChange?: (keys: string[]) => void;
  /** 选中指示器（复选框）；默认跟随 selectionMode */
  showCheckboxes?: boolean;
  reducedMotion?: boolean;
  draggable?: boolean;
  /** 同级拖拽排序：parentKey 为 null 表示根级 */
  onReorder?: (parentKey: string | null, from: number, to: number) => void;
  ariaLabel?: string;
}

interface Row {
  item: ProFileTreeItem;
  level: number;
  parentKey: string | null;
  index: number;
  setSize: number;
  hasChildren: boolean;
}

interface TreeCtx {
  size: ProFileTreeSize;
  expanded: Set<string>;
  selected: Set<string>;
  focusedKey: string | null;
  guideLines: ProFileTreeGuideLines;
  showCheckboxes: boolean;
  indicator: ReactNode | undefined;
  selectionMode: "none" | "single" | "multiple";
  draggable: boolean;
  rows: Row[];
  dragKey: string | null;
  dropKey: string | null;
  dropEdge: "before" | "after";
  toggle: (key: string) => void;
  select: (key: string) => void;
  focusRow: (key: string) => void;
  registerRow: (key: string, el: HTMLDivElement | null) => void;
  onRowKeyDown: (event: KeyboardEvent<HTMLDivElement>, row: Row) => void;
  setDragKey: (key: string | null) => void;
  setDrop: (key: string | null, edge: "before" | "after") => void;
  onDrop: (targetKey: string, edge: "before" | "after") => void;
}

function flatten(items: ProFileTreeItem[], expanded: Set<string>, level = 1, parentKey: string | null = null): Row[] {
  const rows: Row[] = [];
  items.forEach((item, index) => {
    const hasChildren = (item.children?.length ?? 0) > 0;
    rows.push({ item, level, parentKey, index, setSize: items.length, hasChildren });
    if (hasChildren && expanded.has(item.key)) rows.push(...flatten(item.children ?? [], expanded, level + 1, item.key));
  });
  return rows;
}

/** 展开 / 折叠容器：grid 行 1fr ↔ 0fr 做高度动画，折叠后内容不参与交互。 */
function TreeSection({ item, level, ctx }: { item: ProFileTreeItem; level: number; ctx: TreeCtx }) {
  const open = ctx.expanded.has(item.key);
  return (
    <div className="pro-file-tree__section" data-tree-motion-section="" data-open={open} role="presentation" aria-hidden={!open}>
      <div className="pro-file-tree__section-inner">
        <TreeBranch items={item.children ?? []} level={level + 1} parentKey={item.key} ctx={ctx} />
      </div>
    </div>
  );
}

function ChevronIndicator() {
  return (
    <svg className="pro-file-tree__indicator" viewBox="0 0 16 16" width={16} height={16} fill="none" aria-hidden="true">
      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function TreeBranch({ items, level, parentKey, ctx }: { items: ProFileTreeItem[]; level: number; parentKey: string | null; ctx: TreeCtx }) {
  return (
    <>
      {items.map((item, index) => (
        <TreeRow key={item.key} item={item} level={level} parentKey={parentKey} index={index} setSize={items.length} ctx={ctx} />
      ))}
    </>
  );
}

function TreeRow({ item, level, parentKey, index, setSize, ctx }: { item: ProFileTreeItem; level: number; parentKey: string | null; index: number; setSize: number; ctx: TreeCtx }) {
  const hasChildren = (item.children?.length ?? 0) > 0;
  const open = ctx.expanded.has(item.key);
  const isSelected = ctx.selected.has(item.key);
  const row: Row = { item, level, parentKey, index, setSize, hasChildren };
  const icon = typeof item.icon === "function" ? item.icon(open) : item.icon;
  const isDrop = ctx.dropKey === item.key;
  return (
    <>
      <div
        ref={(el) => ctx.registerRow(item.key, el)}
        className={`pro-file-tree__item pro-file-tree__item--${ctx.size}`}
        role="row"
        aria-level={level}
        aria-posinset={index + 1}
        aria-setsize={setSize}
        aria-label={item.label}
        aria-expanded={hasChildren ? open : undefined}
        aria-selected={ctx.selectionMode === "none" ? undefined : isSelected}
        data-level={level}
        data-key={item.key}
        data-expanded={hasChildren ? open : undefined}
        data-has-child-items={hasChildren ? "true" : undefined}
        data-selected={isSelected ? "true" : undefined}
        data-focused={ctx.focusedKey === item.key ? "true" : undefined}
        data-drop={isDrop ? ctx.dropEdge : undefined}
        data-selection-mode={ctx.selectionMode === "none" ? undefined : ctx.selectionMode}
        data-allows-dragging={ctx.draggable ? "true" : undefined}
        tabIndex={ctx.focusedKey === item.key || (ctx.focusedKey === null && level === 1 && index === 0) ? 0 : -1}
        draggable={ctx.draggable}
        onClick={() => {
          ctx.focusRow(item.key);
          ctx.select(item.key);
          // 2026-12-07 用户：点整行就展开/收起；多选态例外（那时点行是勾选，展开只走箭头）
          if (hasChildren && ctx.selectionMode !== "multiple") ctx.toggle(item.key);
        }}
        onKeyDown={(event) => ctx.onRowKeyDown(event, row)}
        onDragStart={(event) => {
          event.dataTransfer.effectAllowed = "move";
          event.dataTransfer.setData("text/plain", item.key);
          ctx.setDragKey(item.key);
        }}
        onDragOver={(event) => {
          if (ctx.dragKey === null || ctx.dragKey === item.key) return;
          event.preventDefault();
          event.dataTransfer.dropEffect = "move";
          const box = event.currentTarget.getBoundingClientRect();
          ctx.setDrop(item.key, event.clientY - box.top < box.height / 2 ? "before" : "after");
        }}
        onDragLeave={() => {
          if (ctx.dropKey === item.key) ctx.setDrop(null, "before");
        }}
        onDrop={(event) => {
          event.preventDefault();
          ctx.onDrop(item.key, event.clientY - event.currentTarget.getBoundingClientRect().top < event.currentTarget.getBoundingClientRect().height / 2 ? "before" : "after");
        }}
        onDragEnd={() => {
          ctx.setDragKey(null);
          ctx.setDrop(null, "before");
        }}
      >
        <div className="pro-file-tree__cell" role="gridcell" aria-colindex={1}>
          <div className="pro-file-tree__content" style={{ paddingLeft: `calc(var(--pro-file-tree-indent) * ${level - 1})` }}>
            {ctx.guideLines === "none" || level < 2
              ? null
              : Array.from({ length: level - 1 }, (_, k) => (
                  <span
                    key={k}
                    aria-hidden="true"
                    className={`pro-file-tree__guide${ctx.guideLines === "hover" ? " pro-file-tree__guide--hover" : ""}`}
                    style={{ left: `calc(var(--pro-file-tree-indent) * ${k} + 10px)` }}
                  />
                ))}
            {ctx.draggable ? (
              <Tooltip delay={0} closeDelay={0}>
                <Tooltip.Trigger
                  render={(props) => {
                    const { ref, ...rest } = props;
                    return (
                      <button
                        {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
                        ref={ref as Ref<HTMLButtonElement>}
                        type="button"
                        className="pro-file-tree__drag-handle"
                        tabIndex={-1}
                        aria-label={`拖动 ${item.label}`}
                        data-slot="file-tree-drag-handle"
                      >
                        <GripVertical size={14} aria-hidden="true" />
                      </button>
                    );
                  }}
                />
                <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
                  拖动排序
                </Tooltip.Content>
              </Tooltip>
            ) : null}
            {ctx.showCheckboxes ? (
              <span className="pro-file-tree__checkbox" data-slot="file-tree-checkbox" onClick={(event) => event.stopPropagation()}>
                <Checkbox isSelected={isSelected} onChange={() => ctx.select(item.key)} variant="primary" aria-label={`选择 ${item.label}`}>
                  <Checkbox.Content>
                    <Checkbox.Control>
                      <Checkbox.Indicator />
                    </Checkbox.Control>
                  </Checkbox.Content>
                </Checkbox>
              </span>
            ) : null}
            {hasChildren ? (
              <button
                type="button"
                className="pro-file-tree__chevron"
                tabIndex={-1}
                aria-label={open ? "折叠" : "展开"}
                data-expanded={open}
                onClick={(event) => {
                  event.stopPropagation();
                  ctx.toggle(item.key);
                }}
              >
                {ctx.indicator ?? <ChevronIndicator />}
              </button>
            ) : (
              <span className="pro-file-tree__chevron pro-file-tree__chevron--leaf" aria-hidden="true" />
            )}
            <span className="pro-file-tree__icon" data-slot="file-tree-icon" aria-hidden="true">
              {icon}
            </span>
            <span className="pro-file-tree__label" data-slot="file-tree-label">
              {item.meta === undefined ? (
                item.label
              ) : (
                <span className="pro-file-tree__label-row">
                  <span className="pro-file-tree__label-text">{item.label}</span>
                  <span className="pro-file-tree__meta">{item.meta}</span>
                </span>
              )}
            </span>
          </div>
        </div>
      </div>
      {hasChildren ? <TreeSection item={item} level={level} ctx={ctx} /> : null}
    </>
  );
}

export function ProFileTree({
  items,
  size = "md",
  width,
  maxHeight,
  defaultExpandedKeys = [],
  guideLines = "always",
  indicator,
  selectionMode = "none",
  defaultSelectedKeys = [],
  selectedKeys,
  onSelectionChange,
  showCheckboxes,
  reducedMotion = false,
  draggable = false,
  onReorder,
  ariaLabel = "Project structure",
}: ProFileTreeProps) {
  const [expanded, setExpanded] = useState(() => new Set(defaultExpandedKeys));
  const [innerSelected, setInnerSelected] = useState(() => new Set(defaultSelectedKeys));
  const [focusedKey, setFocusedKey] = useState<string | null>(null);
  const [dragKey, setDragKey] = useState<string | null>(null);
  const [dropKey, setDropKey] = useState<string | null>(null);
  const [dropEdge, setDropEdge] = useState<"before" | "after">("before");
  const rowRefs = useRef(new Map<string, HTMLDivElement>());

  const selected = useMemo(() => new Set(selectedKeys ?? innerSelected), [selectedKeys, innerSelected]);
  const rows = useMemo(() => flatten(items, expanded), [items, expanded]);
  const checkboxes = showCheckboxes ?? selectionMode !== "none";

  const toggle = useCallback((key: string) => {
    setExpanded((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  }, []);

  const select = useCallback(
    (key: string) => {
      if (selectionMode === "none") return;
      const next = new Set(selected);
      if (selectionMode === "single") {
        next.clear();
        next.add(key);
      } else if (next.has(key)) next.delete(key);
      else next.add(key);
      setInnerSelected(next);
      onSelectionChange?.([...next]);
    },
    [selectionMode, selected, onSelectionChange],
  );

  const focusRow = useCallback((key: string) => {
    setFocusedKey(key);
    rowRefs.current.get(key)?.focus();
  }, []);

  const registerRow = useCallback((key: string, el: HTMLDivElement | null) => {
    if (el) rowRefs.current.set(key, el);
    else rowRefs.current.delete(key);
  }, []);

  const onRowKeyDown = useCallback(
    (event: KeyboardEvent<HTMLDivElement>, row: Row) => {
      const index = rows.findIndex((r) => r.item.key === row.item.key);
      const go = (key: string | undefined) => {
        if (key === undefined) return;
        event.preventDefault();
        focusRow(key);
      };
      switch (event.key) {
        case "ArrowDown":
          go(rows[index + 1]?.item.key);
          break;
        case "ArrowUp":
          go(rows[index - 1]?.item.key);
          break;
        case "Home":
          go(rows[0]?.item.key);
          break;
        case "End":
          go(rows[rows.length - 1]?.item.key);
          break;
        case "ArrowRight":
          if (row.hasChildren && !expanded.has(row.item.key)) {
            event.preventDefault();
            toggle(row.item.key);
          } else if (row.hasChildren) go(rows[index + 1]?.item.key);
          break;
        case "ArrowLeft":
          if (row.hasChildren && expanded.has(row.item.key)) {
            event.preventDefault();
            toggle(row.item.key);
          } else if (row.parentKey !== null) go(row.parentKey);
          break;
        case "Enter":
          event.preventDefault();
          if (row.hasChildren) toggle(row.item.key);
          else select(row.item.key);
          break;
        case " ":
          event.preventDefault();
          select(row.item.key);
          break;
        default:
      }
    },
    [rows, expanded, toggle, select, focusRow],
  );

  const setDrop = useCallback((key: string | null, edge: "before" | "after") => {
    setDropKey(key);
    setDropEdge(edge);
  }, []);

  const onDrop = useCallback(
    (targetKey: string, edge: "before" | "after") => {
      const from = rows.find((r) => r.item.key === dragKey);
      const to = rows.find((r) => r.item.key === targetKey);
      setDragKey(null);
      setDropKey(null);
      if (!from || !to || from.item.key === to.item.key || from.parentKey !== to.parentKey) return;
      const target = edge === "after" ? to.index + 1 : to.index;
      onReorder?.(from.parentKey, from.index, target > from.index ? target - 1 : target);
    },
    [rows, dragKey, onReorder],
  );

  const ctx: TreeCtx = {
    size,
    expanded,
    selected,
    focusedKey,
    guideLines,
    showCheckboxes: checkboxes,
    indicator,
    selectionMode,
    draggable,
    rows,
    dragKey,
    dropKey,
    dropEdge,
    toggle,
    select,
    focusRow,
    registerRow,
    onRowKeyDown,
    setDragKey,
    setDrop,
    onDrop,
  };

  return (
    <div
      className={`pro-file-tree pro-file-tree--${size}`}
      role="treegrid"
      aria-label={ariaLabel}
      aria-multiselectable={selectionMode === "multiple" ? true : undefined}
      data-selection-mode={selectionMode === "none" ? undefined : selectionMode}
      data-allows-dragging={draggable ? "true" : undefined}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      data-guide-lines={guideLines}
      tabIndex={0}
      style={{ width, maxHeight }}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "ArrowDown" || event.key === "ArrowRight") {
          event.preventDefault();
          focusRow(rows[0]?.item.key ?? "");
        }
      }}
    >
      <TreeBranch items={items} level={1} parentKey={null} ctx={ctx} />
    </div>
  );
}

// ---------------------------------------------------------------- 示例数据
const folder = (key: string, label: string, children?: ProFileTreeItem[], meta?: ReactNode): ProFileTreeItem => ({
  key,
  label,
  children,
  meta,
  icon: (open) => (open ? <FolderOpen /> : <Folder />),
});
const file = (key: string, label: string, meta?: ReactNode): ProFileTreeItem => ({
  key,
  label,
  meta,
  icon: label.endsWith(".json") || label.endsWith(".jsonc") ? <FileJson /> : /\.(tsx?|jsx?|mjs|css)$/.test(label) ? <FileCode /> : label.endsWith(".env") ? <Settings /> : <FileText />,
});
const plain = (key: string, label: string, children?: ProFileTreeItem[]): ProFileTreeItem => ({ key, label, children });

const DEFAULT_TREE: ProFileTreeItem[] = [
  plain("apps", "apps", [
    plain("frontend", "frontend", [
      plain("fe-package", "package.json"),
      plain("fe-tsconfig", "tsconfig.json"),
      plain("fe-src", "src", [plain("fe-src-app", "app.tsx"), plain("fe-src-main", "main.tsx")]),
    ]),
    plain("api", "api", [
      plain("api-package", "package.json"),
      plain("api-src", "src", [plain("api-src-index", "index.ts")]),
    ]),
  ]),
  plain("packages", "packages", [
    plain("packages-react", "react", [
      plain("pr-package", "package.json"),
      plain("pr-src", "src", [plain("pr-src-index", "index.ts")]),
    ]),
  ]),
  plain("claude", ".claude", [plain("claude-skills", "skills", [plain("claude-skills-a", "peyt-studio-dev")])]),
  plain("readme", "README.md"),
  plain("agents", "AGENTS.md"),
  plain("root-package", "package.json"),
  plain("root-tsconfig", "tsconfig.json"),
];
const DEFAULT_EXPANDED = ["apps", "frontend", "api", "packages", "packages-react", "claude"];

const ICON_TREE: ProFileTreeItem[] = [
  folder("src", "src", [
    folder("components", "components", [file("button", "button.tsx"), file("card", "card.tsx"), file("button-css", "button.css")]),
    folder("utils", "utils", [file("compose", "compose.ts"), file("cn", "cn.ts")]),
    file("index", "index.ts"),
  ]),
  file("package-json", "package.json"),
  file("tsconfig-json", "tsconfig.json"),
  file("readme-md", "README.md"),
  file("env", ".env"),
];
const ICON_EXPANDED = ["src", "components", "utils"];

const MULTI_TREE: ProFileTreeItem[] = [
  plain("src", "src", [
    plain("components", "components", [plain("button", "button.tsx"), plain("card", "card.tsx"), plain("modal", "modal.tsx")]),
    plain("utils", "utils", [plain("compose", "compose.ts"), plain("cn", "cn.ts")]),
  ]),
  plain("readme", "README.md"),
];

const DYNAMIC_TREE: ProFileTreeItem[] = [
  plain("apps", "apps", [
    plain("frontend", "frontend", [plain("fe-layout", "layout.tsx"), plain("fe-page", "page.tsx"), plain("fe-globals", "globals.css")]),
    plain("api", "api", [plain("api-index", "index.ts"), plain("api-package", "package.json")]),
  ]),
  plain("packages", "packages", [plain("react-pkg", "react", [plain("react-index", "index.ts"), plain("react-package", "package.json")])]),
  plain("root-readme", "README.md"),
  plain("root-agents", "AGENTS.md"),
  plain("root-package", "package.json"),
];

const CUSTOM_TREE: ProFileTreeItem[] = [
  folder("src", "src", [
    folder("components", "components", [file("button", "button.tsx"), file("card", "card.tsx")]),
    file("index", "index.ts"),
  ]),
  file("package-json", "package.json"),
  file("readme-md", "README.md"),
];

const CHECK_TREE: ProFileTreeItem[] = [
  folder("root", "heroui-inc/heroui.pro", [
    folder("cursor", ".cursor", undefined, "5 included"),
    folder("github", ".github"),
    folder("husky", ".husky"),
    folder("vscode", ".vscode"),
    folder("apps", "apps", [
      folder("api", "api", undefined, "104 included"),
      folder("campaigns", "campaigns", undefined, "23 included"),
      folder("docs", "docs", [
        folder("content", "content", undefined, "99 included"),
        folder("public", "public"),
        folder("scripts", "scripts"),
        folder("skills", "skills"),
        folder("src", "src", undefined, "145 included"),
      ], "248 included"),
    ], "812 included"),
    folder("packages", "packages", undefined, "416 included"),
  ], "1664 included"),
];

const PR_TREE: ProFileTreeItem[] = [
  folder("apps", "apps", [
    folder("api", "api", [
      folder("src", "src", [
        folder("src-lib", "lib"),
        folder("src-routes", "routes"),
        folder("tests", "tests", [
          folder("middlewares", "middlewares", [file("t1", "cliAuthMiddleware.spec.ts")]),
          folder("tests-routes", "routes", [file("t2", "license-key.spec.ts")]),
          folder("services", "services", [file("t3", "projectService.spec.ts")]),
          folder("tests-utils", "utils", [file("t4", "email.spec.ts")]),
        ]),
        file("s1", "auth.ts"),
        file("s2", "index.ts"),
        file("s3", "openapi.ts"),
        file("s4", "wrangler.jsonc"),
      ]),
    ]),
    folder("frontend", "frontend/src", [
      folder("app", "app", [folder("app-dashboard", "dashboard"), folder("invite", "invite/[token]")]),
      folder("components", "components", [
        folder("components-dashboard", "dashboard", [file("f3", "dashboard-sidebar.tsx")]),
        folder("license-keys", "license-keys", [file("f4", "create-license-key-modal.tsx")]),
      ]),
      folder("frontend-lib", "lib", [file("f5", "license-key-api.ts")]),
    ]),
  ]),
];

const DRAG_TREE: ProFileTreeItem[] = [
  folder("src", "src", [
    folder("components", "components", [file("button", "button.tsx"), file("card", "card.tsx"), file("modal", "modal.tsx")]),
    folder("utils", "utils", [file("compose", "compose.ts"), file("cn", "cn.ts")]),
    file("index", "index.ts"),
  ]),
  file("package-json", "package.json"),
  file("tsconfig-json", "tsconfig.json"),
  file("readme-md", "README.md"),
];

const EXTENSIONS = [".jsonc", ".ts", ".tsx"];
const PR_EXTRA = ["Deleted files", "Viewed files"];

function spliceList(list: ProFileTreeItem[], from: number, to: number): ProFileTreeItem[] {
  const next = [...list];
  const moved = next.splice(from, 1)[0];
  if (!moved) return list;
  next.splice(to, 0, moved);
  return next;
}

/** 在整棵树里找到 parentKey 这一层，把第 from 项挪到第 to 项。 */
function reorder(items: ProFileTreeItem[], parentKey: string | null, from: number, to: number): ProFileTreeItem[] {
  if (parentKey === null) return spliceList(items, from, to);
  return items.map((item) => {
    if (item.key === parentKey) return { ...item, children: spliceList(item.children ?? [], from, to) };
    if (item.children?.length) return { ...item, children: reorder(item.children, parentKey, from, to) };
    return item;
  });
}

function filterTree(items: ProFileTreeItem[], query: string, extensions: Set<string>): ProFileTreeItem[] {
  const needle = query.trim().toLowerCase();
  const out: ProFileTreeItem[] = [];
  for (const item of items) {
    const children = filterTree(item.children ?? [], needle, extensions);
    const isFile = (item.children?.length ?? 0) === 0;
    const ext = item.label.includes(".") ? `.${item.label.split(".").pop()}` : "";
    const extOk = !isFile || extensions.size === 0 || extensions.has(ext) || ext === "";
    const textOk = needle === "" || item.label.toLowerCase().includes(needle);
    if ((textOk && extOk) || children.length > 0) out.push({ ...item, children });
  }
  return out;
}

function Section({ title, note, children, plain: isPlain }: { title: string; note: string; children: ReactNode; plain?: boolean }) {
  return (
    <section className="pro-section">
      <div className="pro-section__head">
        <h2>{title}</h2>
        <span>{note}</span>
      </div>
      <div className={isPlain === true ? "pro-demo pro-demo--plain" : "pro-demo"}>{children}</div>
    </section>
  );
}

function flattenAll(items: ProFileTreeItem[]): ProFileTreeItem[] {
  return items.flatMap((item) => [item, ...flattenAll(item.children ?? [])]);
}

function MultiSelectionDemo() {
  const [selected, setSelected] = useState<string[]>([]);
  const names = flattenAll(MULTI_TREE)
    .filter((item) => selected.includes(item.key))
    .map((item) => item.label);
  return (
    <div className="pro-file-tree-demo pro-file-tree-demo--center">
      <ProFileTree
        items={MULTI_TREE}
        width={280}
        selectionMode="multiple"
        selectedKeys={selected}
        onSelectionChange={setSelected}
        defaultExpandedKeys={["src", "components"]}
        ariaLabel="Selectable file tree"
      />
      <p className="pro-file-tree-demo__caption">Selected: {names.length === 0 ? "none" : names.join(", ")}</p>
    </div>
  );
}

function PrReviewDemo() {
  const [query, setQuery] = useState("");
  const [extensions, setExtensions] = useState<string[]>(() => [...EXTENSIONS, ...PR_EXTRA]);
  const [expanded] = useState(
    () => new Set(["apps", "api", "src", "tests", "middlewares", "tests-routes", "services", "tests-utils", "frontend", "app", "components", "components-dashboard", "license-keys", "frontend-lib"]),
  );
  const items = useMemo(() => filterTree(PR_TREE, query, new Set(extensions.filter((key) => key.startsWith(".")))), [query, extensions]);
  return (
    <div className="pro-file-tree-demo pro-file-tree-demo--pr">
      <div className="pro-file-tree-demo__toolbar">
        <SearchField value={query} onChange={setQuery} aria-label="Filter files" className="pro-file-tree-demo__search">
          <SearchField.Group>
            <SearchField.SearchIcon aria-hidden="true" />
            <SearchField.Input placeholder="Filter files..." />
            <SearchField.ClearButton aria-label="Clear search" />
          </SearchField.Group>
        </SearchField>
        <Dropdown>
          <Dropdown.Trigger aria-label="File extensions" className="pro-file-tree-demo__filter">
            <ListFilter size={16} aria-hidden="true" />
          </Dropdown.Trigger>
          <Dropdown.Popover placement="bottom end">
            <Dropdown.Menu selectionMode="multiple" selectedKeys={extensions} onSelectionChange={(next) => setExtensions([...next].map(String))}>
              <Dropdown.Section>
                <Header>File extensions</Header>
                {[...EXTENSIONS, ...PR_EXTRA].map((key) => (
                  <Dropdown.Item key={key} id={key} textValue={key}>
                    <Dropdown.ItemIndicator />
                    {key}
                  </Dropdown.Item>
                ))}
              </Dropdown.Section>
            </Dropdown.Menu>
          </Dropdown.Popover>
        </Dropdown>
      </div>
      <ProFileTree items={items} defaultExpandedKeys={[...expanded]} ariaLabel="Pull request files" guideLines="hover" />
    </div>
  );
}

function DragDemo() {
  const [items, setItems] = useState<ProFileTreeItem[]>(DRAG_TREE);
  return (
    <ProFileTree
      items={items}
      width={300}
      defaultExpandedKeys={["src", "components", "utils"]}
      selectionMode="multiple"
      draggable
      onReorder={(parentKey, from, to) => setItems((prev) => reorder(prev, parentKey, from, to))}
      ariaLabel="Draggable file tree"
    />
  );
}

const TRIANGLE = (
  <svg className="pro-file-tree__indicator" viewBox="0 0 16 16" width={16} height={16} aria-hidden="true">
    <path d="M5.5 4.4v7.2a.5.5 0 0 0 .77.42l5.5-3.6a.5.5 0 0 0 0-.84l-5.5-3.6a.5.5 0 0 0-.77.42Z" fill="currentColor" />
  </svg>
);

/** /pro/file-tree 页面。 */
export function ProFileTreePage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">数据展示</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>FileTree</h1>
        <p>role=treegrid 的文件树：md 行高 28、圆角 8，每级一条参考线，展开折叠带高度与透明度动画；支持图标、多选、复选框、拖拽与键盘导航。</p>
      </header>

      <Section title="默认" note="官方 Default · 320 宽 / 最高 420 · 无图标">
        <ProFileTree items={DEFAULT_TREE} width={320} maxHeight={420} defaultExpandedKeys={DEFAULT_EXPANDED} />
      </Section>

      <Section title="带图标" note="官方 With Icons · 300 宽 · 文件夹开合两态">
        <ProFileTree items={ICON_TREE} width={300} defaultExpandedKeys={ICON_EXPANDED} ariaLabel="Project structure with icons" />
      </Section>

      <Section title="多选" note="官方 Multiple Selection · 280 宽 · 选中行底色 = soft">
        <MultiSelectionDemo />
      </Section>

      <Section title="尺寸" note="官方 Sizes · sm 24 / md 28 / lg 36">
        <div className="pro-file-tree-demo__grid">
          {(["sm", "md", "lg"] as const).map((size) => (
            <div key={size} className="pro-file-tree-demo__cell">
              <span className="pro-file-tree-demo__label">{size}</span>
              <ProFileTree items={ICON_TREE} size={size} defaultExpandedKeys={ICON_EXPANDED} ariaLabel={`${size} file tree`} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="动态集合" note="官方 Dynamic Collection · 300 宽 / 最高 380">
        <ProFileTree items={DYNAMIC_TREE} width={300} maxHeight={380} defaultExpandedKeys={["apps", "frontend", "packages", "react-pkg"]} ariaLabel="Dynamic file tree" />
      </Section>

      <Section title="自定义指示器" note="官方 Custom Indicator · 300 宽 · 实心三角">
        <ProFileTree items={CUSTOM_TREE} width={300} indicator={TRIANGLE} defaultExpandedKeys={["src", "components"]} ariaLabel="Custom indicator file tree" />
      </Section>

      <Section title="参考线" note="官方 Guide Lines · always / hover / none">
        <div className="pro-file-tree-demo__grid">
          {(["always", "hover", "none"] as const).map((mode) => (
            <div key={mode} className="pro-file-tree-demo__cell">
              <span className="pro-file-tree-demo__label">{mode}</span>
              <ProFileTree items={ICON_TREE} guideLines={mode} defaultExpandedKeys={ICON_EXPANDED} ariaLabel={`${mode} guide lines`} />
            </div>
          ))}
        </div>
      </Section>

      <Section title="PR 文件评审" note="官方 PR File Review · 筛选 + 扩展名过滤">
        <PrReviewDemo />
      </Section>

      <Section title="减少动效" note="官方 Reduced Motion · 关闭展开动画">
        <ProFileTree items={DEFAULT_TREE} width={320} maxHeight={420} reducedMotion defaultExpandedKeys={DEFAULT_EXPANDED} ariaLabel="Project structure" />
      </Section>

      <Section title="带复选框" note="官方 With Checkboxes · 460 宽 · 右侧计数">
        <ProFileTree
          items={CHECK_TREE}
          width={460}
          selectionMode="multiple"
          defaultSelectedKeys={["root"]}
          defaultExpandedKeys={["root", "apps", "docs"]}
          ariaLabel="Repository files"
        />
      </Section>

      <Section title="拖拽排序" note="官方 Drag And Drop · 300 宽 · 同级拖拽">
        <DragDemo />
      </Section>
    </div>
  );
}
