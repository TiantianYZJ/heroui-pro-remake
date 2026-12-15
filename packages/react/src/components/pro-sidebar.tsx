// HeroUI Pro 复刻 · Sidebar（2026-12-05）
// 官方实测（Storybook）：aside 240 宽、底色 oklch(0.9702 0 0)；header 64 高、内距 16·16·8；内容区内距 0·12、上下渐隐；
// 菜单项 36 高 / 内距 6·8 / 圆角 16 / gap 12，激活底色 soft；图标槽 20×20（内 16 图标）；标签 14·20（激活 500、子项 400）；
// 子项缩进 16、无图标；折叠（icon）宽 56、图标项 40×40 居中；rail 16 宽贴内侧边；触发钮 32×32 圆角 24；
// 悬浮变体：外距 8 / 圆角 16 / 白底 + 发丝边；内嵌变体：主区外距 8·8·8·0 / 圆角 16 / 白底 + 发丝边。
import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type ReactNode, type Ref } from "react";
import { Button, SearchField, Tooltip } from "@heroui/react";
import { AppTooltip } from "./AppTooltip";
import {
  BarChart3,
  Bell,
  Bot,
  Calendar,
  ChevronDown,
  ChevronRight,
  CircleHelp,
  FileText,
  Home,
  Layers,
  ListChecks,
  LogOut,
  NotebookPen,
  PanelLeft,
  Plus,
  Search,
  Settings,
  Users,
} from "lucide-react";
import "../styles/pro.css";
import "./pro-sidebar.css";

export interface ProSidebarEntry {
  key: string;
  label: string;
  icon?: ReactNode;
  badge?: ReactNode;
  active?: boolean;
  children?: ProSidebarEntry[];
  defaultOpen?: boolean;
  /** 仅图标模式下悬停提示；不传则用 label */
  hint?: string;
  onPress?: () => void;
}

export interface ProSidebarGroupData {
  key: string;
  label?: string;
  collapsible?: boolean;
  defaultOpen?: boolean;
  items: ProSidebarEntry[];
}

interface SidebarCtx {
  open: boolean;
  setOpen: (open: boolean) => void;
  toggle: () => void;
  isMobile: boolean;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  collapsed: boolean;
  reducedMotion: boolean;
  width: number;
  setWidth: (width: number) => void;
}

const Ctx = createContext<SidebarCtx | null>(null);

export function useProSidebar(): SidebarCtx {
  const ctx = useContext(Ctx);
  if (!ctx) throw new Error("useProSidebar 必须在 ProSidebarProvider 内使用");
  return ctx;
}

export interface ProSidebarProviderProps {
  children: ReactNode;
  defaultOpen?: boolean;
  /** 容器宽度小于该值时切到抽屉模式 */
  mobileBreakpoint?: number;
  reducedMotion?: boolean;
}

export function ProSidebarProvider({ children, defaultOpen = true, mobileBreakpoint = 720, reducedMotion = false }: ProSidebarProviderProps) {
  const box = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(defaultOpen);
  const [openMobile, setOpenMobile] = useState(false);
  const [isMobile, setIsMobile] = useState(false);
  const [width, setWidth] = useState(240);

  useEffect(() => {
    const el = box.current;
    if (!el) return;
    const measure = () => setIsMobile(el.clientWidth < mobileBreakpoint);
    measure();
    const observer = new ResizeObserver(measure);
    observer.observe(el);
    return () => observer.disconnect();
  }, [mobileBreakpoint]);

  const toggle = useCallback(() => {
    if (isMobile) setOpenMobile((prev) => !prev);
    else setOpen((prev) => !prev);
  }, [isMobile]);

  const value = useMemo<SidebarCtx>(
    () => ({ open, setOpen, toggle, isMobile, openMobile, setOpenMobile, collapsed: !open, reducedMotion, width, setWidth }),
    [open, toggle, isMobile, openMobile, reducedMotion, width],
  );

  return (
    <Ctx.Provider value={value}>
      <div ref={box} className="pro-sidebar__provider" data-reduced-motion={reducedMotion ? "true" : undefined}>
        {children}
      </div>
    </Ctx.Provider>
  );
}

