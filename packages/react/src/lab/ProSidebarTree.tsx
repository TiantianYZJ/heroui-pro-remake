// 实验室侧栏目录树（2026-12-10）：Pro Components / Agent UI / HeroUI Base。
// 只替换 /pro 下的实验室导航，站点侧栏本身的结构、宽度、层级不变。
import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { ChevronRight, FileText, Folder, FolderOpen } from "lucide-react";
import { PRO_COMPONENTS, PRO_GROUPS, PRO_GROUP_LABELS, PRO_TOTAL, READY_COUNT, proName } from "./pro-manifest";
import { AGENT_CATEGORIES, AGENT_TOTAL } from "./agent-manifest";
import { BASE_GROUPED, BASE_TOTAL } from "./base-manifest";

function TreeChevron({ open }: { open: boolean }) {
  return (
    <ChevronRight
      size={12}
      aria-hidden="true"
      className={`pro-tree-chevron${open ? " is-open" : ""}`}
    />
  );
}

export default function ProSidebarTree({ onNavigate }: { onNavigate?: () => void }) {
  const location = useLocation();
  const path = location.pathname.replace(/\/+$/, "") || "/";
  const [query, setQuery] = useState("");
  const [open, setOpen] = useState<Set<string>>(() => new Set());

  const agentCategorySlug = path.startsWith("/pro/agent/") ? path.split("/")[3] ?? "" : "";
  const agentStorySlug = path.startsWith("/pro/agent/") ? path.split("/")[4] ?? "" : "";
  const baseSlug = path.startsWith("/pro/base/") ? path.split("/")[3] ?? "" : "";
  const proSlug = path.startsWith("/pro/") && !path.startsWith("/pro/base") && !path.startsWith("/pro/agent")
    ? path.split("/")[2] ?? ""
    : "";

  // 路由变化时自动展开当前根 + 当前分组/分类。
  useEffect(() => {
    // 只展开当前路由所在的一支；切换根目录时其他根自动收起，保持树清爽。
    const next = new Set<string>();
    if (path.startsWith("/pro/agent")) {
      next.add("agent");
      if (agentCategorySlug !== "") next.add(`agent:${agentCategorySlug}`);
    } else if (path.startsWith("/pro/base")) {
      next.add("base");
      const hit = BASE_GROUPED.find((group) => group.items.some((item) => item.slug === baseSlug));
      if (hit !== undefined) next.add(`base:${hit.group}`);
    } else {
      next.add("pro");
      const hit = PRO_COMPONENTS.find((item) => item.slug === proSlug);
      if (hit !== undefined) next.add(`pro:${hit.group}`);
    }
    setOpen(next);
  }, [path, agentCategorySlug, baseSlug, proSlug]);

  const q = query.trim().toLowerCase();
  const filtering = q !== "";

  const toggle = (key: string) => {
    setOpen((prev) => {
      const next = new Set(prev);
      if (next.has(key)) next.delete(key);
      else next.add(key);
      return next;
    });
  };

  const proGroups = useMemo(
    () =>
      PRO_GROUPS.map((group) => ({
        group,
        label: PRO_GROUP_LABELS[group],
        items: PRO_COMPONENTS.filter(
          (item) => item.group === group && (!filtering || proName(item).toLowerCase().includes(q) || item.name.toLowerCase().includes(q)),
        ),
      })).filter((group) => group.items.length > 0),
    [filtering, q],
  );

  const agentGroups = useMemo(
    () =>
      AGENT_CATEGORIES.map((category) => ({
        ...category,
        stories: category.stories.filter(
          (story) => !filtering || story.name.toLowerCase().includes(q) || category.name.includes(q),
        ),
      })).filter((category) => category.stories.length > 0),
    [filtering, q],
  );

  const baseGroups = useMemo(
    () =>
      BASE_GROUPED.map((group) => ({
        ...group,
        items: group.items.filter((item) => !filtering || item.name.toLowerCase().includes(q) || item.description.includes(q)),
      })).filter((group) => group.items.length > 0),
    [filtering, q],
  );

  const totalShown = proGroups.reduce((n, g) => n + g.items.length, 0)
    + agentGroups.reduce((n, g) => n + g.stories.length, 0)
    + baseGroups.reduce((n, g) => n + g.items.length, 0);

  return (
    <div className="pro-tree">
      <Link
        to="/pro"
        onClick={onNavigate}
        className={`pro-tree-home${path === "/pro" ? " is-active" : ""}`}
      >
        实验室概览
      </Link>

      <div className="pro-tree-search-wrap">
        <input
          className="pro-tree-search"
          value={query}
          onChange={(e) => setQuery(e.currentTarget.value)}
          placeholder="搜索组件…"
          aria-label="搜索组件"
        />
        {filtering && <span className="pro-tree-search-count">{totalShown}</span>}
      </div>

      {/* Pro Components */}
      {(!filtering || proGroups.length > 0) && <div className="pro-tree-root">
        <button
          type="button"
          className="pro-tree-rootrow"
          onClick={() => toggle("pro")}
          aria-expanded={filtering || open.has("pro")}
        >
          <TreeChevron open={filtering || open.has("pro")} />
          {filtering || open.has("pro") ? <FolderOpen size={13} /> : <Folder size={13} />}
          <span>Pro 组件</span>
          <span className="pro-tree-count">{filtering ? proGroups.reduce((n, g) => n + g.items.length, 0) : PRO_TOTAL}</span>
        </button>
        {(filtering || open.has("pro")) && (
          <div className="pro-tree-children">
            {proGroups.map((group) => {
              const key = `pro:${group.group}`;
              const expanded = filtering || open.has(key);
              return (
                <div key={group.group}>
                  <button
                    type="button"
                    className="pro-tree-grouprow"
                    onClick={() => toggle(key)}
                    aria-expanded={expanded}
                  >
                    <TreeChevron open={expanded} />
                    <span>{group.label}</span>
                    <span className="pro-tree-count">{group.items.length}</span>
                  </button>
                  {expanded && (
                    <div className="pro-tree-leaves">
                      {group.items.map((item) => (
                        <Link
                          key={item.slug}
                          to={`/pro/${item.slug}`}
                          onClick={onNavigate}
                          className={`pro-tree-leaf${proSlug === item.slug ? " is-active" : ""}${item.status === "planned" ? " is-planned" : ""}`}
                        >
                          <FileText size={11} aria-hidden="true" />
                          <span>{proName(item)}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>}

      {/* Agent UI */}
      {(!filtering || agentGroups.length > 0) && <div className="pro-tree-root">
        <button
          type="button"
          className="pro-tree-rootrow"
          onClick={() => toggle("agent")}
          aria-expanded={filtering || open.has("agent")}
        >
          <TreeChevron open={filtering || open.has("agent")} />
          {filtering || open.has("agent") ? <FolderOpen size={13} /> : <Folder size={13} />}
          <span>Agent UI</span>
          <span className="pro-tree-count">{filtering ? agentGroups.reduce((n, g) => n + g.stories.length, 0) : AGENT_TOTAL}</span>
        </button>
        {(filtering || open.has("agent")) && (
          <div className="pro-tree-children">
            {agentGroups.map((category) => {
              const key = `agent:${category.slug}`;
              const expanded = filtering || open.has(key);
              return (
                <div key={category.slug}>
                  <button
                    type="button"
                    className="pro-tree-grouprow"
                    onClick={() => toggle(key)}
                    aria-expanded={expanded}
                  >
                    <TreeChevron open={expanded} />
                    <span>{category.name}</span>
                    <span className="pro-tree-count">{category.stories.length}</span>
                  </button>
                  {expanded && (
                    <div className="pro-tree-leaves">
                      {category.stories.map((story) => (
                        <Link
                          key={story.slug}
                          to={`/pro/agent/${category.slug}/${story.slug}`}
                          onClick={onNavigate}
                          className={`pro-tree-leaf${agentCategorySlug === category.slug && agentStorySlug === story.slug ? " is-active" : ""}`}
                        >
                          <FileText size={11} aria-hidden="true" />
                          <span>{story.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>}

      {/* HeroUI Base */}
      {(!filtering || baseGroups.length > 0) && <div className="pro-tree-root">
        <button
          type="button"
          className="pro-tree-rootrow"
          onClick={() => toggle("base")}
          aria-expanded={filtering || open.has("base")}
        >
          <TreeChevron open={filtering || open.has("base")} />
          {filtering || open.has("base") ? <FolderOpen size={13} /> : <Folder size={13} />}
          <span>HeroUI Base</span>
          <span className="pro-tree-count">{filtering ? baseGroups.reduce((n, g) => n + g.items.length, 0) : BASE_TOTAL}</span>
        </button>
        {(filtering || open.has("base")) && (
          <div className="pro-tree-children">
            {baseGroups.map((group) => {
              const key = `base:${group.group}`;
              const expanded = filtering || open.has(key);
              return (
                <div key={group.group}>
                  <button
                    type="button"
                    className="pro-tree-grouprow"
                    onClick={() => toggle(key)}
                    aria-expanded={expanded}
                  >
                    <TreeChevron open={expanded} />
                    <span>{group.group}</span>
                    <span className="pro-tree-count">{group.items.length}</span>
                  </button>
                  {expanded && (
                    <div className="pro-tree-leaves">
                      {group.items.map((item) => (
                        <Link
                          key={item.slug}
                          to={`/pro/base/${item.slug}`}
                          onClick={onNavigate}
                          className={`pro-tree-leaf${baseSlug === item.slug ? " is-active" : ""}`}
                        >
                          <FileText size={11} aria-hidden="true" />
                          <span>{item.name}</span>
                        </Link>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </div>}

      {filtering && totalShown === 0 && <p className="pro-tree-empty">没有匹配的组件</p>}
      <div className="pro-tree-progress">
        {READY_COUNT} / {PRO_TOTAL} Pro · {AGENT_TOTAL} Agent · {BASE_TOTAL} Base
      </div>
    </div>
  );
}