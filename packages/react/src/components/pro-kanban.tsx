// HeroUI Pro 复刻 · Kanban（2026-12-05；2026-12-12 升级为可承载真实数据）
// 官方实测（Storybook）：根横向滚动、列间 gap 16；列宽 405、表头 44 高 / 内距 6·4 / gap 8（状态图标 16、标题 14·20·600、计数 12·16·500、两个操作钮）；
// 列体圆角 20、底色 soft 40%，内含最高 600 的纵向滚动区 + 内距 8 的「Add a task」（389×36 / 圆角 24 / 14·20·500）；
// 卡片 389 宽圆角 12，内容白底、内距 12、gap 8；封面 h-32 圆角 8；标题 14·600；描述 14·20 muted 两行截断；
// 标签胶囊 20 高 / 内距 0·4 / 圆角 16 / 12·20·500，底色为色值 15%；进度条 8 高 + 12·16 百分比；页脚重叠头像 + 评论 / 附件计数（12·16，gap 10）。
// 拖拽用原生 HTML5 拖放实现（跨列移动 + 同列排序，落点有插入线），封面默认用渐变色块代替外链图片。
// 2026-12-12 升级（全部向后兼容，默认值不变，实验室示例不受影响）：
//   onCardClick / 对象形态的 assignees（真实头像）/ coverUrl（图片封面）/ meta（标题右侧小字）/
//   onAddColumn / onColumnMenu / fill（铺满父容器高度）/ labels（文案）。
import { Fragment, useRef, useState, type DragEvent, type KeyboardEvent, type ReactNode } from "react";
import { MessageCircle, MoreHorizontal, Paperclip, Plus } from "lucide-react";
import { AppTooltip } from "./AppTooltip";
import "../styles/pro.css";
import HatOverlay from "./HatOverlay";
import "./pro-kanban.css";

export type ProKanbanTone = "success" | "warning" | "danger" | "accent" | "neutral";

export interface ProKanbanTag {
  label: string;
  tone: ProKanbanTone;
}

/** 负责人：字符串 = 首字母色块（实验室示例）；对象 = 带真实头像的成员。 */
export type ProKanbanAssignee = string | { id: string; name: string; avatarUrl?: string; login?: string };

export interface ProKanbanCard {
  id: string;
  title: string;
  description?: string;
  /** 封面渐变（CSS background 值） */
  cover?: string;
  /** 封面图片地址；给了就渲染图片（优先于 cover） */
  coverUrl?: string;
  tags?: ProKanbanTag[];
  /** 0–100，不传则不显示进度条 */
  progress?: number;
  assignees?: ProKanbanAssignee[];
  comments?: number;
  attachments?: number;
  /** 标题右侧的小字（如截止时间） */
  meta?: string;
  /** 小字的语义色，默认 neutral */
  metaTone?: "neutral" | "warning" | "danger";
}

export interface ProKanbanColumn {
  id: string;
  title: string;
  tone: ProKanbanTone;
  cards: ProKanbanCard[];
}

export interface ProKanbanLabels {
  /** 列底部的添加按钮，默认 "Add a task" */
  addCard?: string;
  /** 列头「+」的无障碍文案，参数是列名 */
  addCardAria?: (columnTitle: string) => string;
  /** 列头「···」的无障碍文案，参数是列名 */
  columnMenuAria?: (columnTitle: string) => string;
  /** 末尾「添加列」按钮的文案 */
  addColumn?: string;
  /** 空列的占位文案；不传就不显示占位 */
  emptyColumn?: string;
}