export interface ProSidebarProps {
  children: ReactNode;
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "icon" | "offcanvas" | "none";
  /** 允许拖拽右缘调整宽度（官方 Resizable Sidebar） */
  resizable?: boolean;
}

export function ProSidebar({ children, side = "left", variant = "sidebar", collapsible = "icon", resizable = false }: ProSidebarProps) {
  const { open, isMobile, openMobile, setOpenMobile, reducedMotion, width } = useProSidebar();
  const hidden = !isMobile && !open && collapsible === "offcanvas";
  const body = (
    <aside
      className={`pro-sidebar pro-sidebar--${side} pro-sidebar--${variant}`}
      data-slot="sidebar"
      data-side={side}
      data-variant={variant}
      data-collapsible={collapsible}
      data-state={open ? "expanded" : "collapsed"}
      data-reduced-motion={reducedMotion ? "true" : undefined}
      aria-hidden={hidden || undefined}
    >
      {children}
      {resizable ? <ProSidebarResizer side={side} /> : null}
      {collapsible !== "none" ? <ProSidebarRail side={side} /> : null}
    </aside>
  );
  if (!isMobile) {
    return (
      <div className="pro-sidebar__slot" data-variant={variant} data-state={open ? "expanded" : "collapsed"} data-hidden={hidden ? "true" : undefined} style={resizable ? { width } : undefined}>
        {body}
      </div>
    );
  }
  return (
    <>
      {openMobile ? <div className="pro-sidebar__backdrop" onClick={() => setOpenMobile(false)} /> : null}
      <div className="pro-sidebar__sheet" data-side={side} data-open={openMobile ? "true" : "false"}>
        {body}
      </div>
    </>
  );
}

export function ProSidebarRail({ side = "left" }: { side?: "left" | "right" }) {
  const { toggle, open } = useProSidebar();
  return (
    <Tooltip delay={0} closeDelay={0}>
      <Tooltip.Trigger
        render={(props) => {
          const { ref, ...rest } = props;
          return (
            <button
              {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
              ref={ref as Ref<HTMLButtonElement>}
              type="button"
              className="pro-sidebar__rail"
              aria-label="Toggle sidebar"
              onClick={toggle}
              aria-expanded={open}
            />
          );
        }}
      />
      <Tooltip.Content placement={side === "right" ? "right" : "left"} offset={8} className="pro-tooltip">
        Toggle sidebar
      </Tooltip.Content>
    </Tooltip>
  );
}

/** 可拖拽的宽度手柄：贴在侧栏内侧边，拖动改变宽度（180–420）。 */
export function ProSidebarResizer({ side }: { side: "left" | "right" }) {
  const { width, setWidth } = useProSidebar();
  const start = useRef({ x: 0, w: 0 });
  return (
    <Tooltip delay={0} closeDelay={0}>
      <Tooltip.Trigger
        render={(props) => {
          const { ref, ...rest } = props;
          return (
            <div
              {...rest}
              ref={ref}
              className="pro-sidebar__resizer"
              data-side={side}
              role="separator"
              aria-orientation="vertical"
              aria-label="Resize sidebar"
              aria-valuenow={width}
              tabIndex={0}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                start.current = { x: event.clientX, w: width };
              }}
              onPointerMove={(event) => {
                if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                const delta = side === "left" ? event.clientX - start.current.x : start.current.x - event.clientX;
                setWidth(Math.min(420, Math.max(180, start.current.w + delta)));
              }}
              onPointerUp={(event) => event.currentTarget.releasePointerCapture(event.pointerId)}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft") setWidth(Math.max(180, width - 16));
                if (event.key === "ArrowRight") setWidth(Math.min(420, width + 16));
              }}
            />
          );
        }}
      />
      <Tooltip.Content placement={side === "right" ? "right" : "left"} offset={8} className="pro-tooltip">
        拖动调整宽度
      </Tooltip.Content>
    </Tooltip>
  );
}

