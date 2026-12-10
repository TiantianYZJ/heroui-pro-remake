// HeroUI Pro 复刻 · FloatingTOC（2026-12-05）
// 官方 Storybook 实测（全部取自公开渲染结果，未复制官方样式表文本）：
//
// 触发条  span.floating-toc__trigger —— inline-flex / column / padding 4 / gap 12 / 宽 32；
//         悬停与按下官方都没有任何样式变化（transition 计算值 "all" 即 0s）。
// 横杠    span.floating-toc__bar 恒为 24×2，颜色与宽度写在 ::after 上：
//         激活 24×2 主色 oklch(0.6204 0.195 253.83)、非激活 16×2 边框色 oklch(0.9 0.004 286.32)，
//         圆角 4px，transition 0.15s cubic-bezier(0.4, 0, 0.2, 1)。
//         横杠对齐跟随 placement：right → flex-end，left → flex-start。
// 面板    div.floating-toc__content（portal，z-index 100000）—— padding 6、圆角 16、无边框、
//         底色 oklch(1 0 0)、overlay 阴影、overflow auto、max-height 取视口剩余空间；
//         相对触发条垂直居中，水平间隔 8；朝 placement 的另一侧展开。
// 目录项  button.floating-toc__item —— 32 高、padding 6px 12px（每级缩进 +12）、圆角 8、14/20、
//         默认 muted oklch(0.5517 0.0138 285.94)、激活主色、悬停底色 oklch(0.94 0.001 286.375)。
// 动效    进入 150ms：opacity 0→1、translateX(±4px) scale(.97) → none。
//         官方实测（MutationObserver 逐帧）：animation-name "enter"、0.15s、cubic-bezier(0, 0, 0.2, 1)，
//         首帧 matrix3d(scale .97, translateX 4px) / opacity 0，150ms 后 transform none / opacity 1。
//         退出 100ms：opacity 1→0、scale(1) → scale(.97)、无位移，同一条 cubic-bezier(0, 0, 0.2, 1)。
// 延迟    默认 open 200ms / close 300ms（官方 Custom Delays 的标签写明 "Default (200/300)"）。
import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useMemo,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";
import { Button } from "@heroui/react";
import "../styles/pro.css";
import "./pro-floating-toc.css";

export interface ProFloatingTocItem {
  id: string;
  label: string;
  /** 层级（1 起）；面板里每级多缩进 12px */
  level?: number;
}

export interface ProFloatingTocProps {
  items: ProFloatingTocItem[];
  activeId?: string;
  defaultActiveId?: string;
  onActiveChange?: (id: string) => void;
  onSelect?: (id: string) => void;
  /** 触发条所在的一侧；面板朝另一侧展开 */
  placement?: "right" | "left";
  /** 横杠对齐，默认跟随 placement */
  align?: "end" | "start";
  mode?: "hover" | "press";
  openDelay?: number;
  closeDelay?: number;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  /** 最多渲染多少根横杠；条目更多时按比例映射激活横杠 */
  maxBars?: number;
  /** 面板标题；传 false 不显示，缺省按层级自动决定 */
  title?: string | false;
  /** 固定 288 宽 + 320 高虚拟列表 */
  virtualized?: boolean;
}

const ITEM_HEIGHT = 32;
const VIEW_HEIGHT = 320;
const OVERSCAN = 4;
const PANEL_GAP = 8;
const VIEWPORT_EDGE = 12;
const EXIT_MS = 100;

