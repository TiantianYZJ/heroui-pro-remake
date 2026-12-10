// HeroUI Pro 复刻 · AppLayout（2026-12-05）
// 官方实测（Storybook）：provider（data-app-layout / data-scroll-mode="page" / data-aside-mobile="hidden"）+ aside 240 + body；
// body = header 64（内嵌 navbar，左侧触发钮 + 面包屑，右侧操作）+ main（内距 24，标题 24·32·600，正文 16·24 muted）。
// 侧栏与导航栏直接复用本仓库的 ProSidebar / ProNavbar；右侧栏、工具栏、可调宽度与内容滚动按官方 story 名称实现。
import { useRef, useState, type ReactNode } from "react";
import { Button, SearchField } from "@heroui/react";
import { Bell, Home, PanelRight, Search, X } from "lucide-react";
import { ProNavbar, ProNavbarAvatar, ProNavbarDivider, ProNavbarItem } from "./pro-navbar";
import {
  PRO_SIDEBAR_FOOTER_ITEMS,
  PRO_SIDEBAR_GROUPED,
  PRO_SIDEBAR_MAIN_ITEMS,
  ProSidebar,
  ProSidebarAvatar,
  ProSidebarBrand,
  ProSidebarContent,
  ProSidebarFooter,
  ProSidebarGroup,
  ProSidebarHeader,
  ProSidebarMenu,
  ProSidebarMenuItem,
  ProSidebarProvider,
  ProSidebarTrigger,
  useProSidebar,
  type ProSidebarGroupData,
} from "./pro-sidebar";
import "../styles/pro.css";
import "./pro-app-layout.css";

export interface ProAppLayoutProps {
  sidebar: ReactNode;
  /** header 左侧：触发钮 + 面包屑 */
  header?: ReactNode;
  /** header 右侧操作 */
  actions?: ReactNode;
  toolbar?: ReactNode;
  aside?: ReactNode;
  asideTitle?: string;
  asideWidth?: number;
  resizableAside?: boolean;
  /** page = 整个 body 滚动；content = 只有主区滚动 */
  scrollMode?: "page" | "content";
  children: ReactNode;
  height?: number;
}

export function ProAppLayout({ sidebar, header, actions, toolbar, aside, asideTitle = "Details", asideWidth = 280, resizableAside = false, scrollMode = "page", children, height = 560 }: ProAppLayoutProps) {
  const { isMobile } = useProSidebar();
  const [asideWidthState, setAsideWidthState] = useState(asideWidth);
  const [asideOpen, setAsideOpen] = useState(false);
  const start = useRef({ x: 0, w: 0 });
  return (
    <div className="pro-app-layout" data-scroll-mode={scrollMode} data-aside-mobile={aside ? (isMobile ? "sheet" : "hidden") : undefined} style={{ height }}>
      {sidebar}
      <div className="pro-app-layout__body">
        <header className="pro-app-layout__header">
          <ProNavbar
            sticky
            maxWidth="full"
            brand={
              <>
                {header}
                {aside && isMobile ? <ProNavbarItem ariaLabel="打开右侧栏" icon={<PanelRight size={18} />} onPress={() => setAsideOpen(true)} /> : null}
              </>
            }
            actions={actions}
          />
        </header>
        {toolbar ? <div className="pro-app-layout__toolbar">{toolbar}</div> : null}
        <div className="pro-app-layout__content">
          <main className="pro-app-layout__main" data-scroll-mode={scrollMode}>
            {children}
          </main>
          {aside ? (
            <aside className="pro-app-layout__aside" data-mobile={isMobile ? "true" : undefined} data-open={asideOpen ? "true" : undefined} style={{ width: asideWidthState }} aria-label={asideTitle}>
              {resizableAside ? (
                <div
                  className="pro-app-layout__aside-resizer"
                  role="separator"
                  aria-orientation="vertical"
                  aria-label="Resize aside"
                  aria-valuenow={asideWidthState}
                  tabIndex={0}
                  onPointerDown={(event) => {
                    event.currentTarget.setPointerCapture(event.pointerId);
                    start.current = { x: event.clientX, w: asideWidthState };
                  }}
                  onPointerMove={(event) => {
                    if (!event.currentTarget.hasPointerCapture(event.pointerId)) return;
                    setAsideWidthState(Math.min(420, Math.max(200, start.current.w - (event.clientX - start.current.x))));
                  }}
                  onPointerUp={(event) => event.currentTarget.releasePointerCapture(event.pointerId)}
                  onKeyDown={(event) => {
                    if (event.key === "ArrowLeft") setAsideWidthState((w) => Math.min(420, w + 16));
                    if (event.key === "ArrowRight") setAsideWidthState((w) => Math.max(200, w - 16));
                  }}
                />
              ) : null}
              <div className="pro-app-layout__aside-head">
                <span className="pro-app-layout__aside-title">{asideTitle}</span>
                {isMobile ? (
                  <button type="button" className="pro-app-layout__aside-close" aria-label="关闭右侧栏" onClick={() => setAsideOpen(false)}>
                    <X size={16} />
                  </button>
                ) : null}
              </div>
              <div className="pro-app-layout__aside-body">{aside}</div>
            </aside>
          ) : null}
        </div>
      </div>
    </div>
  );
}