export function ProSidebarTrigger() {
  const { toggle } = useProSidebar();
  return (
    <AppTooltip content="Toggle sidebar" triggerStyle={{ flex: "none" }}>
      <button type="button" className="pro-sidebar__trigger" aria-label="Toggle sidebar" onClick={toggle}>
        <PanelLeft size={16} />
      </button>
    </AppTooltip>
  );
}

export function ProSidebarHeader({ children }: { children: ReactNode }) {
  return <div className="pro-sidebar__header">{children}</div>;
}

export function ProSidebarContent({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ top: false, bottom: false });
  const onScroll = () => {
    const el = ref.current;
    if (!el) return;
    setEdge({ top: el.scrollTop > 4, bottom: el.scrollTop + el.clientHeight < el.scrollHeight - 4 });
  };
  return (
    <div ref={ref} className="pro-sidebar__content" data-top-scroll={edge.top ? "true" : "false"} data-bottom-scroll={edge.bottom ? "true" : "false"} onScroll={onScroll}>
      {children}
    </div>
  );
}

export function ProSidebarFooter({ children }: { children: ReactNode }) {
  return <div className="pro-sidebar__footer">{children}</div>;
}

export function ProSidebarGroup({ label, collapsible = false, defaultOpen = true, children }: { label?: string; collapsible?: boolean; defaultOpen?: boolean; children: ReactNode }) {
  const { collapsed } = useProSidebar();
  const [open, setOpen] = useState(defaultOpen);
  if (!label) return <div className="pro-sidebar__group">{children}</div>;
  if (collapsed) return <div className="pro-sidebar__group" aria-label={label}>{children}</div>;
  return (
    <div className="pro-sidebar__group" data-open={open ? "true" : "false"}>
      {collapsible ? (
        <button type="button" className="pro-sidebar__group-label" aria-expanded={open} onClick={() => setOpen((prev) => !prev)}>
          <span>{label}</span>
          <ChevronDown size={14} className="pro-sidebar__group-chevron" />
        </button>
      ) : (
        <div className="pro-sidebar__group-label">{label}</div>
      )}
      {open ? children : null}
    </div>
  );
}

export function ProSidebarMenu({ children, label }: { children: ReactNode; label?: string }) {
  return (
    <div className="pro-sidebar__menu" role="treegrid" aria-label={label}>
      {children}
    </div>
  );
}

function MenuRow({ entry, depth }: { entry: ProSidebarEntry; depth: number }) {
  const { collapsed } = useProSidebar();
  const hasChildren = (entry.children?.length ?? 0) > 0;
  const [open, setOpen] = useState(entry.defaultOpen ?? true);
  const content = (
    <button
      type="button"
      className="pro-sidebar__item-content"
      data-active={entry.active ? "true" : undefined}
      data-depth={depth}
      aria-expanded={hasChildren ? open : undefined}
      onClick={() => {
        entry.onPress?.();
        if (hasChildren) setOpen((prev) => !prev);
      }}
    >
      {entry.icon ? <span className="pro-sidebar__icon">{entry.icon}</span> : null}
      <span className="pro-sidebar__label">
        <span className="pro-sidebar__label-text">{entry.label}</span>
      </span>
      {entry.badge || hasChildren ? (
        <span className="pro-sidebar__actions">
          {entry.badge ? <span className="pro-sidebar__badge">{entry.badge}</span> : null}
          {hasChildren ? <span className="pro-sidebar__action">{open ? <ChevronDown size={14} /> : <ChevronRight size={14} />}</span> : null}
        </span>
      ) : null}
    </button>
  );
  return (
    <div className="pro-sidebar__item" role="row" aria-level={depth + 1}>
      {collapsed && entry.icon ? (
        <Tooltip delay={0} closeDelay={0}>
          <Tooltip.Trigger>{content}</Tooltip.Trigger>
          <Tooltip.Content placement="right" offset={8} className="pro-tooltip">
            {entry.hint ?? entry.label}
          </Tooltip.Content>
        </Tooltip>
      ) : (
        content
      )}
      {hasChildren && open && !collapsed ? (
        <div className="pro-sidebar__sub">
          {entry.children?.map((child) => (
            <MenuRow key={child.key} entry={child} depth={depth + 1} />
          ))}
        </div>
      ) : null}
    </div>
  );
}