export interface ProKanbanProps {
  columns: ProKanbanColumn[];
  size?: "sm" | "md" | "lg";
  /** 拖拽落下后触发，参数是移动后的完整列（含新的列内顺序） */
  onChange?: (columns: ProKanbanColumn[]) => void;
  /** 谁被拖到了哪（父级据此落库；不要再从 onChange 里猜，列里其它卡片的位置也会变） */
  onCardMove?: (cardId: string, from: string, to: string, index: number) => void;
  onAddCard?: (columnId: string) => void;
  /** 列宽，默认 405 */
  columnWidth?: number;
  /** 点卡片；给了之后卡片可聚焦，回车 / 空格也能打开 */
  onCardClick?: (cardId: string) => void;
  onAddColumn?: () => void;
  /** 列头「···」；第二个参数是按钮本身，用来给浮层定位 */
  onColumnMenu?: (columnId: string, anchor: HTMLElement) => void;
  /** 铺满父容器高度：列内滚动区随父容器伸缩（页面里用）；默认按官方的 600 上限 */
  fill?: boolean;
  labels?: ProKanbanLabels;
  /** 只读（没有编辑权的成员）：不拖拽，也不出「添加任务」「添加列」与列菜单 */
  readOnly?: boolean;
  /** 只关拖拽（页面里有筛选、隐藏了一部分卡片时落点算不准）；默认可拖 */
  dragEnabled?: boolean;
  /** 末尾「添加列」收成 44px 的图标钮（页面里列多、横向空间紧时用） */
  addColumnCompact?: boolean;
  /** 自己渲染列头的「···」（页面里直接放 Popover 的触发器，菜单锚点就落在按钮上） */
  columnMenuTrigger?: (columnId: string, column: ProKanbanColumn) => ReactNode;
}

const DEFAULT_LABELS: Required<ProKanbanLabels> = {
  addCard: "Add a task",
  addCardAria: (title) => `在「${title}」新建卡片`,
  columnMenuAria: (title) => `「${title}」更多操作`,
  addColumn: "Add a column",
  emptyColumn: "",
};

