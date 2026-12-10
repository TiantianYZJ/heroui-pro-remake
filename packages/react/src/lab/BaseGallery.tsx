// HeroUI Base 文档页（2026-12-10）：Storybook 文档式页头 + 画布 + 用法 + 同组组件。
// 目录由站点侧栏的 ProSidebarTree 承担，这里不再重复左侧列表。
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { BASE_COMPONENTS, BASE_GROUPED, BASE_TOTAL, baseComponent } from "./base-manifest";
import { BaseInputDemos } from "./base-demos-inputs";
import { BaseCollectionDemos } from "./base-demos-collections";
import { BaseOverlayDemos } from "./base-demos-overlays";
import { BaseFeedbackDemos } from "./base-demos-feedback";
import { BaseDisplayDemos } from "./base-demos-display";
import DocsCanvas from "./DocsCanvas";

function BaseDemo({ slug }: { slug: string }) {
  return (
    <>
      <BaseInputDemos slug={slug} />
      <BaseCollectionDemos slug={slug} />
      <BaseOverlayDemos slug={slug} />
      <BaseFeedbackDemos slug={slug} />
      <BaseDisplayDemos slug={slug} />
    </>
  );
}

export default function BaseGallery() {
  const location = useLocation();
  const slug = location.pathname.replace(/^\/pro\/base\/?/, "").replace(/\/+$/, "");
  const selected = baseComponent(slug) ?? BASE_COMPONENTS[0];
  useEffect(() => {
    const previous = document.title;
    document.title = `${selected.name} · HeroUI Base · 组件实验室`;
    return () => {
      document.title = previous;
    };
  }, [selected.name]);

  const index = BASE_COMPONENTS.findIndex((item) => item.slug === selected.slug);
  const prev = index > 0 ? BASE_COMPONENTS[index - 1] : null;
  const next = index < BASE_COMPONENTS.length - 1 ? BASE_COMPONENTS[index + 1] : null;
  const group = BASE_GROUPED.find((entry) => entry.group === selected.group);
  const related = (group?.items ?? []).filter((item) => item.slug !== selected.slug).slice(0, 6);
  const importName = selected.name.replace(/\s+/g, "");

  return (
    <div className="docs-page">
      <header className="docs-head">
        <div className="docs-eyebrow">
          <span>HeroUI Base</span>
          <span className="docs-eyebrow__sep">/</span>
          <span>{selected.group}</span>
        </div>
        <h1 className="docs-title">{selected.name}</h1>
        <p className="docs-desc">{selected.description}</p>
        <div className="docs-meta">
          <span className="docs-meta__item">
            <span className="docs-meta__dot" aria-hidden="true" />
            开源组件
          </span>
          <span className="docs-meta__item">
            序号 <strong>{index + 1} / {BASE_TOTAL}</strong>
          </span>
          <span className="docs-meta__item">
            分组 <strong>{selected.group}</strong>
          </span>
          <span className="docs-meta__item">
            版本 <strong>HeroUI v3</strong>
          </span>
        </div>
      </header>

      <DocsCanvas minHeight={420}>
        <BaseDemo slug={selected.slug} />
      </DocsCanvas>

      <section className="docs-section">
        <div className="docs-section__head">
          <h2>用法</h2>
          <span className="docs-section__note">从 @heroui/react 直接引入</span>
        </div>
        <pre className="docs-code">{`import { ${importName} } from "@heroui/react";`}</pre>
        <p className="docs-text" style={{ marginTop: 10 }}>
          组件样式由 HeroUI 主题令牌提供；颜色、圆角与动效跟随站点当前的浅色 / 深色模式。
        </p>
      </section>

      {related.length > 0 && (
        <section className="docs-section">
          <div className="docs-section__head">
            <h2>同组组件</h2>
            <span className="docs-section__note">{selected.group} · {group?.items.length ?? 0} 个</span>
          </div>
          <div className="docs-related">
            {related.map((item) => (
              <Link key={item.slug} to={`/pro/base/${item.slug}`} className="docs-related__item">
                <span>{item.name}</span>
                <span>打开</span>
              </Link>
            ))}
          </div>
        </section>
      )}

      <nav className="docs-pager" aria-label="组件导航">
        <Link
          className="docs-pager__link"
          to={prev === null ? `/pro/base/${selected.slug}` : `/pro/base/${prev.slug}`}
          aria-disabled={prev === null}
          onClick={(e) => {
            if (prev === null) e.preventDefault();
          }}
        >
          <span>上一个</span>
          <strong>{prev === null ? "已是第一个" : prev.name}</strong>
        </Link>
        <Link
          className="docs-pager__link docs-pager__link--next"
          to={next === null ? `/pro/base/${selected.slug}` : `/pro/base/${next.slug}`}
          aria-disabled={next === null}
          onClick={(e) => {
            if (next === null) e.preventDefault();
          }}
        >
          <span>下一个</span>
          <strong>{next === null ? "已是最后一个" : next.name}</strong>
        </Link>
      </nav>
    </div>
  );
}