export function ProSidebarMenuItem({ entry }: { entry: ProSidebarEntry }) {
  return <MenuRow entry={entry} depth={0} />;
}

export function ProSidebarSeparator() {
  return <div className="pro-sidebar__separator" role="separator" />;
}

export function ProSidebarMain({ children, title = "Dashboard", crumbs, variant = "sidebar" }: { children: ReactNode; title?: string; crumbs?: ReactNode; variant?: "sidebar" | "floating" | "inset" }) {
  return (
    <main className="pro-sidebar__main" data-variant={variant}>
      <div className="pro-sidebar__main-header">
        <ProSidebarTrigger />
        <ol className="pro-sidebar__crumbs" aria-label="导航栏">
          {crumbs ?? (
            <li className="pro-sidebar__crumb" aria-current="page">
              <Home size={14} />
              <span>{title}</span>
            </li>
          )}
        </ol>
      </div>
      <div className="pro-sidebar__main-body">{children}</div>
    </main>
  );
}

// ---------------------------------------------------------------- 示例数据
const ICON = { home: <Home size={16} />, analytics: <BarChart3 size={16} />, tracker: <ListChecks size={16} />, settings: <Settings size={16} />, help: <CircleHelp size={16} />, logout: <LogOut size={16} />, users: <Users size={16} />, file: <FileText size={16} />, calendar: <Calendar size={16} />, bot: <Bot size={16} />, notes: <NotebookPen size={16} />, layers: <Layers size={16} />, bell: <Bell size={16} />, search: <Search size={16} />, plus: <Plus size={16} /> };

