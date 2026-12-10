// HeroUI Pro 复刻 · Kanban（2026-12-05）
// 官方实测（Storybook）：根横向滚动、列间 gap 16；列宽 405、表头 44 高 / 内距 6·4 / gap 8（状态图标 16、标题 14·20·600、计数 12·16·500、两个操作钮）；
// 列体圆角 20、底色 soft 40%，内含最高 600 的纵向滚动区 + 内距 8 的「Add a task」（389×36 / 圆角 24 / 14·20·500）；
// 卡片 389 宽圆角 12，内容白底、内距 12、gap 8；封面 h-32 圆角 8；标题 14·600；描述 14·20 muted 两行截断；
// 标签胶囊 20 高 / 内距 0·4 / 圆角 16 / 12·20·500，底色为色值 15%；进度条 8 高 + 12·16 百分比；页脚重叠头像 + 评论 / 附件计数（12·16，gap 10）。
// 拖拽用原生 HTML5 拖放实现（跨列移动），封面用渐变色块代替外链图片。
import { useRef, useState, type DragEvent, type ReactNode } from "react";
import { MessageCircle, MoreHorizontal, Paperclip, Plus } from "lucide-react";
import "../styles/pro.css";
import "./pro-kanban.css";

export type ProKanbanTone = "success" | "warning" | "danger" | "accent" | "neutral";

export interface ProKanbanTag {
  label: string;
  tone: ProKanbanTone;
}

export interface ProKanbanCard {
  id: string;
  title: string;
  description?: string;
  /** 封面渐变（CSS background 值） */
  cover?: string;
  tags?: ProKanbanTag[];
  /** 0–100，不传则不显示进度条 */
  progress?: number;
  assignees?: string[];
  comments?: number;
  attachments?: number;
}

export interface ProKanbanColumn {
  id: string;
  title: string;
  tone: ProKanbanTone;
  cards: ProKanbanCard[];
}

export interface ProKanbanProps {
  columns: ProKanbanColumn[];
  size?: "sm" | "md" | "lg";
  onChange?: (columns: ProKanbanColumn[]) => void;
  onAddCard?: (columnId: string) => void;
  /** 列宽，默认 405 */
  columnWidth?: number;
}

function Indicator({ tone }: { tone: ProKanbanTone }) {
  if (tone === "warning") {
    return (
      <svg viewBox="0 0 16 16" width={16} height={16} fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth={1.5} />
        <path d="M6.6 5.6v4.8L10.6 8z" fill="currentColor" />
      </svg>
    );
  }
  if (tone === "danger") {
    return (
      <svg viewBox="0 0 16 16" width={16} height={16} fill="none" aria-hidden="true">
        <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth={1.5} />
        <path d="M5.4 8.2 7.2 10l3.4-3.8" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} fill="none" aria-hidden="true">
      <circle cx="8" cy="8" r="6.25" stroke="currentColor" strokeWidth={1.5} strokeDasharray="2.2 2.2" />
    </svg>
  );
}

