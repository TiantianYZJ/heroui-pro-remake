// Standalone replica lab shell: Pro components / Agent UI / HeroUI Base.
// The host app supplies the topbar, theme toggle, and component-tree sidebar.
// 2026-12-05: Pro token inspector (radius / accent hue / shadow / G3 / motion).
import { useEffect, useState, type CSSProperties, type ReactNode } from "react";
import { Link, useLocation } from "react-router-dom";
import { Sliders } from "@gravity-ui/icons";
import { PRO_COMPONENTS, READY_COUNT, proName } from "./pro-manifest";
import BaseGallery from "./BaseGallery";
import AgentGallery from "./AgentGallery";
import { ProPageFor } from "./pages";
import { ProInspector, PRO_SETTINGS_DEFAULT, PRO_SETTINGS_KEY, proDefaultRadius, type ProLabSettings } from "./ProInspector";
import "@fontsource-variable/inter";
import "../styles/pro.css";
import "../styles/base-gallery.css";
import "../styles/agent-gallery.css";
import "../styles/agent-dataviz.css";
import "../styles/agent-display.css";
import "../styles/docs.css";

function readSettings(): ProLabSettings {
  if (typeof localStorage === "undefined") return PRO_SETTINGS_DEFAULT;
  try {
    const raw = localStorage.getItem(PRO_SETTINGS_KEY);
    if (raw !== null) {
      const parsed = JSON.parse(raw) as Partial<ProLabSettings>;
      const uniformRadius = parsed.uniformRadius === true;
      return {
        radius: uniformRadius && typeof parsed.radius === "number"
          ? Math.min(24, Math.max(0, parsed.radius))
          : PRO_SETTINGS_DEFAULT.radius,
        uniformRadius,
        hue: typeof parsed.hue === "number" ? Math.min(360, Math.max(0, parsed.hue)) : PRO_SETTINGS_DEFAULT.hue,
        shadow: typeof parsed.shadow === "boolean" ? parsed.shadow : PRO_SETTINGS_DEFAULT.shadow,
        g3: typeof parsed.g3 === "boolean" ? parsed.g3 : PRO_SETTINGS_DEFAULT.g3,
        motion: typeof parsed.motion === "boolean" ? parsed.motion : PRO_SETTINGS_DEFAULT.motion,
      };
    }
  } catch {
    /* 本地存储不可用时用默认值 */
  }
  return PRO_SETTINGS_DEFAULT;
}

export default function ProLab() {
  const location = useLocation();
  const slug = location.pathname.replace(/^\/pro\/?/, "").replace(/\/+$/, "");
  const selected = PRO_COMPONENTS.find((c) => c.slug === slug);
  const isBaseGallery = slug === "base" || slug.startsWith("base/");
  const isAgentGallery = slug === "agent" || slug.startsWith("agent/");
  const defaultRadius = proDefaultRadius(slug);
  const [settings, setSettings] = useState<ProLabSettings>(readSettings);
  // 文档式页面默认收起参数面板，把横向空间留给画布；右下角「参数」按钮随时可打开。
  const [inspectorOpen, setInspectorOpen] = useState(false);

  useEffect(() => {
    try {
      localStorage.setItem(PRO_SETTINGS_KEY, JSON.stringify(settings));
    } catch {
      /* 忽略隐私模式写入失败 */
    }
  }, [settings]);

  useEffect(() => {
    document.querySelector(".app-main")?.scrollTo({ top: 0 });
  }, [slug]);

  useEffect(() => {
    if (isBaseGallery || isAgentGallery) return;
    const previous = document.title;
    document.title = slug === "" ? "组件实验室" : `${selected === undefined ? slug : proName(selected)} · 组件实验室`;
    return () => {
      document.title = previous;
    };
  }, [slug, selected, isBaseGallery, isAgentGallery]);

  const vars = {
    "--pro-accent-hue": String(settings.hue),
    ...(settings.uniformRadius
      ? {
          "--pro-r-card": `${Math.round(settings.radius)}px`,
          "--pro-r-md": `${Math.round(settings.radius * 0.75)}px`,
          "--pro-r-sm": `${Math.round(settings.radius * 0.5)}px`,
        }
      : {}),
    ...(settings.shadow ? {} : { "--pro-shadow": "none" }),
  } as CSSProperties;

  function shell(page: ReactNode) {
    return (
      <div
        className="pro-lab"
        style={vars}
        data-pro-g3={settings.g3 ? "on" : "off"}
        data-pro-motion={settings.motion ? "on" : "off"}
        data-pro-shadow={settings.shadow ? "on" : "off"}
        data-pro-radius={settings.uniformRadius ? "custom" : "component"}
      >
        <div className="pro-lab__layout">
          <div className="pro-lab__main">{page}</div>
          {inspectorOpen && (
            <ProInspector
              settings={settings}
              onChange={setSettings}
              onClose={() => setInspectorOpen(false)}
              defaultRadius={defaultRadius}
            />
          )}
        </div>
        {!inspectorOpen && (
          <button
            type="button"
            className="pro-inspector-fab"
            onClick={() => setInspectorOpen(true)}
            aria-label="打开参数调节面板"
          >
            <Sliders width={15} height={15} />
            参数
          </button>
        )}
      </div>
    );
  }

  if (slug === "") return shell(ProPageFor(""));
  if (isBaseGallery) return shell(<BaseGallery />);
  if (isAgentGallery) return shell(<AgentGallery />);
  if (selected === undefined || selected.status === "planned") {
    return shell(
      <div className="pro-lab__content">
        <header className="pro-page-head">
          <div className="pro-page-head__meta">
            <span className="pro-page-head__tag">Pro 组件</span>
            <span className="pro-page-head__tag">待复刻</span>
          </div>
          <h1>{selected === undefined ? "组件不存在" : proName(selected)}</h1>
          <p>
            这个组件已登记在 69 个 Pro 组件的目录里，按批次独立重写；当前已交付 {READY_COUNT} 个。
            左侧带绿点的是可查看页面。
          </p>
        </header>
        <div className="pro-demo pro-demo--plain">
          <Link className="pro-button pro-button--outline" to="/pro">回到概览</Link>
        </div>
      </div>,
    );
  }
  return shell(ProPageFor(selected.slug));
}