const MAIN_ITEMS: ProSidebarEntry[] = [
  { key: "dashboard", label: "Dashboard", icon: ICON.home, active: true },
  {
    key: "analytics",
    label: "Analytics",
    icon: ICON.analytics,
    defaultOpen: true,
    children: [
      { key: "overview", label: "Overview" },
      { key: "reports", label: "Reports" },
      { key: "conversions", label: "Conversions" },
    ],
  },
  { key: "tracker", label: "Tracker", icon: ICON.tracker, badge: <span className="pro-sidebar__tag">New</span> },
  { key: "settings", label: "Settings", icon: ICON.settings, defaultOpen: false, children: [{ key: "general", label: "General" }, { key: "billing", label: "Billing" }] },
];
const FOOTER_ITEMS: ProSidebarEntry[] = [
  { key: "help", label: "Help & Information", icon: ICON.help },
  { key: "logout", label: "Log out", icon: ICON.logout },
];
const GROUPED: ProSidebarGroupData[] = [
  { key: "platform", label: "Platform", items: [{ key: "dashboard", label: "Dashboard", icon: ICON.home, active: true }, { key: "analytics", label: "Analytics", icon: ICON.analytics }, { key: "tracker", label: "Tracker", icon: ICON.tracker, badge: <span className="pro-sidebar__tag">New</span> }] },
  { key: "projects", label: "Projects", items: [{ key: "design", label: "Design System", icon: ICON.layers }, { key: "docs", label: "Documentation", icon: ICON.file }, { key: "team", label: "Team", icon: ICON.users }] },
  { key: "settings", label: "Settings", items: [{ key: "general", label: "General", icon: ICON.settings }, { key: "billing", label: "Billing", icon: ICON.file }] },
];
const AGENTS: ProSidebarEntry[] = [
  { key: "a1", label: "Research Agent", icon: ICON.bot, badge: <span className="pro-sidebar__dot" data-status="online" />, active: true },
  { key: "a2", label: "Code Reviewer", icon: ICON.bot, badge: <span className="pro-sidebar__dot" data-status="busy" /> },
  { key: "a3", label: "Data Analyst", icon: ICON.bot, badge: <span className="pro-sidebar__dot" data-status="offline" /> },
  { key: "a4", label: "Meeting Scribe", icon: ICON.bot, badge: <span className="pro-sidebar__dot" data-status="online" /> },
];
const THREADS: ProSidebarEntry[] = [
  { key: "t1", label: "Q4 revenue forecast", icon: ICON.file, active: true },
  { key: "t2", label: "Onboarding flow copy", icon: ICON.file },
  { key: "t3", label: "Incident postmortem", icon: ICON.file },
];
const NOTES: ProSidebarEntry[] = [
  { key: "n1", label: "Weekly sync", icon: ICON.notes, badge: <span className="pro-sidebar__meta">Today</span>, active: true },
  { key: "n2", label: "Design critique", icon: ICON.notes, badge: <span className="pro-sidebar__meta">Mon</span> },
  { key: "n3", label: "Roadmap review", icon: ICON.notes, badge: <span className="pro-sidebar__meta">Fri</span> },
];
const PAGES: ProSidebarEntry[] = [
  { key: "p1", label: "Getting Started", icon: ICON.file, active: true },
  { key: "p2", label: "Product", icon: ICON.layers, defaultOpen: true, children: [{ key: "p2a", label: "Overview" }, { key: "p2b", label: "Pricing" }, { key: "p2c", label: "Changelog" }] },
  { key: "p3", label: "Company", icon: ICON.users, defaultOpen: false, children: [{ key: "p3a", label: "About" }, { key: "p3b", label: "Careers" }] },
];

function Brand() {
  return (
    <div className="pro-sidebar__brand">
      <span className="pro-sidebar__logo">H</span>
      <span className="pro-sidebar__brand-name">HeroUI</span>
    </div>
  );
}

function Avatar({ name }: { name: string }) {
  return (
    <span className="pro-sidebar__avatar" role="img" aria-label={`${name} 的头像`}>
      {name.slice(0, 1)}
    </span>
  );
}

function Frame({ children, height = 480 }: { children: ReactNode; height?: number }) {
  return (
    <div className="pro-sidebar-demo__frame" style={{ height }}>
      {children}
    </div>
  );
}