export function ProFloatingToc({
  items,
  activeId,
  defaultActiveId,
  onActiveChange,
  onSelect,
  placement = "right",
  align,
  mode = "hover",
  openDelay = 200,
  closeDelay = 300,
  open,
  onOpenChange,
  maxBars = 20,
  title,
  virtualized = false,
}: ProFloatingTocProps) {
  const [innerActive, setInnerActive] = useState(() => defaultActiveId ?? items[0]?.id ?? "");
  const [innerOpen, setInnerOpen] = useState(false);
  const [rendered, setRendered] = useState(false);
  const [phase, setPhase] = useState<"enter" | "exit">("enter");
  const [coords, setCoords] = useState<{ top: number; left: number; maxHeight: number } | null>(
    null,
  );
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [scrollTop, setScrollTop] = useState(0);
  const triggerRef = useRef<HTMLSpanElement>(null);
  const panelRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const closeTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  const active = activeId ?? innerActive;
  const isOpen = open ?? innerOpen;
  const barAlign = align ?? (placement === "right" ? "end" : "start");
  const panelSide = placement === "right" ? "left" : "right";

  const clearTimers = useCallback(() => {
    if (openTimer.current) clearTimeout(openTimer.current);
    if (closeTimer.current) clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }, []);

  const requestOpen = useCallback(
    (next: boolean, immediate = false) => {
      clearTimers();
      const apply = () => {
        setInnerOpen(next);
        onOpenChange?.(next);
      };
      if (next) {
        if (immediate || openDelay === 0) apply();
        else openTimer.current = setTimeout(apply, openDelay);
      } else if (immediate || closeDelay === 0) apply();
      else closeTimer.current = setTimeout(apply, closeDelay);
    },
    [clearTimers, onOpenChange, openDelay, closeDelay],
  );

  useEffect(() => clearTimers, [clearTimers]);

  // 面板进出场：进入直接挂载并跑进入动画，收起等退出动画结束后再卸载
  useEffect(() => {
    if (isOpen) {
      setHost((triggerRef.current?.closest(".pro-lab") as HTMLElement | null) ?? document.body);
      setRendered(true);
      setPhase("enter");
      return;
    }
    if (!rendered) return;
    setPhase("exit");
    const timer = setTimeout(() => setRendered(false), EXIT_MS);
    return () => clearTimeout(timer);
  }, [isOpen, rendered]);

  const activeIndex = Math.max(
    0,
    items.findIndex((item) => item.id === active),
  );
  const barCount = Math.min(items.length, maxBars);
  const activeBar =
    items.length <= barCount
      ? activeIndex
      : Math.min(barCount - 1, Math.floor((activeIndex * barCount) / items.length));

  const heading = useMemo(() => {
    if (title === false) return null;
    if (typeof title === "string") return title;
    const hierarchical = items.some((item) => (item.level ?? 1) > 1);
    if (!hierarchical) return null;
    return items.length > 20 ? `Contents (${items.length} items)` : "Contents";
  }, [title, items]);

  // 面板定位：相对触发条垂直居中、朝另一侧间隔 8，夹在视口内
  useLayoutEffect(() => {
    if (!rendered) return;
    const update = () => {
      const trigger = triggerRef.current;
      const panel = panelRef.current;
      if (!trigger || !panel) return;
      const rect = trigger.getBoundingClientRect();
      const width = panel.offsetWidth;
      const height = panel.offsetHeight;
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const maxHeight = Math.max(160, vh - VIEWPORT_EDGE * 2);
      const rawLeft =
        panelSide === "left" ? rect.left - PANEL_GAP - width : rect.right + PANEL_GAP;
      const left = Math.max(VIEWPORT_EDGE, Math.min(rawLeft, vw - width - VIEWPORT_EDGE));
      const rawTop = rect.top + rect.height / 2 - height / 2;
      const top = Math.max(VIEWPORT_EDGE, Math.min(rawTop, vh - height - VIEWPORT_EDGE));
      setCoords({ top, left, maxHeight });
    };
    update();
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [rendered, panelSide, items, heading, virtualized, scrollTop]);

  const select = (id: string) => {
    setInnerActive(id);
    onActiveChange?.(id);
    onSelect?.(id);
  };

  const hoverProps =
    mode === "hover"
      ? {
          onPointerEnter: () => requestOpen(true),
          onPointerLeave: () => requestOpen(false),
        }
      : {};

  const windowStart = Math.max(0, Math.floor(scrollTop / ITEM_HEIGHT) - OVERSCAN);
  const windowEnd = Math.min(
    items.length,
    Math.ceil((scrollTop + VIEW_HEIGHT) / ITEM_HEIGHT) + OVERSCAN,
  );
  const visibleItems = virtualized ? items.slice(windowStart, windowEnd) : items;

  const renderItem = (item: ProFloatingTocItem, offset: number, absolute: boolean) => (
    <button
      key={item.id}
      type="button"
      className="pro-floating-toc__item"
      data-slot="floating-toc-item"
      data-active={item.id === active ? "true" : undefined}
      style={
        absolute
          ? { top: offset * ITEM_HEIGHT, paddingLeft: 12 + ((item.level ?? 1) - 1) * 12 }
          : { paddingLeft: 12 + ((item.level ?? 1) - 1) * 12 }
      }
      onClick={() => select(item.id)}
    >
      {item.label}
    </button>
  );

  return (
    <>
      <span
        ref={triggerRef}
        className="pro-floating-toc__trigger"
        role="button"
        tabIndex={0}
        aria-label="Table of contents"
        aria-expanded={isOpen}
        data-slot="floating-toc-trigger"
        data-placement={placement}
        data-align={barAlign}
        onClick={() => {
          if (mode === "press") requestOpen(!isOpen, true);
        }}
        onKeyDown={(event) => {
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            requestOpen(!isOpen, true);
          } else if (event.key === "Escape") {
            requestOpen(false, true);
          }
        }}
        onFocus={() => {
          if (mode === "hover") requestOpen(true, true);
        }}
        onBlur={() => {
          if (mode === "hover") requestOpen(false, true);
        }}
        {...hoverProps}
      >
        {Array.from({ length: barCount }, (_, index) => (
          <span
            key={index}
            className="pro-floating-toc__bar"
            data-slot="floating-toc-bar"
            data-active={index === activeBar ? "true" : undefined}
          />
        ))}
      </span>
      {rendered && host !== null
        ? createPortal(
            <div
              ref={panelRef}
              className="pro-floating-toc__panel"
              role="menu"
              aria-label="Table of contents"
              data-slot="floating-toc-content"
              data-placement={panelSide}
              data-state={phase}
              data-virtualized={virtualized ? "true" : undefined}
              style={
                coords
                  ? { top: coords.top, left: coords.left, maxHeight: coords.maxHeight }
                  : { top: 0, left: 0, visibility: "hidden" }
              }
              onKeyDown={(event) => {
                if (event.key === "Escape") requestOpen(false, true);
              }}
              {...hoverProps}
            >
              {heading !== null ? (
                <span className="pro-floating-toc__heading">{heading}</span>
              ) : null}
              {virtualized ? (
                <div
                  className="pro-floating-toc__list"
                  onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
                >
                  <div
                    className="pro-floating-toc__list-inner"
                    style={{ height: items.length * ITEM_HEIGHT }}
                  >
                    {visibleItems.map((item, index) =>
                      renderItem(item, windowStart + index, true),
                    )}
                  </div>
                </div>
              ) : (
                visibleItems.map((item, index) => renderItem(item, index, false))
              )}
            </div>,
            host,
          )
        : null}
    </>
  );
}

