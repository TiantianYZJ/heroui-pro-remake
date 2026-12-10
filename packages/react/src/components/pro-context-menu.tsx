// HeroUI Pro 复刻 · ContextMenu（2026-12-05）
// 官方实测（Storybook）：触发区 320×192、1px 虚线（边框色）、圆角 12、居中 14·20 muted 文案、不可选中；
// 浮层圆角 24、白底多层阴影（首层 rgba(0,0,0,.06) 0 2px 8px）；菜单内距 6、gap 2；
// 条目 34 高、内距 6·8、圆角 16、gap 12；标签 14·20·500；快捷键 24 高、14·20·500 muted；分隔线 1px oklch(0.92 0.004 286.32)。
// 官方条目用基础版 HeroUI 的 menu-item / label / kbd，这里按同样的几何独立重写；子菜单与长按官方在自动化环境里量不到，按 Pro 浮层语言设计。
import { useCallback, useEffect, useMemo, useRef, useState, type KeyboardEvent, type ReactNode } from "react";
import { createPortal } from "react-dom";
import { Button } from "@heroui/react";
import "../styles/pro.css";
import "./pro-context-menu.css";

export interface ProContextMenuItem {
  key: string;
  label: string;
  /** 快捷键，如 ["⌘", "["] */
  shortcut?: string[];
  icon?: ReactNode;
  disabled?: boolean;
  danger?: boolean;
  /** 传入即为可选条目，true 时显示对勾 */
  selected?: boolean;
  children?: ProContextMenuItem[];
  onAction?: () => void;
}

export interface ProContextMenuSection {
  key: string;
  title?: string;
  items: ProContextMenuItem[];
}

export interface ProContextMenuProps {
  items?: ProContextMenuItem[];
  sections?: ProContextMenuSection[];
  disabled?: boolean;
  /** 触屏长按 500ms 打开 */
  longPress?: boolean;
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
  triggerLabel?: string;
  width?: number;
  height?: number;
  onAction?: (key: string) => void;
}