function BasicSidebar({
  side = "left",
  variant = "sidebar",
  collapsible = "icon",
  defaultOpen = true,
  groups,
  footer = FOOTER_ITEMS,
  avatar,
  search = false,
  reducedMotion = false,
  mainTitle = "Dashboard",
  mainText = "Main content area. Resize to mobile to see the Sheet sidebar",
}: {
  side?: "left" | "right";
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "icon" | "offcanvas" | "none";
  defaultOpen?: boolean;
  groups?: ProSidebarGroupData[];
  footer?: ProSidebarEntry[] | null;
  avatar?: string;
  search?: boolean;
  reducedMotion?: boolean;
  mainTitle?: string;
  mainText?: string;
}) {
  const [query, setQuery] = useState("");
  const data = groups ?? [{ key: "main", items: MAIN_ITEMS }];
  const visible = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle === "") return data;
    return data
      .map((group) => ({ ...group, items: group.items.filter((item) => item.label.toLowerCase().includes(needle) || (item.children?.some((child) => child.label.toLowerCase().includes(needle)) ?? false)) }))
      .filter((group) => group.items.length > 0);
  }, [data, query]);
  return (
    <Frame>
      <ProSidebarProvider defaultOpen={defaultOpen} reducedMotion={reducedMotion}>
        <ProSidebar side={side} variant={variant} collapsible={collapsible}>
          <ProSidebarHeader>
            <Brand />
          </ProSidebarHeader>
          <ProSidebarContent>
            {search ? (
              <div className="pro-sidebar__search">
                <SearchField value={query} onChange={setQuery} aria-label="搜索">
                  <SearchField.Group>
                    <SearchField.SearchIcon aria-hidden="true" />
                    <SearchField.Input placeholder="Search..." />
                    <SearchField.ClearButton aria-label="Clear search" />
                  </SearchField.Group>
                </SearchField>
              </div>
            ) : null}
            {visible.map((group) => (
              <ProSidebarGroup key={group.key} label={group.label} collapsible={group.collapsible} defaultOpen={group.defaultOpen}>
                <ProSidebarMenu label={group.label ?? "Main"}>
                  {group.items.map((item) => (
                    <ProSidebarMenuItem key={item.key} entry={item} />
                  ))}
                </ProSidebarMenu>
              </ProSidebarGroup>
            ))}
          </ProSidebarContent>
          {footer || avatar ? (
            <ProSidebarFooter>
              {avatar ? (
                <div className="pro-sidebar__user">
                  <Avatar name={avatar} />
                  <span className="pro-sidebar__user-text">
                    <span className="pro-sidebar__user-name">Tiantian YZJ</span>
                    <span className="pro-sidebar__user-mail">yzjtiantian@126.com</span>
                  </span>
                </div>
              ) : null}
              {footer ? (
                <ProSidebarMenu label="Footer actions">
                  {footer.map((item) => (
                    <ProSidebarMenuItem key={item.key} entry={item} />
                  ))}
                </ProSidebarMenu>
              ) : null}
            </ProSidebarFooter>
          ) : null}
        </ProSidebar>
        <ProSidebarMain title={mainTitle} variant={variant}>
          <p className="pro-sidebar__main-text">{mainText}</p>
        </ProSidebarMain>
      </ProSidebarProvider>
    </Frame>
  );
}

