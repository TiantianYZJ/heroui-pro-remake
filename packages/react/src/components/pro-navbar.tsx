// HeroUI Pro 复刻 · Navbar（2026-12-05）
// 官方实测（Storybook）：nav 64 高、底色 oklch(0.9702 0 0)；header 最大宽 1024（max-lg）、内距 0·24、gap 16、垂直居中；
// 品牌区 gap 8；链接 32 高 / 内距 6·12 / 圆角 8 / 14·20，默认 muted、激活为前景色；内容组 gap 4；图标按钮 44×32。
// 紧凑尺寸、滚动隐藏、下拉与移动端菜单官方在自动化环境里只量到静态部分，行为与尺寸按 Pro 惯例实现并在注释标明。
import { useEffect, useRef, useState, type ReactNode } from "react";
import { Button, SearchField } from "@heroui/react";
import { Bell, ChevronDown, Menu, Search } from "lucide-react";
import "../styles/pro.css";
import "./pro-navbar.css";

export interface ProNavbarProps {
  brand?: ReactNode;
  children?: ReactNode;
  actions?: ReactNode;
  /** lg = 最大宽 1024（官方默认）；full = 撑满 */
  maxWidth?: "lg" | "full";
  /** md = 64 高（官方默认）；sm = 52 高（紧凑） */
  size?: "md" | "sm";
  sticky?: boolean;
  /** 向下滚动时隐藏、向上滚动时出现（需要外层有滚动容器） */
  hideOnScroll?: boolean;
  scrollerRef?: React.RefObject<HTMLElement | null>;
  ariaLabel?: string;
}

export function ProNavbar({ brand, children, actions, maxWidth = "lg", size = "md", sticky = false, hideOnScroll = false, scrollerRef, ariaLabel = "主导航" }: ProNavbarProps) {
  const [hidden, setHidden] = useState(false);
  const last = useRef(0);

  useEffect(() => {
    if (!hideOnScroll) return;
    const box = scrollerRef?.current;
    if (!box) return;
    const onScroll = () => {
      const top = box.scrollTop;
      setHidden(top > last.current && top > 64);
      last.current = top;
    };
    box.addEventListener("scroll", onScroll, { passive: true });
    return () => box.removeEventListener("scroll", onScroll);
  }, [hideOnScroll, scrollerRef]);

  return (
    <nav className={`pro-navbar pro-navbar--${size}`} data-slot="navbar" data-sticky={sticky ? "true" : undefined} data-hidden={hidden ? "true" : undefined} aria-label={ariaLabel}>
      <div className="pro-navbar__header" data-max={maxWidth}>
        {brand ? <div className="pro-navbar__brand">{brand}</div> : null}
        <div className="pro-navbar__spacer" aria-hidden="true" />
        {children ? <div className="pro-navbar__content">{children}</div> : null}
        <div className="pro-navbar__spacer" aria-hidden="true" />
        {actions ? <div className="pro-navbar__content">{actions}</div> : null}
      </div>
    </nav>
  );
}

export interface ProNavbarItemProps {
  children?: ReactNode;
  active?: boolean;
  icon?: ReactNode;
  href?: string;
  onPress?: () => void;
  ariaLabel?: string;
}

export function ProNavbarItem({ children, active = false, icon, href, onPress, ariaLabel }: ProNavbarItemProps) {
  const className = "pro-navbar__item";
  const content = (
    <>
      {icon ? <span className="pro-navbar__item-icon">{icon}</span> : null}
      {children ? <span className="pro-navbar__item-label">{children}</span> : null}
    </>
  );
  if (href) {
    return (
      <a className={className} href={href} data-active={active ? "true" : undefined} aria-current={active ? "page" : undefined} aria-label={ariaLabel} onClick={(event) => { event.preventDefault(); onPress?.(); }}>
        {content}
      </a>
    );
  }
  return (
    <button type="button" className={className} data-active={active ? "true" : undefined} aria-label={ariaLabel} onClick={onPress}>
      {content}
    </button>
  );
}