function ChevronRight() {
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} fill="none" aria-hidden="true">
      <path d="M6 4l4 4-4 4" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} fill="none" aria-hidden="true">
      <path d="M3.5 8.5 6.5 11.5 12.5 5" stroke="currentColor" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function MenuItem({
  item,
  openSub,
  setOpenSub,
  onAction,
  close,
}: {
  item: ProContextMenuItem;
  openSub: string | null;
  setOpenSub: (key: string | null) => void;
  onAction?: (key: string) => void;
  close: () => void;
}) {
  const hasSub = (item.children?.length ?? 0) > 0;
  const activate = () => {
    if (item.disabled) return;
    if (hasSub) {
      setOpenSub(openSub === item.key ? null : item.key);
      return;
    }
    item.onAction?.();
    onAction?.(item.key);
    close();
  };
  return (
    <div
      className="pro-context-menu__item-wrap"
      onPointerEnter={() => {
        if (hasSub) setOpenSub(item.key);
      }}
      onPointerLeave={() => {
        if (hasSub && openSub === item.key) setOpenSub(null);
      }}
    >
      <button
        type="button"
        role="menuitem"
        className="pro-context-menu__item"
        aria-disabled={item.disabled || undefined}
        aria-haspopup={hasSub ? "menu" : undefined}
        aria-expanded={hasSub ? openSub === item.key : undefined}
        data-danger={item.danger ? "true" : undefined}
        onClick={activate}
        onKeyDown={(event) => {
          if (event.key === "ArrowRight" && hasSub) {
            event.preventDefault();
            event.stopPropagation();
            setOpenSub(item.key);
          } else if (event.key === "ArrowLeft" && hasSub) {
            event.preventDefault();
            event.stopPropagation();
            setOpenSub(null);
          }
        }}
      >
        {item.selected !== undefined ? (
          <span className="pro-context-menu__check" data-selected={item.selected ? "true" : undefined}>
            {item.selected ? <CheckIcon /> : null}
          </span>
        ) : null}
        {item.icon ? <span className="pro-context-menu__item-icon">{item.icon}</span> : null}
        <span className="pro-context-menu__item-label">{item.label}</span>
        {item.shortcut ? <kbd className="pro-context-menu__kbd">{item.shortcut.join("")}</kbd> : null}
        {hasSub ? (
          <span className="pro-context-menu__chevron" aria-hidden="true">
            <ChevronRight />
          </span>
        ) : null}
      </button>
      {hasSub && openSub === item.key ? (
        <div className="pro-context-menu__submenu" role="menu">
          {item.children?.map((child) => (
            <MenuItem key={child.key} item={child} openSub={openSub} setOpenSub={setOpenSub} onAction={onAction} close={close} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ProContextMenu({
  items,
  sections,
  disabled = false,
  longPress = false,
  open,
  onOpenChange,
  triggerLabel = "Right-click here",
  width = 320,
  height = 192,
  onAction,
}: ProContextMenuProps) {
  const trigger = useRef<HTMLDivElement>(null);
  const menu = useRef<HTMLDivElement>(null);
  const pressTimer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const [innerOpen, setInnerOpen] = useState(false);
  const [pos, setPos] = useState({ x: 0, y: 0 });
  const [lab, setLab] = useState<Element | null>(null);
  const [openSub, setOpenSub] = useState<string | null>(null);

  const isOpen = open ?? innerOpen;
  const groups = useMemo<ProContextMenuSection[]>(() => sections ?? (items ? [{ key: "root", items }] : []), [sections, items]);

  useEffect(() => {
    setLab(document.querySelector(".pro-lab"));
  }, []);

  const setOpen = useCallback(
    (next: boolean, x?: number, y?: number) => {
      if (x !== undefined && y !== undefined) {
        const maxX = typeof window === "undefined" ? x : Math.max(8, Math.min(x, window.innerWidth - 220));
        const maxY = typeof window === "undefined" ? y : Math.max(8, Math.min(y, window.innerHeight - 240));
        setPos({ x: maxX, y: maxY });
      }
      setInnerOpen(next);
      onOpenChange?.(next);
      if (!next) setOpenSub(null);
    },
    [onOpenChange],
  );

  useEffect(() => {
    if (!isOpen) return;
    const onDown = (event: PointerEvent) => {
      if (!menu.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [isOpen, setOpen]);

  useEffect(() => {
    if (!isOpen) return;
    const first = menu.current?.querySelector<HTMLButtonElement>(".pro-context-menu__item:not([aria-disabled])");
    first?.focus();
  }, [isOpen]);

  useEffect(() => {
    return () => {
      if (pressTimer.current) clearTimeout(pressTimer.current);
    };
  }, []);

  const onMenuKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const nodes = [...(menu.current?.querySelectorAll<HTMLButtonElement>(".pro-context-menu__item:not([aria-disabled])") ?? [])];
    const index = nodes.indexOf(document.activeElement as HTMLButtonElement);
    const next = event.key === "ArrowDown" ? nodes[(index + 1) % nodes.length] : nodes[(index - 1 + nodes.length) % nodes.length];
    next?.focus();
  };

  return (
    <>
      <div
        ref={trigger}
        className="pro-context-menu__trigger"
        data-slot="context-menu-trigger"
        data-disabled={disabled ? "true" : undefined}
        tabIndex={disabled ? -1 : 0}
        style={{ width, height }}
        onContextMenu={(event) => {
          event.preventDefault();
          if (disabled) return;
          setOpen(true, event.clientX, event.clientY);
        }}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            const rect = trigger.current?.getBoundingClientRect();
            setOpen(true, (rect?.left ?? 0) + 24, (rect?.top ?? 0) + 24);
          }
        }}
        onPointerDown={(event) => {
          if (!longPress || disabled) return;
          const { clientX, clientY } = event;
          pressTimer.current = setTimeout(() => setOpen(true, clientX, clientY), 500);
        }}
        onPointerUp={() => {
          if (pressTimer.current) clearTimeout(pressTimer.current);
        }}
        onPointerLeave={() => {
          if (pressTimer.current) clearTimeout(pressTimer.current);
        }}
      >
        {triggerLabel}
      </div>
      {isOpen && lab
        ? createPortal(
            <div className="pro-context-menu__popover" data-slot="context-menu-popover" role="dialog" style={{ left: pos.x, top: pos.y }}>
              <div ref={menu} className="pro-context-menu__menu" role="menu" tabIndex={-1} onKeyDown={onMenuKeyDown}>
                {groups.map((group, index) => (
                  <div key={group.key} className="pro-context-menu__section" role="group">
                    {index > 0 ? <div className="pro-context-menu__separator" role="separator" /> : null}
                    {group.title ? <div className="pro-context-menu__section-title">{group.title}</div> : null}
                    {group.items.map((item) => (
                      <MenuItem key={item.key} item={item} openSub={openSub} setOpenSub={setOpenSub} onAction={onAction} close={() => setOpen(false)} />
                    ))}
                  </div>
                ))}
              </div>
            </div>,
            lab,
          )
        : null}
    </>
  );
}

// ---------------------------------------------------------------- 示例
const DEFAULT_ITEMS: ProContextMenuItem[] = [
  { key: "back", label: "Back", shortcut: ["⌘", "["] },
  { key: "forward", label: "Forward", shortcut: ["⌘", "]"] },
  { key: "reload", label: "Reload", shortcut: ["⌘", "R"] },
  { key: "source", label: "View Page Source" },
  { key: "inspect", label: "Inspect" },
];
const SECTIONED: ProContextMenuSection[] = [
  {
    key: "edit",
    title: "Edit",
    items: [
      { key: "cut", label: "Cut", shortcut: ["⌘", "X"] },
      { key: "copy", label: "Copy", shortcut: ["⌘", "C"] },
      { key: "paste", label: "Paste", shortcut: ["⌘", "V"] },
    ],
  },
  {
    key: "manage",
    title: "Manage",
    items: [
      { key: "rename", label: "Rename" },
      { key: "copy-link", label: "Copy Link" },
      { key: "delete", label: "Delete", danger: true },
    ],
  },
];
const SUBMENU_ITEMS: ProContextMenuItem[] = [
  { key: "back", label: "Back", shortcut: ["⌘", "["] },
  { key: "forward", label: "Forward", shortcut: ["⌘", "]"] },
  { key: "reload", label: "Reload", shortcut: ["⌘", "R"] },
  {
    key: "more",
    label: "More Tools",
    children: [
      { key: "bookmarks", label: "Show Bookmarks", shortcut: ["⌘", "B"] },
      { key: "urls", label: "Show Full URLs" },
      {
        key: "dev",
        label: "Developer",
        children: [
          { key: "junior", label: "Junior" },
          { key: "andres", label: "Andres" },
          { key: "volodymyr", label: "Volodymyr" },
          { key: "diego", label: "Diego" },
        ],
      },
    ],
  },
];
const SELECTABLE: ProContextMenuItem[] = [
  { key: "sidebar", label: "Show Sidebar", selected: true },
  { key: "bookmarks", label: "Show Bookmarks", selected: false },
  { key: "urls", label: "Show Full URLs", selected: true },
  { key: "status", label: "Show Status Bar", selected: false, disabled: true },
];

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

function ControlledDemo() {
  const [open, setOpen] = useState(false);
  const [last, setLast] = useState("—");
  return (
    <div className="pro-context-menu-demo__row">
      <Button variant="secondary" size="sm" onPress={() => setOpen(true)}>
        打开菜单
      </Button>
      <span className="pro-context-menu-demo__state">{open ? "已打开" : "已关闭"} · 最近操作：{last}</span>
      <ProContextMenu items={DEFAULT_ITEMS} open={open} onOpenChange={setOpen} onAction={(key) => setLast(key)} />
    </div>
  );
}

function SelectionDemo() {
  const [state, setState] = useState(() => Object.fromEntries(SELECTABLE.map((item) => [item.key, item.selected ?? false])));
  const items = SELECTABLE.map((item) => ({ ...item, selected: state[item.key] ?? false }));
  return <ProContextMenu items={items} onAction={(key) => setState((prev) => ({ ...prev, [key]: !prev[key] }))} />;
}

/** /pro/context-menu 页面。 */
export function ProContextMenuPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">浮层</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Context Menu</h1>
        <p>在触发区右键（或键盘回车）弹出菜单：支持分区、子菜单、可选项、禁用项与触屏长按，方向键可导航。</p>
      </header>

      <Section title="默认" note="官方 Default">
        <ProContextMenu items={DEFAULT_ITEMS} />
      </Section>

      <Section title="分区" note="官方 With Sections">
        <ProContextMenu sections={SECTIONED} />
      </Section>

      <Section title="子菜单" note="官方 With Submenus · 悬停或 → 展开">
        <ProContextMenu items={SUBMENU_ITEMS} />
      </Section>

      <Section title="可选项" note="官方 With Selection · 对勾标记">
        <SelectionDemo />
      </Section>

      <Section title="受控" note="官方 Controlled">
        <ControlledDemo />
      </Section>

      <Section title="禁用" note="官方 Disabled">
        <ProContextMenu items={DEFAULT_ITEMS} disabled triggerLabel="Right-click here (disabled)" />
      </Section>

      <Section title="长按" note="官方 Long Press · 触屏按住 500ms">
        <ProContextMenu items={DEFAULT_ITEMS} longPress triggerLabel="Right-click or long-press here" />
      </Section>
    </div>
  );
}
