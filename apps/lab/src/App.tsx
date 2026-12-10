import { useEffect, useState } from "react";
import { Menu, Moon, Sun, X } from "lucide-react";
import ProLab from "@peyt/heroui-pro-remake/lab";
import ProSidebarTree from "@peyt/heroui-pro-remake/lab/sidebar";
import { syncHtmlColorAttrs, useColorModePref } from "@peyt/heroui-pro-remake/lib/theme";

export default function App() {
  const [, setPref, resolved] = useColorModePref();
  const [navOpen, setNavOpen] = useState(false);

  useEffect(() => {
    syncHtmlColorAttrs(resolved);
  }, [resolved]);

  return (
    <div className="lab-root">
      <header className="lab-topbar">
        <button
          type="button"
          className="lab-nav-toggle"
          onClick={() => setNavOpen((open) => !open)}
          aria-label={navOpen ? "关闭组件目录" : "打开组件目录"}
          aria-expanded={navOpen}
        >
          {navOpen ? <X size={16} aria-hidden="true" /> : <Menu size={16} aria-hidden="true" />}
        </button>
        <div className="lab-brand">
          <span className="lab-brand__mark" aria-hidden="true">&gt;_</span>
          <span>HeroUI Pro Remake</span>
        </div>
        <span className="lab-badge">非商业学习</span>
        <button
          type="button"
          className="lab-theme-toggle"
          onClick={() => setPref(resolved === "dark" ? "light" : "dark")}
          aria-label={resolved === "dark" ? "切换到浅色模式" : "切换到深色模式"}
        >
          {resolved === "dark" ? <Sun size={15} aria-hidden="true" /> : <Moon size={15} aria-hidden="true" />}
          {resolved === "dark" ? "浅色" : "深色"}
        </button>
      </header>
      <div className="lab-body">
        <aside className={`lab-sidebar${navOpen ? " is-open" : ""}`} aria-label="组件目录">
          <ProSidebarTree onNavigate={() => setNavOpen(false)} />
        </aside>
        {navOpen && (
          <button
            type="button"
            className="lab-scrim"
            aria-label="关闭组件目录"
            onClick={() => setNavOpen(false)}
          />
        )}
        <main className="app-main">
          <ProLab />
        </main>
      </div>
    </div>
  );
}