const AVATAR_TONES = ["oklch(0.72 0.15 300)", "oklch(0.75 0.16 80)", "oklch(0.7 0.15 160)", "oklch(0.68 0.17 30)"];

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
  const cover = card.coverUrl ? (
    <img className="pro-kanban__cover-img" src={card.coverUrl} alt="" loading="lazy" draggable={false} />
  ) : card.cover ? (
    <div className="pro-kanban__cover" style={{ background: card.cover }} aria-hidden="true" />
  ) : null;
  const title = <h4 className="pro-kanban__card-title">{card.title}</h4>;
  return (
    <article className={`pro-kanban__card pro-kanban__card--${size}`} data-slot="kanban-card" data-snow-surface="">
      <div className="pro-kanban__card-content" data-slot="kanban-card-content">
        {cover}
        <div className="pro-kanban__text">
          {card.meta !== undefined ? (
            <div className="pro-kanban__title-row">
              {title}
              <span className="pro-kanban__card-meta" data-tone={card.metaTone ?? "neutral"}>
                {card.meta}
              </span>
            </div>
          ) : (
            title
          )}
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
                {card.assignees?.map((who, index) =>
                  typeof who === "string" ? (
                    <span key={`${who}-${index}`} className="pro-kanban__avatar" style={{ background: AVATAR_TONES[index % 4] }} role="img" aria-label={who}>
                      {who.slice(0, 1)}
                    </span>
                  ) : (
                    <span key={who.id} className="pro-kanban__avatar pro-kanban__avatar--img" role="img" aria-label={who.name}>
                      <span className="pro-kanban__avatar-face">
                        {who.name.slice(0, 1)}
                        {who.avatarUrl ? (
                          <img
                            src={who.avatarUrl}
                            alt=""
                            loading="lazy"
                            draggable={false}
                            onError={(event) => {
                              // 头像取不到（没绑 GitHub / 离线）：露出下面的首字母
                              event.currentTarget.dataset.failed = "true";
                            }}
                          />
                        ) : null}
                      </span>
                      <HatOverlay login={who.login} />
                    </span>
                  ),
                )}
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

export function ProKanban({
  columns,
  size = "md",
  onChange,
  onCardMove,
  onAddCard,
  columnWidth = 405,
  onCardClick,
  onAddColumn,
  onColumnMenu,
  fill = false,
  labels: labelOverrides,
  readOnly = false,
  dragEnabled = true,
  addColumnCompact = false,
  columnMenuTrigger,
}: ProKanbanProps) {
  const canDrag = !readOnly && dragEnabled;
  const scroller = useRef<HTMLDivElement>(null);
  /** 拖拽刚结束的一小段时间里不响应点击（部分浏览器拖完还会补一次 click） */
  const justDragged = useRef(0);
  const [edge, setEdge] = useState({ left: false, right: false });
  const [drag, setDrag] = useState<{ cardId: string; from: string } | null>(null);
  const [over, setOver] = useState<string | null>(null);
  /** 落点：目标列 + 「去掉被拖卡片后」的插入序号 */
  const [dropAt, setDropAt] = useState<{ columnId: string; index: number } | null>(null);
  const labels: Required<ProKanbanLabels> = { ...DEFAULT_LABELS, ...labelOverrides };

  const onScroll = () => {
    const el = scroller.current;
    if (!el) return;
    setEdge({ left: el.scrollLeft > 4, right: el.scrollLeft + el.clientWidth < el.scrollWidth - 4 });
  };

  const move = (cardId: string, from: string, to: string, index: number) => {
    const next = columns.map((column) => ({ ...column, cards: [...column.cards] }));
    const source = next.find((column) => column.id === from);
    const target = next.find((column) => column.id === to);
    const fromIndex = source?.cards.findIndex((card) => card.id === cardId) ?? -1;
    if (!source || !target || fromIndex < 0) return;
    const [card] = source.cards.splice(fromIndex, 1);
    if (!card) return;
    const rest = target.cards.filter((item) => item.id !== cardId);
    const at = Math.max(0, Math.min(index, rest.length));
    rest.splice(at, 0, card);
    target.cards = rest;
    if (from === to && at === fromIndex) return;
    onChange?.(next);
    onCardMove?.(cardId, from, to, at);
  };

  /** 按指针位置算插入序号：落在每张卡片中线之前就插在它前面，否则排到末尾。 */
  const onColumnDragOver = (event: DragEvent<HTMLElement>, column: ProKanbanColumn) => {
    if (!canDrag) return;
    event.preventDefault();
    setOver(column.id);
    const list = event.currentTarget.querySelector<HTMLElement>(".pro-kanban__cards");
    if (!list) return;
    const wraps = Array.from(list.children).filter((el) => el.classList.contains("pro-kanban__card-wrap")) as HTMLElement[];
    let index = wraps.length;
    for (let i = 0; i < wraps.length; i += 1) {
      const rect = wraps[i].getBoundingClientRect();
      if (event.clientY < rect.top + rect.height / 2) {
        index = i;
        break;
      }
    }
    const dragIndex = drag ? wraps.findIndex((wrap) => wrap.dataset.cardId === drag.cardId) : -1;
    const insertAt = dragIndex >= 0 && index > dragIndex ? index - 1 : index;
    setDropAt((current) =>
      current && current.columnId === column.id && current.index === insertAt ? current : { columnId: column.id, index: insertAt },
    );
  };

  /** 列还在拖拽目标里（只是从子元素移到另一个子元素）时不取消高亮。 */
  const onColumnDragLeave = (event: DragEvent<HTMLElement>, column: ProKanbanColumn) => {
    const next = event.relatedTarget;
    if (next instanceof Node && event.currentTarget.contains(next)) return;
    setOver((current) => (current === column.id ? null : current));
    setDropAt((current) => (current?.columnId === column.id ? null : current));
  };

  const onDrop = (event: DragEvent<HTMLElement>, columnId: string) => {
    event.preventDefault();
    const index = dropAt?.columnId === columnId ? dropAt.index : Number.MAX_SAFE_INTEGER;
    setOver(null);
    setDropAt(null);
    if (drag) move(drag.cardId, drag.from, columnId, index);
    setDrag(null);
  };

  /** 插入线画在当前渲染列表的哪个位置（insertAt 要把被拖卡片占的位置换算回来）。 */
  const lineAt = (column: ProKanbanColumn): number | null => {
    if (!dropAt || !drag || dropAt.columnId !== column.id) return null;
    const dragIndex = column.cards.findIndex((card) => card.id === drag.cardId);
    return dragIndex >= 0 && dropAt.index >= dragIndex ? dropAt.index + 1 : dropAt.index;
  };

  return (
    <div className={`pro-kanban pro-kanban--${size}${fill ? " pro-kanban--fill" : ""}${canDrag ? "" : " pro-kanban--static"}`} data-slot="kanban" data-left-scroll={edge.left ? "true" : "false"} data-right-scroll={edge.right ? "true" : "false"}>
      <div className="pro-kanban__columns" ref={scroller} onScroll={onScroll}>
        {columns.map((column) => {
          const at = lineAt(column);
          return (
            <section key={column.id} className="pro-kanban__column" data-slot="kanban-column" data-over={over === column.id ? "true" : undefined} style={{ width: columnWidth }} onDragOver={(event) => onColumnDragOver(event, column)} onDragLeave={(event) => onColumnDragLeave(event, column)} onDrop={(event) => onDrop(event, column.id)}>
              <header className="pro-kanban__column-header" data-slot="kanban-column-header">
                <span className="pro-kanban__indicator" data-tone={column.tone} data-slot="kanban-column-indicator">
                  <Indicator tone={column.tone} />
                </span>
                <h3 className="pro-kanban__column-title">{column.title}</h3>
                <span className="pro-kanban__column-count">{column.cards.length}</span>
                {!readOnly && (
                  <div className="pro-kanban__column-actions">
                    <AppTooltip content={labels.addCardAria(column.title)}>
                      <button type="button" className="pro-kanban__action" aria-label={labels.addCardAria(column.title)} onClick={() => onAddCard?.(column.id)}>
                        <Plus size={14} />
                      </button>
                    </AppTooltip>
                    {columnMenuTrigger !== undefined ? (
                      columnMenuTrigger(column.id, column)
                    ) : (
                      <AppTooltip content={labels.columnMenuAria(column.title)}>
                        <button type="button" className="pro-kanban__action" aria-label={labels.columnMenuAria(column.title)} onClick={(event) => onColumnMenu?.(column.id, event.currentTarget)}>
                          <MoreHorizontal size={14} />
                        </button>
                      </AppTooltip>
                    )}
                  </div>
                )}
              </header>
              <div className="pro-kanban__body" data-slot="kanban-column-body">
                <div className="pro-kanban__scroll" data-slot="kanban-scroll-shadow">
                  <div className="pro-kanban__cards">
                    {at === 0 ? <div className="pro-kanban__drop-line" aria-hidden="true" /> : null}
                    {column.cards.map((card, index) => (
                      <Fragment key={card.id}>
                        {at !== null && at === index && index > 0 ? <div className="pro-kanban__drop-line" aria-hidden="true" /> : null}
                        <div
                          className="pro-kanban__card-wrap"
                          data-card-id={card.id}
                          data-dragging={drag?.cardId === card.id ? "true" : undefined}
                          draggable={canDrag}
                          role={onCardClick ? "button" : undefined}
                          tabIndex={onCardClick ? 0 : undefined}
                          onDragStart={() => setDrag({ cardId: card.id, from: column.id })}
                          onDragEnd={() => {
                            setDrag(null);
                            setOver(null);
                            setDropAt(null);
                            justDragged.current = Date.now();
                          }}
                          onClick={() => {
                            if (!onCardClick || Date.now() - justDragged.current < 200) return;
                            onCardClick(card.id);
                          }}
                          onKeyDown={
                            onCardClick
                              ? (event: KeyboardEvent<HTMLElement>) => {
                                  if (event.key !== "Enter" && event.key !== " ") return;
                                  event.preventDefault();
                                  onCardClick(card.id);
                                }
                              : undefined
                          }
                        >
                          <Card card={card} size={size} />
                        </div>
                      </Fragment>
                    ))}
                    {at !== null && at > 0 && at === column.cards.length ? <div className="pro-kanban__drop-line" aria-hidden="true" /> : null}
                    {column.cards.length === 0 && at === null && labels.emptyColumn !== "" ? (
                      <div className="pro-kanban__empty">{labels.emptyColumn}</div>
                    ) : null}
                  </div>
                </div>
                {!readOnly && (
                  <div className="pro-kanban__add">
                    <button type="button" className="pro-kanban__add-button" onClick={() => onAddCard?.(column.id)}>
                      <Plus size={14} />
                      {labels.addCard}
                    </button>
                  </div>
                )}
              </div>
            </section>
          );
        })}
        {onAddColumn && !readOnly ? (
          <AppTooltip content={labels.addColumn} disabled={!addColumnCompact} triggerStyle={{ flex: "none" }}>
            <button
              type="button"
              className={`pro-kanban__add-column${addColumnCompact ? " pro-kanban__add-column--compact" : ""}`}
              aria-label={addColumnCompact ? labels.addColumn : undefined}
              onClick={onAddColumn}
            >
              <Plus size={16} />
              {addColumnCompact ? null : labels.addColumn}
            </button>
          </AppTooltip>
        ) : null}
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