/** 带下拉面板的导航项：点击展开，外部点击或 Esc 关闭。 */
export function ProNavbarDropdown({ label, children }: { label: string; children: ReactNode }) {
  const [open, setOpen] = useState(false);
  const wrap = useRef<HTMLDivElement>(null);
  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!wrap.current?.contains(event.target as Node)) setOpen(false);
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
  }, [open]);
  return (
    <div className="pro-navbar__dropdown" ref={wrap}>
      <button type="button" className="pro-navbar__item" aria-expanded={open} aria-haspopup="menu" data-active={open ? "true" : undefined} onClick={() => setOpen((prev) => !prev)}>
        <span className="pro-navbar__item-label">{label}</span>
        <span className="pro-navbar__item-icon pro-navbar__item-icon--chevron" data-open={open ? "true" : undefined}>
          <ChevronDown size={14} />
        </span>
      </button>
      {open ? (
        <div className="pro-navbar__menu" role="menu">
          {children}
        </div>
      ) : null}
    </div>
  );
}

export function ProNavbarMenuItem({ children, description, icon }: { children: ReactNode; description?: string; icon?: ReactNode }) {
  return (
    <button type="button" role="menuitem" className="pro-navbar__menu-item">
      {icon ? <span className="pro-navbar__menu-icon">{icon}</span> : null}
      <span className="pro-navbar__menu-text">
        <span className="pro-navbar__menu-title">{children}</span>
        {description ? <span className="pro-navbar__menu-desc">{description}</span> : null}
      </span>
    </button>
  );
}

export function ProNavbarDivider() {
  return <span className="pro-navbar__divider" role="separator" aria-orientation="vertical" />;
}

export function ProNavbarAvatar({ name = "T" }: { name?: string }) {
  return (
    <span className="pro-navbar__avatar" role="img" aria-label={`${name} 的头像`}>
      {name.slice(0, 1)}
    </span>
  );
}

export function ProNavbarBrand({ name = "HeroUI" }: { name?: string }) {
  return (
    <>
      <span className="pro-navbar__logo" aria-hidden="true">
        <svg viewBox="0 0 22 22" width={22} height={22} fill="currentColor">
          <path d="M4 3h5v16H4zM11 8l7-5v6l-7 5z" />
        </svg>
      </span>
      <span className="pro-navbar__brand-name">{name}</span>
    </>
  );
}

// ---------------------------------------------------------------- 示例
const LINKS = ["Features", "Customers", "Integrations", "Pricing"];

function DefaultActions() {
  return (
    <>
      <ProNavbarItem ariaLabel="搜索" icon={<Search size={18} />} />
      <ProNavbarItem ariaLabel="通知" icon={<Bell size={18} />} />
      <ProNavbarDivider />
      <ProNavbarAvatar />
    </>
  );
}

function DefaultDemo({ size = "md" }: { size?: "md" | "sm" }) {
  const [active, setActive] = useState("Customers");
  return (
    <div className="pro-navbar-demo__frame">
      <ProNavbar
        size={size}
        brand={<ProNavbarBrand />}
        actions={<DefaultActions />}
      >
        {LINKS.map((link) => (
          <ProNavbarItem key={link} active={link === active} onPress={() => setActive(link)}>
            {link}
          </ProNavbarItem>
        ))}
      </ProNavbar>
    </div>
  );
}

function HideOnScrollDemo() {
  const scroller = useRef<HTMLDivElement>(null);
  return (
    <div className="pro-navbar-demo__frame pro-navbar-demo__frame--scroll" ref={scroller}>
      <ProNavbar sticky hideOnScroll scrollerRef={scroller} brand={<ProNavbarBrand />} actions={<DefaultActions />}>
        {LINKS.map((link) => (
          <ProNavbarItem key={link} active={link === "Features"}>
            {link}
          </ProNavbarItem>
        ))}
      </ProNavbar>
      <div className="pro-navbar-demo__content">
        {Array.from({ length: 12 }, (_, i) => (
          <p key={i}>向下滚动时导航栏收起，向上滚动时重新出现。第 {i + 1} 段。</p>
        ))}
      </div>
    </div>
  );
}