// ---------------------------------------------------------------- 示例数据
const FLAT: ProFloatingTocItem[] = [
  { id: "overview", label: "Overview" },
  { id: "installation", label: "Installation" },
  { id: "quick-start", label: "Quick start" },
  { id: "configuration", label: "Configuration" },
  { id: "api-reference", label: "API reference" },
  { id: "troubleshooting", label: "Troubleshooting" },
];

const PAGE_ITEMS: ProFloatingTocItem[] = [
  { id: "introduction", label: "Introduction" },
  { id: "getting-started", label: "Getting Started" },
  { id: "api-reference", label: "API Reference" },
  { id: "examples", label: "Examples" },
  { id: "faq", label: "FAQ" },
];

const PAGE_TEXT: Record<string, string> = {
  introduction:
    "Welcome to the documentation. This guide covers everything you need to get started with the library, from installation to advanced usage patterns.",
  "getting-started":
    "Install the package using your preferred package manager. The library supports npm, yarn, and pnpm out of the box with zero configuration needed.",
  "api-reference":
    "The API provides a clean interface for building composable components. Each component follows the compound pattern, giving you full control over rendering.",
  examples:
    "Browse through real-world examples that show how the primitives compose into complete screens, from dashboards to long-form reading layouts.",
  faq: "Find answers to the most commonly asked questions about theming, accessibility, keyboard navigation and server-side rendering.",
};