function CompactUserMenuDemo() {
  const [open, setOpen] = useState(false);
  return (
    <Frame>
      <ProSidebarProvider defaultOpen={false}>
        <ProSidebar>
          <ProSidebarHeader>
            <Brand />
          </ProSidebarHeader>
          <ProSidebarContent>
            <ProSidebarMenu label="Main">
              {MAIN_ITEMS.map((item) => (
                <ProSidebarMenuItem key={item.key} entry={item} />
              ))}
            </ProSidebarMenu>
          </ProSidebarContent>
          <ProSidebarFooter>
            <div className="pro-sidebar__user-menu">
              <button type="button" className="pro-sidebar__user" aria-expanded={open} onClick={() => setOpen((prev) => !prev)}>
                <Avatar name="YZJ" />
                <span className="pro-sidebar__user-text">
                  <span className="pro-sidebar__user-name">Tiantian YZJ</span>
                  <span className="pro-sidebar__user-mail">yzjtiantian@126.com</span>
                </span>
              </button>
              {open ? (
                <div className="pro-sidebar__user-popover" role="menu">
                  <button type="button" role="menuitem" className="pro-sidebar__user-item">Account</button>
                  <button type="button" role="menuitem" className="pro-sidebar__user-item">Preferences</button>
                  <button type="button" role="menuitem" className="pro-sidebar__user-item">Log out</button>
                </div>
              ) : null}
            </div>
          </ProSidebarFooter>
        </ProSidebar>
        <ProSidebarMain title="Dashboard" crumbs={<li className="pro-sidebar__crumb" aria-current="page"><span>Compact · 仅图标 + 用户菜单</span></li>}>
          <p className="pro-sidebar__main-text">侧栏默认折叠为 56 宽的图标栏，悬停图标看提示；右下角头像点开用户菜单。</p>
        </ProSidebarMain>
      </ProSidebarProvider>
    </Frame>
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

/** /pro/sidebar 页面。 */
export function ProSidebarPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">导航</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Sidebar</h1>
        <p>240 宽的应用侧栏：可折叠为图标栏、左右停靠、悬浮 / 内嵌变体、分组与子菜单、页脚操作，窄容器下变抽屉。</p>
      </header>

      <Section title="默认" note="官方 Default · 左停靠 / 240 宽">
        <BasicSidebar />
      </Section>
      <Section title="右侧" note="官方 Right Side">
        <BasicSidebar side="right" />
      </Section>
      <Section title="右侧抽屉" note="官方 Right Side Offcanvas · 折叠时整栏滑出">
        <BasicSidebar side="right" collapsible="offcanvas" defaultOpen={false} mainText="点左上角触发钮或侧栏边缘的 rail 打开侧栏。" />
      </Section>
      <Section title="分组" note="官方 With Groups">
        <BasicSidebar groups={GROUPED} />
      </Section>
      <Section title="可折叠分组" note="官方 Collapsible Groups">
        <BasicSidebar groups={GROUPED.map((group) => ({ ...group, collapsible: true, defaultOpen: group.key !== "settings" }))} />
      </Section>
      <Section title="可折叠" note="官方 Collapsible · 触发钮 / rail 收起为图标栏">
        <BasicSidebar />
      </Section>
      <Section title="减少动效" note="官方 Reduced Motion">
        <BasicSidebar reducedMotion />
      </Section>
      <Section title="悬浮变体" note="官方 Floating Variant · 外距 8 / 圆角 16">
        <BasicSidebar variant="floating" />
      </Section>
      <Section title="带头像" note="官方 With Avatar">
        <BasicSidebar avatar="YZJ" footer={null} />
      </Section>
      <Section title="内嵌变体" note="官方 Inset Variant · 主区成卡片">
        <BasicSidebar variant="inset" />
      </Section>
      <Section title="仅图标" note="官方 Icon Only · 56 宽">
        <BasicSidebar defaultOpen={false} />
      </Section>
      <Section title="复杂" note="官方 Complex · 搜索 + 分组 + 徽标 + 头像">
        <BasicSidebar groups={GROUPED} search avatar="YZJ" footer={FOOTER_ITEMS} />
      </Section>
      <Section title="紧凑 + 用户菜单" note="官方 Compact With User Menu">
        <CompactUserMenuDemo />
      </Section>
      <Section title="Agent Hub" note="官方 Agent Hub · 代理列表与在线状态">
        <BasicSidebar groups={[{ key: "agents", label: "Agents", items: AGENTS }]} mainTitle="Research Agent" mainText="代理列表：右侧圆点表示在线 / 忙碌 / 离线。" />
      </Section>
      <Section title="Agent Workspace" note="官方 Agent Workspace · 工作区切换 + 会话">
        <BasicSidebar groups={[{ key: "threads", label: "Threads", items: THREADS }, { key: "agents", label: "Agents", items: AGENTS }]} search mainTitle="Q4 revenue forecast" mainText="工作区里的会话列表，顶部可搜索。" />
      </Section>
      <Section title="会议笔记" note="官方 Meeting Notes · 笔记 + 日期">
        <BasicSidebar groups={[{ key: "notes", label: "Notes", items: NOTES }]} mainTitle="Weekly sync" mainText="笔记列表：右侧是日期。" />
      </Section>
      <Section title="页面" note="官方 Pages · 嵌套页面树">
        <BasicSidebar groups={[{ key: "pages", label: "Pages", items: PAGES }]} mainTitle="Getting Started" mainText="页面树：可展开的子页面。" />
      </Section>
    </div>
  );
}

export { MAIN_ITEMS as PRO_SIDEBAR_MAIN_ITEMS, FOOTER_ITEMS as PRO_SIDEBAR_FOOTER_ITEMS, GROUPED as PRO_SIDEBAR_GROUPED, Brand as ProSidebarBrand, Avatar as ProSidebarAvatar, ICON as PRO_SIDEBAR_ICONS };