function WithMenuDemo() {
  const [open, setOpen] = useState(false);
  return (
    <div className="pro-navbar-demo__frame pro-navbar-demo__frame--menu">
      <ProNavbar
        brand={<ProNavbarBrand />}
        actions={
          <>
            <ProNavbarItem ariaLabel="搜索" icon={<Search size={18} />} />
            <ProNavbarItem ariaLabel="打开菜单" icon={<Menu size={18} />} onPress={() => setOpen((prev) => !prev)} />
          </>
        }
      />
      {open ? (
        <div className="pro-navbar-demo__mobile" role="menu">
          {LINKS.map((link) => (
            <button key={link} type="button" role="menuitem" className="pro-navbar-demo__mobile-item">
              {link}
            </button>
          ))}
        </div>
      ) : null}
    </div>
  );
}

function DocsDemo() {
  const [query, setQuery] = useState("");
  return (
    <div className="pro-navbar-demo__frame">
      <ProNavbar
        brand={<ProNavbarBrand />}
        actions={
          <>
            <SearchField value={query} onChange={setQuery} aria-label="搜索文档" className="pro-navbar-demo__search">
              <SearchField.Group>
                <SearchField.SearchIcon aria-hidden="true" />
                <SearchField.Input placeholder="Search docs..." />
                <SearchField.ClearButton aria-label="Clear search" />
              </SearchField.Group>
            </SearchField>
            <Button variant="primary" size="sm">
              Get Started
            </Button>
          </>
        }
      >
        {["Docs", "Components", "Themes"].map((link) => (
          <ProNavbarItem key={link} active={link === "Docs"}>
            {link}
          </ProNavbarItem>
        ))}
      </ProNavbar>
    </div>
  );
}

function DropdownDemo() {
  return (
    <div className="pro-navbar-demo__frame">
      <ProNavbar brand={<ProNavbarBrand />} actions={<DefaultActions />}>
        <ProNavbarDropdown label="Products">
          <ProNavbarMenuItem description="Composable primitives">Components</ProNavbarMenuItem>
          <ProNavbarMenuItem description="Ready-made sections">Templates</ProNavbarMenuItem>
          <ProNavbarMenuItem description="Figma kit">Design Kit</ProNavbarMenuItem>
        </ProNavbarDropdown>
        <ProNavbarItem>Docs</ProNavbarItem>
        <ProNavbarItem>Pricing</ProNavbarItem>
      </ProNavbar>
    </div>
  );
}

function DashboardDemo() {
  const [tab, setTab] = useState("Overview");
  return (
    <div className="pro-navbar-demo__frame">
      <ProNavbar
        brand={<ProNavbarBrand name="Studio" />}
        actions={
          <>
            <ProNavbarItem>Upgrade</ProNavbarItem>
            <ProNavbarDivider />
            <ProNavbarAvatar name="YZJ" />
          </>
        }
      >
        <ProNavbarDropdown label="peyt-dashboard">
          <ProNavbarMenuItem description="Production">dash.peyt.org</ProNavbarMenuItem>
          <ProNavbarMenuItem description="Preview">lab.peyt.org</ProNavbarMenuItem>
        </ProNavbarDropdown>
        {["Overview", "Members", "Settings"].map((item) => (
          <ProNavbarItem key={item} active={item === tab} onPress={() => setTab(item)}>
            {item}
          </ProNavbarItem>
        ))}
      </ProNavbar>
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

/** /pro/navbar 页面。 */
export function ProNavbarPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">导航</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Navbar</h1>
        <p>64 高的顶部导航：品牌 + 弹性占位 + 链接组 + 操作区；支持吸顶、滚动隐藏、下拉与移动端菜单。</p>
      </header>

      <Section title="默认" note="官方 Default · 64 高 / 最大宽 1024">
        <DefaultDemo />
      </Section>
      <Section title="滚动隐藏" note="官方 Hide On Scroll · 向下收起、向上出现">
        <HideOnScrollDemo />
      </Section>
      <Section title="带菜单" note="官方 With Menu · 移动端抽屉">
        <WithMenuDemo />
      </Section>
      <Section title="文档站" note="官方 Docs Site · 搜索框 + 主按钮">
        <DocsDemo />
      </Section>
      <Section title="带下拉" note="官方 With Dropdowns">
        <DropdownDemo />
      </Section>
      <Section title="仪表盘" note="官方 Dashboard · 项目切换 + 页签">
        <DashboardDemo />
      </Section>
      <Section title="紧凑" note="官方 Compact · 52 高">
        <DefaultDemo size="sm" />
      </Section>
    </div>
  );
}
