// Agent UI 文档页（2026-12-10）：Storybook 文档式页头 + 画布 + 中文说明 + 上一个/下一个。
// 目录由站点侧栏的 ProSidebarTree 承担，这里不再重复左侧列表。
import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { AGENT_CATEGORIES, agentCategory, type AgentCategory, type AgentStory } from "./agent-manifest";
import { AgentFormDemo } from "./agent-demos-form";
import { AgentDataVizDemo } from "./agent-demos-dataviz";
import { AgentDisplayDemo } from "./agent-demos-display";
import { AgentActionsDemo, AgentExportDemo, AgentJsonDemo, AgentOpenUIDemo, AgentTemplateDemo } from "./agent-demos-extras";
import DocsCanvas from "./DocsCanvas";

const CATEGORY_DESC: Record<string, string> = {
  "form-elements": "表单范式：标签在上、控件占满整行；Switch 行保持开关在右侧。",
  "display-information": "信息展示：图片、列表、时间线、媒体卡片与消息来源。",
  "data-visualization": "数据可视化：图表、指标卡、仪表与数据表共用同一套表面与字号。",
  actions: "动作与跟进建议：按钮变体、整行动作、后续追问与审批。",
  "json-render": "JSON 驱动的结构化渲染：数据集、指标与流式输出。",
  openui: "流式生成界面：文本先到，布局随后补齐。",
  "design-system": "设计系统：导出抽屉的六种保存与回退状态。",
  templates: "整页模板：组件在真实布局中的组合方式。",
};

function StoryDemo({ category, story }: { category: AgentCategory; story: AgentStory }) {
  if (category.slug === "form-elements") return <AgentFormDemo slug={story.slug} />;
  if (category.slug === "data-visualization") return <AgentDataVizDemo slug={story.slug} />;
  if (category.slug === "display-information") return <AgentDisplayDemo slug={story.slug} />;
  if (category.slug === "actions") return <AgentActionsDemo slug={story.slug} />;
  if (category.slug === "json-render") return <AgentJsonDemo slug={story.slug} />;
  if (category.slug === "openui") return <AgentOpenUIDemo />;
  if (category.slug === "design-system") return <AgentExportDemo slug={story.slug} />;
  if (category.slug === "templates") return <AgentTemplateDemo slug={story.slug} />;
  return null;
}

export default function AgentGallery() {
  const location = useLocation();
  const rest = location.pathname.replace(/^\/pro\/agent\/?/, "").replace(/\/+$/, "");
  const [categorySlug, storySlug] = rest.split("/");
  const category = agentCategory(categorySlug) ?? AGENT_CATEGORIES[0];
  const story =
    category.stories.find((s) => s.slug === storySlug) ??
    category.stories.find((s) => s.status === "ready") ??
    category.stories[0];
  useEffect(() => {
    const previous = document.title;
    document.title = `${story.name} · ${category.name} · 组件实验室`;
    return () => {
      document.title = previous;
    };
  }, [story.name, category.name]);

  const index = category.stories.findIndex((s) => s.slug === story.slug);
  const prev = index > 0 ? category.stories[index - 1] : null;
  const next = index < category.stories.length - 1 ? category.stories[index + 1] : null;

  return (
    <div className="docs-page">
      <header className="docs-head">
        <div className="docs-eyebrow">
          <span>Agent UI</span>
          <span className="docs-eyebrow__sep">/</span>
          <span>{category.name}</span>
        </div>
        <h1 className="docs-title">{story.name}</h1>
        <p className="docs-desc">
          {CATEGORY_DESC[category.slug] ?? "按公开 Storybook 示例重写的交互示例。"}
        </p>
        <div className="docs-meta">
          <span className="docs-meta__item">
            <span className="docs-meta__dot" aria-hidden="true" />
            已复刻
          </span>
          <span className="docs-meta__item">
            Story <strong>{index + 1} / {category.stories.length}</strong>
          </span>
          <span className="docs-meta__item">
            分类 <strong>{category.name}</strong>
          </span>
          <span className="docs-meta__item">
            来源 <strong>HeroUI Storybook</strong>
          </span>
        </div>
      </header>

      <DocsCanvas minHeight={category.slug === "templates" ? 500 : 460}>
        <StoryDemo category={category} story={story} />
      </DocsCanvas>

      <nav className="docs-pager" aria-label="Story 导航">
        <Link
          className="docs-pager__link"
          to={prev === null ? `/pro/agent/${category.slug}/${story.slug}` : `/pro/agent/${category.slug}/${prev.slug}`}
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
          to={next === null ? `/pro/agent/${category.slug}/${story.slug}` : `/pro/agent/${category.slug}/${next.slug}`}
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