function Card({ card, size }: { card: ProKanbanCard; size: "sm" | "md" | "lg" }) {
  return (
    <article className={`pro-kanban__card pro-kanban__card--${size}`} data-slot="kanban-card">
      <div className="pro-kanban__card-content" data-slot="kanban-card-content">
        {card.cover ? <div className="pro-kanban__cover" style={{ background: card.cover }} aria-hidden="true" /> : null}
        <div className="pro-kanban__text">
          <h4 className="pro-kanban__card-title">{card.title}</h4>
          {card.description ? <p className="pro-kanban__card-desc">{card.description}</p> : null}
          {card.tags && card.tags.length > 0 ? (
            <div className="pro-kanban__tags">
              {card.tags.map((tag) => (
                <span key={tag.label} className="pro-kanban__tag" data-tone={tag.tone}>
                  {tag.label}
                </span>
              ))}
            </div>
          ) : null}
          {card.progress !== undefined ? (
            <div className="pro-kanban__progress-row">
              <span className="pro-kanban__progress" role="progressbar" aria-valuenow={card.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${card.title} 进度`}>
                <span className="pro-kanban__progress-fill" style={{ width: `${card.progress}%` }} />
              </span>
              <span className="pro-kanban__percent">{card.progress}%</span>
            </div>
          ) : null}
          {card.assignees?.length || card.comments !== undefined || card.attachments !== undefined ? (
            <div className="pro-kanban__footer">
              <span className="pro-kanban__avatars">
                {card.assignees?.map((name, index) => (
                  <span key={`${name}-${index}`} className="pro-kanban__avatar" style={{ background: ["oklch(0.72 0.15 300)", "oklch(0.75 0.16 80)", "oklch(0.7 0.15 160)", "oklch(0.68 0.17 30)"][index % 4] }} role="img" aria-label={name}>
                    {name.slice(0, 1)}
                  </span>
                ))}
              </span>
              <span className="pro-kanban__stats">
                {card.comments !== undefined ? (
                  <span className="pro-kanban__stat">
                    <MessageCircle size={12} />
                    {card.comments}
                  </span>
                ) : null}
                {card.attachments !== undefined ? (
                  <span className="pro-kanban__stat">
                    <Paperclip size={12} />
                    {card.attachments}
                  </span>
                ) : null}
              </span>
            </div>
          ) : null}
        </div>
      </div>
    </article>
  );
}

export function ProKanban({ columns, size = "md", onChange, onAddCard, columnWidth = 405 }: ProKanbanProps) {
  const scroller = useRef<HTMLDivElement>(null);
  const [edge, setEdge] = useState({ left: false, right: false });
  const [drag, setDrag] = useState<{ cardId: string; from: string } | null>(null);
  const [over, setOver] = useState<string | null>(null);

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };

  const move = (cardId: string, from: string, to: string) => {
    if (from === to) return;
    const next = columns.map((column) => ({ ...column, cards: [...column.cards] }));
    const source = next.find((column) => column.id === from);
    const target = next.find((column) => column.id === to);
    const index = source?.cards.findIndex((card) => card.id === cardId) ?? -1;
    if (!source || !target || index < 0) return;
    const [card] = source.cards.splice(index, 1);
    if (!card) return;
    target.cards.push(card);
    onChange?.(next);
  };

  const onDrop = (event: DragEvent<HTMLElement>, columnId: string) => {
    event.preventDefault();
    setOver(null);
    if (drag) move(drag.cardId, drag.from, columnId);
    setDrag(null);
  };

  return (
    <div className={`pro-kanban pro-kanban--${size}`} data-slot="kanban" data-left-scroll={edge.left ? "true" : "false"} data-right-scroll={edge.right ? "true" : "false"}>
      <div className="pro-kanban__columns" ref={scroller} onScroll={onScroll}>
        {columns.map((column) => (
          <section key={column.id} className="pro-kanban__column" data-slot="kanban-column" data-over={over === column.id ? "true" : undefined} style={{ width: columnWidth }} onDragOver={(event) => { event.preventDefault(); setOver(column.id); }} onDragLeave={() => setOver((current) => (current === column.id ? null : current))} onDrop={(event) => onDrop(event, column.id)}>
            <header className="pro-kanban__column-header" data-slot="kanban-column-header">
              <span className="pro-kanban__indicator" data-tone={column.tone} data-slot="kanban-column-indicator">
                <Indicator tone={column.tone} />
              </span>
              <h3 className="pro-kanban__column-title">{column.title}</h3>
              <span className="pro-kanban__column-count">{column.cards.length}</span>
              <div className="pro-kanban__column-actions">
                <button type="button" className="pro-kanban__action" aria-label={`在「${column.title}」新建卡片`} onClick={() => onAddCard?.(column.id)}>
                  <Plus size={14} />
                </button>
                <button type="button" className="pro-kanban__action" aria-label={`「${column.title}」更多操作`}>
                  <MoreHorizontal size={14} />
                </button>
              </div>
            </header>
            <div className="pro-kanban__body" data-slot="kanban-column-body">
              <div className="pro-kanban__scroll" data-slot="kanban-scroll-shadow">
                <div className="pro-kanban__cards">
                  {column.cards.map((card) => (
                    <div key={card.id} className="pro-kanban__card-wrap" draggable onDragStart={() => setDrag({ cardId: card.id, from: column.id })} onDragEnd={() => { setDrag(null); setOver(null); }}>
                      <Card card={card} size={size} />
                    </div>
                  ))}
                </div>
              </div>
              <div className="pro-kanban__add">
                <button type="button" className="pro-kanban__add-button" onClick={() => onAddCard?.(column.id)}>
                  <Plus size={14} />
                  Add a task
                </button>
              </div>
            </div>
          </section>
        ))}
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 示例数据
const COVER_A = "linear-gradient(135deg, oklch(0.86 0.06 170), oklch(0.78 0.1 20))";
const COVER_B = "linear-gradient(135deg, oklch(0.75 0.12 230), oklch(0.8 0.14 70))";
const COVER_C = "linear-gradient(135deg, oklch(0.8 0.1 300), oklch(0.74 0.14 20))";

const DEFAULT_COLUMNS: ProKanbanColumn[] = [
  {
    id: "open",
    title: "Open",
    tone: "success",
    cards: [
      { id: "c1", title: "Develop API for User Profiles", description: "Integrate Third-Party API Services", cover: COVER_A, tags: [{ label: "Low Priority", tone: "success" }, { label: "In Progress", tone: "warning" }], progress: 0, assignees: ["Mia"], comments: 8, attachments: 3 },
      { id: "c2", title: "Login Page Redesign", description: "Redesign the login flow for better conversion", tags: [{ label: "High Priority", tone: "danger" }], assignees: ["Leo"], comments: 3 },
      { id: "c3", title: "Feature: Dark Mode", description: "Implement dark mode with system preference detection", tags: [{ label: "Feature", tone: "accent" }], progress: 20, assignees: ["O"], comments: 5 },
      { id: "c4", title: "Accessibility Audit", description: "Check keyboard navigation and contrast ratios", tags: [{ label: "Low Priority", tone: "success" }], comments: 2 },
    ],
  },
  {
    id: "progress",
    title: "In Progress",
    tone: "warning",
    cards: [
      { id: "c5", title: "Component Library Setup", description: "Create reusable component library for the design system", cover: COVER_B, tags: [{ label: "Design", tone: "accent" }, { label: "In Progress", tone: "warning" }], progress: 45, assignees: ["N", "Mia"], comments: 12, attachments: 2 },
      { id: "c6", title: "Database Connection Error", description: "Fix intermittent connection errors on the staging database", tags: [{ label: "Bug", tone: "danger" }, { label: "High Priority", tone: "danger" }], progress: 70, assignees: ["N", "Leo"], comments: 15, attachments: 4 },
    ],
  },
  {
    id: "closed",
    title: "Closed",
    tone: "danger",
    cards: [
      { id: "c7", title: "Performance Optimization", description: "Optimize lazy loading and reduce initial bundle size", tags: [{ label: "Done", tone: "success" }], progress: 100, assignees: ["N"], comments: 2 },
      { id: "c8", title: "Feature: Export to PDF", description: "Allow users to export reports and data as PDF files", tags: [{ label: "Feature", tone: "accent" }, { label: "Done", tone: "success" }], progress: 100, assignees: ["C", "A"], comments: 7, attachments: 1 },
    ],
  },
];
const NOTION_COLUMNS: ProKanbanColumn[] = [
  { id: "backlog", title: "Backlog", tone: "neutral", cards: [{ id: "n1", title: "Write launch post", tags: [{ label: "Docs", tone: "neutral" }] }, { id: "n2", title: "Collect beta feedback", tags: [{ label: "Research", tone: "accent" }] }] },
  { id: "doing", title: "In Progress", tone: "warning", cards: [{ id: "n3", title: "Pricing page copy", tags: [{ label: "Marketing", tone: "warning" }], comments: 4 }] },
  { id: "done", title: "Done", tone: "success", cards: [{ id: "n4", title: "Set up analytics", tags: [{ label: "Done", tone: "success" }] }, { id: "n5", title: "Domain + SSL", tags: [{ label: "Done", tone: "success" }] }] },
];
const PROJECT_COLUMNS: ProKanbanColumn[] = [
  { id: "p1", title: "Design", tone: "accent", cards: [{ id: "p1a", title: "Icon set", description: "24px outline icons for navigation", cover: COVER_C, progress: 30, assignees: ["A", "B"], comments: 6 }] },
  { id: "p2", title: "Frontend", tone: "warning", cards: [{ id: "p2a", title: "Dashboard layout", description: "Sidebar + navbar + cards", cover: COVER_A, progress: 80, assignees: ["C"], comments: 9, attachments: 2 }, { id: "p2b", title: "Settings page", description: "Forms and validation", progress: 15, comments: 1 }] },
  { id: "p3", title: "Backend", tone: "danger", cards: [{ id: "p3a", title: "Auth endpoints", description: "Session cookies and passkeys", progress: 100, assignees: ["D"], comments: 3 }] },
  { id: "p4", title: "QA", tone: "success", cards: [{ id: "p4a", title: "Smoke tests", description: "Playwright suite for critical flows", progress: 55, assignees: ["E"], comments: 2 }] },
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

function BoardDemo({ initial, size = "md", columnWidth }: { initial: ProKanbanColumn[]; size?: "sm" | "md" | "lg"; columnWidth?: number }) {
  const [columns, setColumns] = useState<ProKanbanColumn[]>(initial);
  const seq = useRef(0);
  return (
    <ProKanban
      columns={columns}
      size={size}
      columnWidth={columnWidth}
      onChange={setColumns}
      onAddCard={(columnId) => {
        seq.current += 1;
        setColumns((prev) => prev.map((column) => (column.id === columnId ? { ...column, cards: [...column.cards, { id: `new-${seq.current}`, title: `New task ${seq.current}`, description: "Added from the column footer", tags: [{ label: "New", tone: "accent" }], progress: 0 }] } : column)));
      }}
    />
  );
}

/** /pro/kanban 页面。 */
export function ProKanbanPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">数据展示</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Kanban</h1>
        <p>横向滚动的看板：每列有状态图标、标题、计数与操作；卡片可跨列拖拽，带封面、标签、进度与协作信息。</p>
      </header>

      <Section title="默认" note="官方 Default · 3 列 / 卡片可跨列拖拽">
        <BoardDemo initial={DEFAULT_COLUMNS} />
      </Section>
      <Section title="Notion 风格" note="官方 Notion Board · 轻量卡片">
        <BoardDemo initial={NOTION_COLUMNS} columnWidth={320} />
      </Section>
      <Section title="项目看板" note="官方 Project Board · 4 列">
        <BoardDemo initial={PROJECT_COLUMNS} columnWidth={300} />
      </Section>
      <Section title="尺寸" note="官方 Sizes · sm / md / lg">
        <div className="pro-kanban-demo__sizes">
          {(["sm", "md", "lg"] as const).map((size) => (
            <BoardDemo key={size} initial={NOTION_COLUMNS} size={size} columnWidth={280} />
          ))}
        </div>
      </Section>
    </div>
  );
}