const TREE: ProFloatingTocItem[] = [
  { id: "design-principles", label: "Design principles", level: 1 },
  { id: "composability", label: "Composability", level: 2 },
  { id: "accessibility-first", label: "Accessibility first", level: 2 },
  { id: "getting-started", label: "Getting started", level: 1 },
  { id: "installation", label: "Installation", level: 2 },
  { id: "project-setup", label: "Project setup", level: 2 },
  { id: "core-components", label: "Core components", level: 1 },
  { id: "layout-primitives", label: "Layout primitives", level: 2 },
  { id: "interactive-elements", label: "Interactive elements", level: 2 },
  { id: "buttons-actions", label: "Buttons & actions", level: 3 },
  { id: "form-controls", label: "Form controls", level: 3 },
  { id: "data-display", label: "Data display", level: 2 },
  { id: "tables", label: "Tables", level: 3 },
  { id: "charts", label: "Charts", level: 3 },
  { id: "theming", label: "Theming", level: 1 },
  { id: "color-tokens", label: "Color tokens", level: 2 },
  { id: "dark-mode", label: "Dark mode", level: 2 },
  { id: "advanced-patterns", label: "Advanced patterns", level: 1 },
  { id: "changelog", label: "Changelog", level: 1 },
];

const PAGE_TREE_IDS = [
  "design-principles",
  "getting-started",
  "core-components",
  "theming",
  "advanced-patterns",
  "changelog",
];
const PAGE_TREE_TEXT =
  "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua.";

const VIRTUAL_SECTIONS = [
  "Introduction",
  "Architecture",
  "Components",
  "Styling",
  "Accessibility",
  "Performance",
  "Testing",
  "Deployment",
  "Troubleshooting",
  "Reference",
  "Guides",
  "Examples",
  "Migration",
  "Integrations",
  "Security",
  "API",
  "Tokens",
  "Motion",
  "Layout",
  "Forms",
  "Data",
  "Charts",
  "Tables",
  "Navigation",
  "Overlays",
  "Feedback",
  "Icons",
  "Typography",
  "Spacing",
  "Colors",
];
const VIRTUAL: ProFloatingTocItem[] = (() => {
  const out: ProFloatingTocItem[] = [];
  VIRTUAL_SECTIONS.forEach((section, index) => {
    if (out.length >= 112) return;
    out.push({ id: `v-${index}`, label: section, level: 1 });
    const parts = 2 + (index % 3);
    for (let part = 1; part <= parts; part += 1) {
      if (out.length >= 112) return;
      out.push({ id: `v-${index}-${part}`, label: `${section} — Part ${part}`, level: 2 });
      if (part % 2 === 1 && out.length < 112) {
        out.push({ id: `v-${index}-${part}-impl`, label: "Implementation details", level: 3 });
      }
    }
  });
  return out.slice(0, 112);
})();

// ---------------------------------------------------------------- 示例
function ArticleDemo({
  mode,
  placement,
  height,
  items,
  sectionIds,
  textOf,
  defaultActiveId,
}: {
  mode: "hover" | "press";
  placement: "right" | "left";
  height: number;
  items: ProFloatingTocItem[];
  sectionIds: string[];
  textOf: (id: string) => string;
  defaultActiveId: string;
}) {
  const scroller = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(defaultActiveId);

  // 官方 In Page Context 没有滚动监听，选中目录项也不滚动正文：激活项只由选中驱动
  return (
    <div className="pro-floating-toc-demo__page" data-placement={placement} style={{ height }}>
      <div className="pro-floating-toc-demo__scroll" ref={scroller}>
        {sectionIds.map((id) => {
          const label = items.find((item) => item.id === id)?.label ?? id;
          return (
            <section key={id} className="pro-floating-toc-demo__section">
              <h3 data-heading={id} data-active={id === active ? "true" : undefined}>
                {label}
              </h3>
              <p>{textOf(id)}</p>
            </section>
          );
        })}
      </div>
      <div className="pro-floating-toc-demo__dock" data-placement={placement}>
        <ProFloatingToc
          items={items}
          activeId={active}
          onActiveChange={setActive}
          mode={mode}
          placement={placement}
        />
      </div>
    </div>
  );
}

function ControlledDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="pro-floating-toc-demo__controlled">
      <div className="pro-floating-toc-demo__row">
        <Button variant="outline" size="sm" onPress={() => setOpen((prev) => !prev)}>
          {open ? "Close TOC" : "Open TOC"}
        </Button>
        <span className="pro-floating-toc-demo__state">
          State: <strong>{open ? "open" : "closed"}</strong>
        </span>
      </div>
      {/* 官方 Controlled 的触发条悬停同样会展开（实测 aria-expanded=true），所以保持悬停模式 */}
      <ProFloatingToc items={FLAT} open={open} onOpenChange={setOpen} />
    </div>
  );
}

function DelayDemo() {
  const columns: Array<{ label: string; openDelay: number; closeDelay: number }> = [
    { label: "Instant", openDelay: 0, closeDelay: 0 },
    { label: "Default (200/300)", openDelay: 200, closeDelay: 300 },
    { label: "Slow (600/500)", openDelay: 600, closeDelay: 500 },
  ];
  return (
    <div className="pro-floating-toc-demo__delays">
      {columns.map((column) => (
        <div key={column.label} className="pro-floating-toc-demo__delay">
          <span className="pro-floating-toc-demo__label">{column.label}</span>
          <ProFloatingToc
            items={FLAT}
            openDelay={column.openDelay}
            closeDelay={column.closeDelay}
          />
        </div>
      ))}
    </div>
  );
}

function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="pro-section">
      <div className="pro-section__head">
        <h2>{title}</h2>
        <span>{note}</span>
      </div>
      <div className="pro-demo">{children}</div>
    </section>
  );
}

/** /pro/floating-toc 页面。 */
export function ProFloatingTocPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">数据展示</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Floating TOC</h1>
        <p>
          贴在正文边缘的浮动目录：一组横杠代表各级标题，悬停或按压展开目录面板，点条目跳转并高亮当前标题。
        </p>
      </header>

      <Section title="默认" note="官方 Default · 悬停展开 · 面板朝左">
        <div className="pro-floating-toc-demo__box">
          <ProFloatingToc items={FLAT} />
        </div>
      </Section>

      <Section title="左侧放置" note="官方 Left Placement · 面板朝右">
        <div className="pro-floating-toc-demo__box">
          <ProFloatingToc items={FLAT} placement="left" />
        </div>
      </Section>

      <Section title="页面上下文" note="官方 In Page Context · 激活项只由选中驱动（官方无滚动监听）">
        <ArticleDemo
          mode="hover"
          placement="right"
          height={420}
          items={PAGE_ITEMS}
          sectionIds={PAGE_ITEMS.map((item) => item.id)}
          textOf={(id) => PAGE_TEXT[id] ?? ""}
          defaultActiveId="introduction"
        />
      </Section>

      <Section title="受控" note="官方 Controlled · 按钮驱动 open">
        <ControlledDemo />
      </Section>

      <Section title="自定义延迟" note="官方 Custom Delays · 0/0、200/300、600/500">
        <DelayDemo />
      </Section>

      <Section title="横杠左对齐" note="官方 Left Aligned Bars">
        <div className="pro-floating-toc-demo__box">
          <ProFloatingToc items={FLAT} placement="left" align="start" />
        </div>
      </Section>

      <Section title="按压模式" note="官方 Press Mode · 点击或回车切换 · 19 根横杠">
        <div className="pro-floating-toc-demo__box">
          <ProFloatingToc items={TREE} mode="press" placement="left" />
        </div>
      </Section>

      <Section title="层级" note="官方 Hierarchical · 面板内按层级缩进">
        <div className="pro-floating-toc-demo__box">
          {/* 官方 Hierarchical 的激活横杠是第 10 根（index 9），对应三级条目 Buttons & actions */}
          <ProFloatingToc items={TREE} defaultActiveId="buttons-actions" />
        </div>
      </Section>

      <Section title="页面内按压" note="官方 Press Mode In Page">
        <ArticleDemo
          mode="press"
          placement="left"
          height={520}
          items={TREE}
          sectionIds={PAGE_TREE_IDS}
          textOf={() => PAGE_TREE_TEXT}
          defaultActiveId="core-components"
        />
      </Section>

      <Section title="虚拟列表" note="官方 Virtualized · 112 个标题 · 20 根横杠按比例映射">
        <div className="pro-floating-toc-demo__box">
          <ProFloatingToc items={VIRTUAL} mode="press" virtualized />
        </div>
      </Section>
    </div>
  );
}