export function ProAppLayoutCrumbs({ items }: { items: { label: string; icon?: ReactNode; current?: boolean }[] }) {
  return (
    <ol className="pro-app-layout__crumbs" aria-label="导航栏">
      {items.map((item) => (
        <li key={item.label} className="pro-app-layout__crumb" aria-current={item.current ? "page" : undefined}>
          {item.icon}
          <span>{item.label}</span>
        </li>
      ))}
    </ol>
  );
}

// ---------------------------------------------------------------- 示例
const DOC_GROUPS: ProSidebarGroupData[] = [
  { key: "start", label: "Getting Started", items: [{ key: "intro", label: "Introduction", active: true }, { key: "install", label: "Installation" }, { key: "theming", label: "Theming" }] },
  { key: "components", label: "Components", items: [{ key: "button", label: "Button" }, { key: "card", label: "Card" }, { key: "input", label: "Input" }, { key: "select", label: "Select" }] },
];
const DEFAULT_TEXT = "The sidebar fills the full viewport height while the navbar and main content live in the right column. Resize to mobile to see the sidebar collapse into a sheet.";
const ASIDE_TEXT = "右侧栏：详情、属性或检查器。窄容器下变成抽屉，由顶栏的按钮打开。";

function LayoutDemo({
  variant = "sidebar",
  collapsible = "icon",
  defaultOpen = true,
  groups,
  resizable = false,
  resizableAside = false,
  aside = false,
  toolbar,
  scrollMode = "page",
  title = "Dashboard",
  text = DEFAULT_TEXT,
  crumbs,
  search = false,
  avatar = false,
  cards = false,
  long = false,
}: {
  variant?: "sidebar" | "floating" | "inset";
  collapsible?: "icon" | "offcanvas" | "none";
  defaultOpen?: boolean;
  groups?: ProSidebarGroupData[];
  resizable?: boolean;
  resizableAside?: boolean;
  aside?: boolean;
  toolbar?: ReactNode;
  scrollMode?: "page" | "content";
  title?: string;
  text?: string;
  crumbs?: { label: string; icon?: ReactNode; current?: boolean }[];
  search?: boolean;
  avatar?: boolean;
  cards?: boolean;
  long?: boolean;
}) {
  const [query, setQuery] = useState("");
  const data = groups ?? [{ key: "main", items: PRO_SIDEBAR_MAIN_ITEMS }];
  return (
    <div className="pro-app-layout-demo__frame">
      <ProSidebarProvider defaultOpen={defaultOpen}>
        <ProAppLayout
          scrollMode={scrollMode}
          toolbar={toolbar}
          aside={aside ? <p>{ASIDE_TEXT}</p> : undefined}
          resizableAside={resizableAside}
          header={
            <>
              <ProSidebarTrigger />
              <ProAppLayoutCrumbs items={crumbs ?? [{ label: title, icon: <Home size={14} />, current: true }]} />
            </>
          }
          actions={
            <>
              {search ? (
                <SearchField value={query} onChange={setQuery} aria-label="搜索" className="pro-app-layout-demo__search">
                  <SearchField.Group>
                    <SearchField.SearchIcon aria-hidden="true" />
                    <SearchField.Input placeholder="Search..." />
                    <SearchField.ClearButton aria-label="Clear search" />
                  </SearchField.Group>
                </SearchField>
              ) : null}
              <ProNavbarItem ariaLabel="搜索" icon={<Search size={18} />} />
              <ProNavbarItem ariaLabel="通知" icon={<Bell size={18} />} />
              <ProNavbarDivider />
              <ProNavbarAvatar name="JG" />
            </>
          }
          sidebar={
            <ProSidebar variant={variant} collapsible={collapsible} resizable={resizable}>
              <ProSidebarHeader>
                <ProSidebarBrand />
              </ProSidebarHeader>
              <ProSidebarContent>
                {data.map((group) => (
                  <ProSidebarGroup key={group.key} label={group.label} collapsible={group.collapsible} defaultOpen={group.defaultOpen}>
                    <ProSidebarMenu label={group.label ?? "Main"}>
                      {group.items.map((item) => (
                        <ProSidebarMenuItem key={item.key} entry={item} />
                      ))}
                    </ProSidebarMenu>
                  </ProSidebarGroup>
                ))}
              </ProSidebarContent>
              <ProSidebarFooter>
                {avatar ? (
                  <div className="pro-sidebar__user">
                    <ProSidebarAvatar name="YZJ" />
                    <span className="pro-sidebar__user-text">
                      <span className="pro-sidebar__user-name">Tiantian YZJ</span>
                      <span className="pro-sidebar__user-mail">yzjtiantian@126.com</span>
                    </span>
                  </div>
                ) : null}
                <ProSidebarMenu label="Footer actions">
                  {PRO_SIDEBAR_FOOTER_ITEMS.map((item) => (
                    <ProSidebarMenuItem key={item.key} entry={item} />
                  ))}
                </ProSidebarMenu>
              </ProSidebarFooter>
            </ProSidebar>
          }
        >
          <h1 className="pro-app-layout__title">{title}</h1>
          <p className="pro-app-layout__text">{text}</p>
          {cards ? (
            <div className="pro-app-layout__cards">
              {["Active users", "Conversion", "Revenue"].map((label, index) => (
                <div key={label} className="pro-app-layout__card">
                  <span className="pro-app-layout__card-label">{label}</span>
                  <span className="pro-app-layout__card-value">{["12,480", "3.2%", "$48,120"][index]}</span>
                </div>
              ))}
            </div>
          ) : null}
          {long ? Array.from({ length: 14 }, (_, i) => <p key={i} className="pro-app-layout__text">第 {i + 1} 段内容：{scrollMode === "content" ? "只有主区滚动，顶栏保持不动。" : "整个右栏一起滚动。"}</p>) : null}
        </ProAppLayout>
      </ProSidebarProvider>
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

/** /pro/app-layout 页面。 */
export function ProAppLayoutPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">布局</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>App Layout</h1>
        <p>侧栏 + 顶栏 + 主区的整体骨架：顶栏里嵌导航栏（触发钮与面包屑在左、操作在右），可加右侧栏、工具栏，支持可调宽度与两种滚动模式。</p>
      </header>

      <Section title="默认" note="官方 Default · 侧栏 240 + 顶栏 64">
        <LayoutDemo />
      </Section>
      <Section title="可折叠" note="官方 Collapsible · 默认收起为图标栏">
        <LayoutDemo defaultOpen={false} />
      </Section>
      <Section title="内嵌侧栏" note="官方 With Inset Sidebar">
        <LayoutDemo variant="inset" />
      </Section>
      <Section title="悬浮侧栏" note="官方 Floating Sidebar">
        <LayoutDemo variant="floating" />
      </Section>
      <Section title="文档站" note="官方 Docs Site · 文档目录 + 顶栏搜索">
        <LayoutDemo groups={DOC_GROUPS} search title="Introduction" text="文档站布局：左侧文档目录，顶栏带搜索框。" />
      </Section>
      <Section title="内嵌仪表盘" note="官方 Inset Dashboard · 指标卡">
        <LayoutDemo variant="inset" cards title="Dashboard" text="内嵌变体 + 指标卡。" />
      </Section>
      <Section title="带右侧栏" note="官方 With Aside">
        <LayoutDemo aside title="Analytics" text="主区右侧带详情栏。" />
      </Section>
      <Section title="右侧栏抽屉" note="官方 Aside Mobile Sheet · 窄容器下变抽屉">
        <LayoutDemo aside title="Analytics" text="把示例框缩窄（或窗口变窄）时，右侧栏变成由顶栏按钮打开的抽屉。" />
      </Section>
      <Section title="带面包屑" note="官方 With Breadcrumbs · 多级">
        <LayoutDemo crumbs={[{ label: "Workspace" }, { label: "Projects" }, { label: "PEYT Dashboard", current: true }]} title="PEYT Dashboard" text="多级面包屑：当前页为前景色加粗。" />
      </Section>
      <Section title="抽屉" note="官方 Offcanvas · 折叠时整栏滑出">
        <LayoutDemo collapsible="offcanvas" defaultOpen={false} text="点左上角触发钮打开侧栏；收起时侧栏完全滑出。" />
      </Section>
      <Section title="复杂" note="官方 Complex · 分组 + 头像 + 工具栏 + 右侧栏">
        <LayoutDemo
          groups={PRO_SIDEBAR_GROUPED}
          search
          avatar
          aside
          toolbar={
            <>
              <Button variant="secondary" size="sm">Last 7 days</Button>
              <Button variant="ghost" size="sm">Export</Button>
            </>
          }
          title="Overview"
          text="复杂布局：分组侧栏、顶栏搜索、工具栏、右侧详情。"
        />
      </Section>
      <Section title="可调侧栏" note="官方 Resizable Sidebar · 拖侧栏右缘 180–420">
        <LayoutDemo resizable text="拖动侧栏内侧边缘（或聚焦后按左右方向键）调整宽度。" />
      </Section>
      <Section title="可调右侧栏" note="官方 Resizable Aside · 拖右侧栏左缘 200–420">
        <LayoutDemo aside resizableAside title="Analytics" text="拖动右侧栏左缘调整宽度。" />
      </Section>
      <Section title="内容滚动" note="官方 Content Scroll Mode · 只有主区滚动">
        <LayoutDemo scrollMode="content" long title="Content scroll" text="顶栏固定，主区独立滚动。" />
      </Section>
      <Section title="带工具栏" note="官方 With Toolbar">
        <LayoutDemo toolbar={<><Button variant="secondary" size="sm">Filter</Button><Button variant="ghost" size="sm">Sort</Button></>} title="Projects" text="顶栏下方多一行工具栏。" />
      </Section>
    </div>
  );
}
