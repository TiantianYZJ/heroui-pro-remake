// HeroUI Pro 复刻 · Agenda（2026-12-05）
// 依据公开 Storybook（pro-components-agenda--default）的真实 DOM、计算样式与逐帧测量独立重写：
// - 头部：20px/28px·500 标题 + segment--sm（Day / Week / Month）+ ghost 导航按钮 + outline「Today」
// - 周表头：40px 高、7 列等分、今天日期为红色药丸
// - 全天区：58px 槽位 + 可折叠（折叠后每列显示「N events」）
// - 时间网格：58px sticky 时间列、60px/小时、事件按重叠泳道布局、当前时间红线
// 官方 story 的 segment 与导航是受控无回调的（实测点击后视图不变），这里做成可用的真实交互：
// 默认状态与官方逐像素一致，点击后才切换日/周/月与前后翻页。
// 2026-12-12 升级（全部向后兼容，默认值不变，实验室示例不受影响）：
//   受控的 view / anchor、onVisibleRangeChange（页面按可见范围取数）、
//   onEventClick / onAllDayEventClick / onSlotClick / onDayClick、labels（文案）。
import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState, type CSSProperties, type KeyboardEvent, type MouseEvent } from "react";
import { Button } from "@heroui/react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { AppTooltip } from "./AppTooltip";
import "../styles/pro.css";
import "./pro-agenda.css";

export type ProAgendaView = "day" | "week" | "month";
export type ProAgendaEventStatus = "confirmed" | "unconfirmed" | "declined";

export interface ProAgendaEvent {
  id: string;
  title: string;
  /** YYYY-MM-DD（本地时区） */
  date: string;
  /** HH:MM */
  start: string;
  /** HH:MM；缺省时用 duration（默认 30 分钟） */
  end?: string;
  /** 分钟数，仅在 end 缺省时使用 */
  duration?: number;
  /** 强调色，缺省用组件默认蓝 */
  color?: string;
  status?: ProAgendaEventStatus;
  /** 只读事件不显示缩放手柄 */
  readOnly?: boolean;
}

export interface ProAgendaAllDayEvent {
  id: string;
  title: string;
  /** 起始日 YYYY-MM-DD */
  date: string;
  /** 跨天数，默认 1 */
  span?: number;
  color?: string;
}

const WEEKDAY_NAMES = ["周一", "周二", "周三", "周四", "周五", "周六", "周日"] as const;
const HOURS = 24;
const DEFAULT_ACCENT = "#0485f7";

function pad(n: number): string {
  return n < 10 ? `0${n}` : String(n);
}

function startOfDay(d: Date): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate());
}

function addDays(d: Date, n: number): Date {
  return new Date(d.getFullYear(), d.getMonth(), d.getDate() + n);
}

function startOfWeek(d: Date): Date {
  const offset = (d.getDay() + 6) % 7;
  return addDays(startOfDay(d), -offset);
}

function dayKey(d: Date): string {
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}`;
}

function parseDayKey(key: string): Date {
  const [y, m, d] = key.split("-").map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

function minutesOf(hhmm: string): number {
  const [h, m] = hhmm.split(":").map(Number);
  return (h || 0) * 60 + (m || 0);
}

function formatMinutes(total: number): string {
  // 官方实测：小时不补零（「9:00」「1:09」）
  return `${Math.floor(total / 60)}:${pad(total % 60)}`;
}

function isSameDay(a: Date, b: Date): boolean {
  return dayKey(a) === dayKey(b);
}

function isWeekend(d: Date): boolean {
  const day = d.getDay();
  return day === 0 || day === 6;
}

function diffDays(a: Date, b: Date): number {
  return Math.round((startOfDay(a).getTime() - startOfDay(b).getTime()) / 86400000);
}

interface TimedEvent {
  event: ProAgendaEvent;
  start: number;
  end: number;
  duration: number;
  order: number;
}

interface PlacedEvent extends TimedEvent {
  lane: number;
  lanes: number;
}

/** 同一天内按重叠关系分簇、再贪心分配泳道：每簇等分，簇内事件并排。 */
function layoutDayEvents(items: TimedEvent[]): PlacedEvent[] {
  const sorted = [...items].sort((a, b) => a.start - b.start || a.order - b.order);
  const placed: PlacedEvent[] = [];
  let cluster: PlacedEvent[] = [];
  let clusterEnd = -1;
  let laneEnds: number[] = [];
  const flush = () => {
    const lanes = Math.max(1, laneEnds.length);
    for (const item of cluster) placed.push({ ...item, lanes });
    cluster = [];
    laneEnds = [];
    clusterEnd = -1;
  };
  for (const item of sorted) {
    if (cluster.length > 0 && item.start >= clusterEnd) flush();
    let lane = laneEnds.findIndex((end) => end <= item.start);
    if (lane === -1) {
      lane = laneEnds.length;
      laneEnds.push(item.end);
    } else {
      laneEnds[lane] = item.end;
    }
    cluster.push({ ...item, lane, lanes: 1 });
    clusterEnd = Math.max(clusterEnd, item.end);
  }
  flush();
  return placed;
}

interface PlacedAllDay {
  event: ProAgendaAllDayEvent;
  row: number;
  startIndex: number;
  span: number;
}

/** 全天事件：列索引来自轨道内的相对天，跨天占用多个列，行按首个空行分配。
 *  超出轨道范围的事件按可见范围裁剪（而不是丢弃），日视图下跨天事件仍能看到。 */
function layoutAllDayEvents(items: PlacedAllDay[], columns: number): PlacedAllDay[] {
  const rows: number[] = [];
  const out: PlacedAllDay[] = [];
  const sorted = [...items].sort((a, b) => a.startIndex - b.startIndex || b.span - a.span);
  for (const item of sorted) {
    const start = Math.max(0, item.startIndex);
    const end = Math.min(columns, item.startIndex + item.span);
    if (end <= start) continue;
    let row = rows.findIndex((rowEnd) => rowEnd <= start);
    if (row === -1) {
      row = rows.length;
      rows.push(end);
    } else {
      rows[row] = end;
    }
    out.push({ ...item, row: row + 1, startIndex: start, span: end - start });
  }
  return out;
}

/* ------------------------------------------------------------------ */
/* segment（基础版 HeroUI 3.2.8 未提供 Segment 原语，按实测样式自绘）      */
/* ------------------------------------------------------------------ */

export interface ProAgendaSegmentOption<T extends string> {
  value: T;
  label: string;
}

export function ProAgendaSegment<T extends string>({
  value,
  options,
  onChange,
  ariaLabel,
}: {
  value: T;
  options: ProAgendaSegmentOption<T>[];
  onChange: (value: T) => void;
  ariaLabel?: string;
}) {
  const listRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef<(HTMLButtonElement | null)[]>([]);
  const [pressed, setPressed] = useState<T | null>(null);
  const [indicator, setIndicator] = useState<{ x: number; w: number; h: number } | null>(null);

  const measure = useCallback(() => {
    const index = options.findIndex((option) => option.value === value);
    const el = itemRefs.current[index];
    if (!el) return;
    setIndicator({ x: el.offsetLeft, w: el.offsetWidth, h: el.offsetHeight });
  }, [options, value]);

  useLayoutEffect(() => {
    measure();
  }, [measure]);

  useEffect(() => {
    const list = listRef.current;
    if (!list || typeof ResizeObserver === "undefined") return;
    const observer = new ResizeObserver(() => measure());
    observer.observe(list);
    return () => observer.disconnect();
  }, [measure]);

  const move = (delta: number) => {
    const index = options.findIndex((option) => option.value === value);
    const next = options[(index + delta + options.length) % options.length];
    if (next) onChange(next.value);
  };

  return (
    <div className="pro-agenda__segment" role="radiogroup" aria-label={ariaLabel} ref={listRef}>
      <span
        className="pro-agenda__segment-indicator"
        aria-hidden="true"
        style={
          indicator
            ? { translate: `${indicator.x}px 0`, width: indicator.w, height: indicator.h }
            : undefined
        }
      />
      {options.map((option, index) => {
        const selected = option.value === value;
        return (
          <button
            key={option.value}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            className="pro-agenda__segment-item"
            data-selected={selected || undefined}
            data-pressed={pressed === option.value || undefined}
            ref={(el) => {
              itemRefs.current[index] = el;
            }}
            onClick={() => onChange(option.value)}
            onPointerDown={() => setPressed(option.value)}
            onPointerUp={() => setPressed(null)}
            onPointerLeave={() => setPressed((current) => (current === option.value ? null : current))}
            onPointerCancel={() => setPressed(null)}
            onKeyDown={(event) => {
              if (event.key === "ArrowRight" || event.key === "ArrowDown") {
                event.preventDefault();
                move(1);
              } else if (event.key === "ArrowLeft" || event.key === "ArrowUp") {
                event.preventDefault();
                move(-1);
              }
            }}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Agenda                                                              */
/* ------------------------------------------------------------------ */

export interface ProAgendaLabels {
  day?: string;
  week?: string;
  month?: string;
  today?: string;
  /** 前 / 后翻页按钮的无障碍文案 */
  previous?: string;
  next?: string;
  /** 视图切换的无障碍文案 */
  viewSwitch?: string;
  /** 全天区左侧的标签，默认 "all-day" */
  allDay?: string;
  expandAllDay?: string;
  collapseAllDay?: string;
  /** 全天区折叠后每天的计数文案 */
  allDayCount?: (count: number) => string;
  /** 月视图里被收起的条目，默认 "+N more" */
  more?: (count: number) => string;
}

/** 当前可见的那一段时间（本地时区的 00:00；end 是开区间）。 */
export interface ProAgendaVisibleRange {
  view: ProAgendaView;
  start: Date;
  end: Date;
}

/** 日 / 周视图里被点到的时间格。 */
export interface ProAgendaSlot {
  /** YYYY-MM-DD（本地时区） */
  date: string;
  /** 从 0 点起的分钟数，已对齐到 15 分钟 */
  startMinutes: number;
}

export interface ProAgendaProps {
  events?: ProAgendaEvent[];
  allDayEvents?: ProAgendaAllDayEvent[];
  defaultView?: ProAgendaView;
  /** 组件高度，默认 600（与官方 story 一致）；页面里铺满父容器用 "100%" */
  height?: number | string;
  className?: string;
  /** 受控的视图；不给就用组件内部状态 */
  view?: ProAgendaView;
  /** 受控的锚点日（当前视图所在的那一天，取本地 00:00） */
  anchor?: Date;
  defaultAnchor?: Date;
  onViewChange?: (view: ProAgendaView) => void;
  onAnchorChange?: (anchor: Date) => void;
  /** 可见的时间范围变了（切视图、翻页、回今天） */
  onVisibleRangeChange?: (range: ProAgendaVisibleRange) => void;
  onEventClick?: (event: ProAgendaEvent) => void;
  onAllDayEventClick?: (event: ProAgendaAllDayEvent) => void;
  /** 点了日 / 周视图时间网格的空白处 */
  onSlotClick?: (slot: ProAgendaSlot) => void;
  /** 点了月视图某个日期格的空白处 */
  onDayClick?: (day: Date) => void;
  labels?: ProAgendaLabels;
  /** 月视图每个日期格最多显示几条（默认 3，其余收进「还有 N 条」） */
  monthChips?: number;
}

const DEFAULT_LABELS: Required<ProAgendaLabels> = {
  day: "Day",
  week: "Week",
  month: "Month",
  today: "Today",
  previous: "Previous",
  next: "Next",
  viewSwitch: "视图切换",
  allDay: "all-day",
  expandAllDay: "Expand all-day events",
  collapseAllDay: "Collapse all-day events",
  allDayCount: (count) => `${count} event${count > 1 ? "s" : ""}`,
  more: (count) => `+${count} more`,
};

/** 某个视图下可见的那一段（三段轨道的中间一段）。 */
export function visibleRange(view: ProAgendaView, anchor: Date): ProAgendaVisibleRange {
  if (view === "day") return { view, start: anchor, end: addDays(anchor, 1) };
  if (view === "week") {
    const start = startOfWeek(anchor);
    return { view, start, end: addDays(start, 7) };
  }
  const start = startOfWeek(new Date(anchor.getFullYear(), anchor.getMonth(), 1));
  return { view, start, end: addDays(start, 42) };
}

/** role=button 的元素统一用回车 / 空格触发。 */
function onActivate(activate: () => void) {
  return (event: KeyboardEvent<HTMLElement>) => {
    if (event.key !== "Enter" && event.key !== " ") return;
    event.preventDefault();
    event.stopPropagation();
    activate();
  };
}

export function ProAgenda({
  events = [],
  allDayEvents = [],
  defaultView = "week",
  height = 600,
  className,
  view: viewProp,
  anchor: anchorProp,
  defaultAnchor,
  onViewChange,
  onAnchorChange,
  onVisibleRangeChange,
  onEventClick,
  onAllDayEventClick,
  onSlotClick,
  onDayClick,
  labels: labelOverrides,
  monthChips = 3,
}: ProAgendaProps) {
  const [innerView, setInnerView] = useState<ProAgendaView>(defaultView);
  const [innerAnchor, setInnerAnchor] = useState<Date>(() => startOfDay(defaultAnchor ?? new Date()));
  const view = viewProp ?? innerView;
  const anchor = anchorProp ?? innerAnchor;
  const labels: Required<ProAgendaLabels> = { ...DEFAULT_LABELS, ...labelOverrides };

  const changeView = (next: ProAgendaView) => {
    setInnerView(next);
    onViewChange?.(next);
  };
  const changeAnchor = (next: Date) => {
    setInnerAnchor(next);
    onAnchorChange?.(next);
  };

  // 可见范围变了就通知页面（回调放进 ref，页面每次渲染传新函数也不会重复触发）
  const range = useMemo(() => visibleRange(view, anchor), [view, anchor]);
  const rangeCallback = useRef(onVisibleRangeChange);
  useEffect(() => {
    rangeCallback.current = onVisibleRangeChange;
  });
  useEffect(() => {
    rangeCallback.current?.(range);
  }, [range]);

  const [now, setNow] = useState<Date>(() => new Date());
  const [allDayExpanded, setAllDayExpanded] = useState(true);
  const [slide, setSlide] = useState<-1 | 0 | 1>(0);
  const gridRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const id = window.setInterval(() => setNow(new Date()), 30000);
    return () => window.clearInterval(id);
  }, []);

  const today = useMemo(() => startOfDay(now), [now]);

  const rangeStart = useMemo(() => {
    if (view === "day") return addDays(anchor, -1);
    return addDays(startOfWeek(anchor), -7);
  }, [anchor, view]);

  const columns = view === "day" ? 3 : 21;
  const days = useMemo(
    () => Array.from({ length: columns }, (_, index) => addDays(rangeStart, index)),
    [rangeStart, columns],
  );

  /** 轨道内容：上/本/下三段，滑动动画结束后把锚点挪到目标段。 */
  useEffect(() => {
    if (slide === 0) return;
    const id = window.setTimeout(() => {
      const step = view === "day" ? 1 : 7;
      changeAnchor(addDays(anchor, slide * step));
      setSlide(0);
    }, 260);
    return () => window.clearTimeout(id);
    // changeAnchor 每次渲染都是新函数，不放进依赖（它只读最新的 props）
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [slide, view, anchor]);

  const step = (direction: -1 | 1) => {
    if (slide !== 0) return;
    setSlide(direction);
  };

  const goToday = () => {
    changeAnchor(startOfDay(new Date()));
    setSlide(0);
  };

  const eventsByDay = useMemo(() => {
    const map = new Map<string, TimedEvent[]>();
    for (const event of events) {
      const start = minutesOf(event.start);
      const duration = event.end ? Math.max(0, minutesOf(event.end) - start) : event.duration ?? 30;
      const end = start + duration;
      const order = Number.isFinite(Number(event.id)) ? Number(event.id) : 0;
      const list = map.get(event.date) ?? [];
      list.push({ event, start, end, duration, order });
      map.set(event.date, list);
    }
    return map;
  }, [events]);

  const placedByDay = useMemo(() => {
    const map = new Map<string, PlacedEvent[]>();
    for (const [date, list] of eventsByDay) map.set(date, layoutDayEvents(list));
    return map;
  }, [eventsByDay]);

  const placedAllDay = useMemo(() => {
    const items: PlacedAllDay[] = [];
    for (const event of allDayEvents) {
      const startIndex = diffDays(parseDayKey(event.date), rangeStart);
      items.push({ event, row: 1, startIndex, span: Math.max(1, event.span ?? 1) });
    }
    return layoutAllDayEvents(items, columns);
  }, [allDayEvents, rangeStart, columns]);

  const allDayCounts = useMemo(() => {
    const counts = new Array<number>(columns).fill(0);
    for (const item of placedAllDay) {
      for (let i = item.startIndex; i < item.startIndex + item.span; i += 1) counts[i] += 1;
    }
    return counts;
  }, [placedAllDay, columns]);

  const nowMinutes = now.getHours() * 60 + now.getMinutes();
  const todayIndex = days.findIndex((day) => isSameDay(day, today));

  const heading = useMemo(() => {
    if (view === "day") {
      return `${anchor.getFullYear()}年${anchor.getMonth() + 1}月${anchor.getDate()}日`;
    }
    if (view === "week") {
      const thursday = addDays(startOfWeek(anchor), 3);
      return `${thursday.getFullYear()}年${thursday.getMonth() + 1}月`;
    }
    return `${anchor.getFullYear()}年${anchor.getMonth() + 1}月`;
  }, [anchor, view]);

  // 首次挂载（以及切换视图后网格重新挂载）把时间网格滚到当前时间附近
  // （官方初始 scrollTop 即由此而来：19:14 时被 maxScroll 夹到 996）
  const scrolledGridRef = useRef<HTMLDivElement | null>(null);
  useLayoutEffect(() => {
    const grid = gridRef.current;
    if (!grid || scrolledGridRef.current === grid) return;
    scrolledGridRef.current = grid;
    const target = Math.max(0, nowMinutes - 150);
    grid.scrollTop = Math.min(target, grid.scrollHeight - grid.clientHeight);
  }, [nowMinutes, view]);

  const trackStyle: CSSProperties = {
    width: "300%",
    transform: `translate3d(${slide === 0 ? -33.3333 : slide === 1 ? -66.6667 : 0}%, 0px, 0px)`,
    transition: slide === 0 ? "none" : "transform 250ms cubic-bezier(0.32, 0.72, 0, 1)",
  };

  const renderDayHeader = (day: Date, index: number) => {
    const isToday = isSameDay(day, today);
    const hidden = view !== "day" && (index < 7 || index >= 14);
    return (
      <div
        key={dayKey(day)}
        className="pro-agenda__day-header"
        data-today={isToday || undefined}
        data-weekend={isWeekend(day) || undefined}
        aria-hidden={hidden || undefined}
      >
        <span className="pro-agenda__day-header-name" data-today={isToday || undefined}>
          {WEEKDAY_NAMES[(day.getDay() + 6) % 7]}
        </span>
        <span className="pro-agenda__day-header-date" data-today={isToday || undefined}>
          {day.getDate()}
        </span>
      </div>
    );
  };

  return (
    <div
      className={`pro-agenda pro-agenda--${view}${className ? ` ${className}` : ""}`}
      data-view={view}
      data-day-clickable={onDayClick ? "true" : undefined}
      style={{ height }}
    >
      <header className="pro-agenda__header">
        <h1 className="pro-agenda__heading">{heading}</h1>
        <ProAgendaSegment<ProAgendaView>
          value={view}
          onChange={(next) => {
            changeView(next);
            setSlide(0);
          }}
          ariaLabel={labels.viewSwitch}
          options={[
            { value: "day", label: labels.day },
            { value: "week", label: labels.week },
            { value: "month", label: labels.month },
          ]}
        />
        <div className="pro-agenda__navigation">
          <AppTooltip content={labels.previous} direct>
            <Button
              className="pro-agenda__nav-button"
              variant="ghost"
              size="sm"
              isIconOnly
              aria-label={labels.previous}
              onPress={() => step(-1)}
            >
              <ChevronLeft size={16} />
            </Button>
          </AppTooltip>
          <Button className="pro-agenda__today-button" variant="outline" size="sm" onPress={goToday}>
            {labels.today}
          </Button>
          <AppTooltip content={labels.next} direct>
            <Button
              className="pro-agenda__nav-button"
              variant="ghost"
              size="sm"
              isIconOnly
              aria-label={labels.next}
              onPress={() => step(1)}
            >
              <ChevronRight size={16} />
            </Button>
          </AppTooltip>
        </div>
      </header>

      {view === "month" ? (
        <ProAgendaMonth
          anchor={anchor}
          today={today}
          placedByDay={placedByDay}
          allDayEvents={allDayEvents}
          moreLabel={labels.more}
          maxChips={monthChips}
          onDayClick={onDayClick}
          onEventClick={onEventClick}
          onAllDayEventClick={onAllDayEventClick}
        />
      ) : (
        <div className="pro-agenda__body">
          <div className="pro-agenda__week-header">
            <div className="pro-agenda__days">
              <div className="pro-agenda__days-track pro-agenda__days-track--flex" style={trackStyle}>
                {days.map(renderDayHeader)}
              </div>
            </div>
          </div>

          <div className="pro-agenda__all-day-section" data-expanded={allDayExpanded || undefined}>
            <div className="pro-agenda__all-day-gutter">
              <button
                type="button"
                className="pro-agenda__all-day-toggle"
                aria-label={allDayExpanded ? labels.collapseAllDay : labels.expandAllDay}
                aria-expanded={allDayExpanded}
                onClick={() => setAllDayExpanded((current) => !current)}
              >
                <svg
                  className="pro-agenda__all-day-chevron"
                  width="10"
                  height="10"
                  viewBox="0 0 10 10"
                  fill="none"
                  aria-hidden="true"
                >
                  <path
                    d="M3 4l2 2 2-2"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
                <span className="pro-agenda__all-day-label">{labels.allDay}</span>
              </button>
            </div>
            <div className="pro-agenda__days">
              <div
                className="pro-agenda__days-track pro-agenda__all-day-grid"
                style={{
                  ...trackStyle,
                  gridTemplateColumns: `repeat(${columns}, minmax(0px, 1fr))`,
                }}
              >
                <div className="pro-agenda__all-day-dividers" aria-hidden="true">
                  {days.map((day) => (
                    <div
                      key={dayKey(day)}
                      className="pro-agenda__all-day-divider"
                      data-weekend={isWeekend(day) || undefined}
                    />
                  ))}
                </div>
                {allDayExpanded
                  ? placedAllDay.map((item) => (
                      <div
                        key={item.event.id}
                        className="pro-agenda__all-day-event"
                        role="button"
                        tabIndex={0}
                        data-event-id={item.event.id}
                        data-status="confirmed"
                        style={
                          {
                            gridArea: `${item.row} / ${item.startIndex + 1} / auto / span ${item.span}`,
                            "--pro-agenda-event-accent": item.event.color ?? DEFAULT_ACCENT,
                          } as CSSProperties
                        }
                        onClick={() => onAllDayEventClick?.(item.event)}
                        onKeyDown={onActivate(() => onAllDayEventClick?.(item.event))}
                      >
                        {item.event.title}
                      </div>
                    ))
                  : days.map((day, index) => (
                      <span
                        key={dayKey(day)}
                        className="pro-agenda__all-day-summary"
                        style={{ gridColumn: index + 1 }}
                      >
                        {allDayCounts[index] ? labels.allDayCount(allDayCounts[index]) : ""}
                      </span>
                    ))}
              </div>
            </div>
          </div>

          <div className="pro-agenda__time-grid" ref={gridRef}>
            <div className="pro-agenda__time-labels" aria-hidden="true">
              {Array.from({ length: HOURS }, (_, hour) => (
                <div
                  key={hour}
                  className="pro-agenda__time-label"
                  data-hidden={Math.abs(hour * 60 - nowMinutes) < 13 ? "true" : undefined}
                >
                  {hour > 0 ? <span>{hour}时</span> : null}
                </div>
              ))}
            </div>

            <div
              className="pro-agenda__current-time-indicator"
              style={{ top: nowMinutes }}
              aria-hidden="true"
            >
              <div className="pro-agenda__current-time-label-wrap">
                <span className="pro-agenda__current-time-label">{formatMinutes(nowMinutes)}</span>
              </div>
              <div className="pro-agenda__current-time-track">
                <div className="pro-agenda__current-time-line--faded" />
                <div className="pro-agenda__days pro-agenda__days--overlay">
                  <div
                    className="pro-agenda__days-track pro-agenda__days-track--relative"
                    style={trackStyle}
                  >
                    {todayIndex >= 0 ? (
                      <div
                        className="pro-agenda__current-time-line--active"
                        style={{
                          left: `${(todayIndex / columns) * 100}%`,
                          width: `${(1 / columns) * 100}%`,
                        }}
                      />
                    ) : null}
                  </div>
                </div>
              </div>
            </div>

            <div className="pro-agenda__day-columns">
              <div
                className="pro-agenda__days-track pro-agenda__days-track--flex"
                style={trackStyle}
              >
                {days.map((day, index) => {
                  const key = dayKey(day);
                  const placed = placedByDay.get(key) ?? [];
                  const hidden = view !== "day" && (index < 7 || index >= 14);
                  return (
                    <div
                      key={key}
                      className="pro-agenda__day-column"
                      data-date={key}
                      data-weekend={isWeekend(day) || undefined}
                      aria-hidden={hidden || undefined}
                      onClick={(event: MouseEvent<HTMLElement>) => {
                        if (!onSlotClick) return;
                        // 1 分钟 = 1px：按指针在列里的纵向位置算时间，对齐到 15 分钟
                        const rect = event.currentTarget.getBoundingClientRect();
                        const raw = Math.round((event.clientY - rect.top) / 15) * 15;
                        onSlotClick({ date: key, startMinutes: Math.max(0, Math.min(23 * 60 + 45, raw)) });
                      }}
                    >
                      {Array.from({ length: HOURS }, (_, hour) => (
                        <div key={hour} className="pro-agenda__time-slot" data-slot-index={hour} />
                      ))}
                      {placed.map((item) => {
                        const { event } = item;
                        const short = item.duration <= 30;
                        const endAt = parseDayKey(event.date);
                        endAt.setMinutes(item.end);
                        const past = endAt.getTime() <= now.getTime();
                        const style: CSSProperties = {
                          top: item.start,
                          height: `calc(${item.duration}px - var(--pro-agenda-event-gap))`,
                        };
                        if (item.lanes > 1) {
                          style.left = `calc(${(item.lane / item.lanes) * 100}% + 2px)`;
                          style.width = `calc(${100 / item.lanes}% - 4px)`;
                          style.right = "auto";
                        }
                        return (
                          <div
                            key={event.id}
                            className="pro-agenda__event"
                            role="button"
                            tabIndex={0}
                            data-event-id={event.id}
                            data-status={event.status ?? "confirmed"}
                            data-short={short || undefined}
                            data-past={past || undefined}
                            data-readonly={event.readOnly || undefined}
                            data-accent={event.color ? undefined : "default"}
                            style={
                              {
                                ...style,
                                "--pro-agenda-event-accent": event.color ?? DEFAULT_ACCENT,
                              } as CSSProperties
                            }
                            onClick={(clickEvent: MouseEvent<HTMLElement>) => {
                              clickEvent.stopPropagation();
                              onEventClick?.(event);
                            }}
                            onKeyDown={onActivate(() => onEventClick?.(event))}
                          >
                            <span className="pro-agenda__event-title">{event.title}</span>
                            <span className="pro-agenda__event-time">
                              {short
                                ? formatMinutes(item.start)
                                : `${formatMinutes(item.start)} – ${formatMinutes(item.end)}`}
                            </span>
                            {event.readOnly ? null : <div className="pro-agenda__resize-handle" />}
                          </div>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Month 视图（官方 story 未展示，按同一套令牌与事件配色实现）             */
/* ------------------------------------------------------------------ */

function ProAgendaMonth({
  anchor,
  today,
  placedByDay,
  allDayEvents,
  moreLabel,
  maxChips,
  onDayClick,
  onEventClick,
  onAllDayEventClick,
}: {
  anchor: Date;
  today: Date;
  placedByDay: Map<string, PlacedEvent[]>;
  allDayEvents: ProAgendaAllDayEvent[];
  moreLabel: (count: number) => string;
  maxChips: number;
  onDayClick?: (day: Date) => void;
  onEventClick?: (event: ProAgendaEvent) => void;
  onAllDayEventClick?: (event: ProAgendaAllDayEvent) => void;
}) {
  const cells = useMemo(() => {
    const first = new Date(anchor.getFullYear(), anchor.getMonth(), 1);
    const start = startOfWeek(first);
    return Array.from({ length: 42 }, (_, index) => addDays(start, index));
  }, [anchor]);

  const allDayByDay = useMemo(() => {
    const map = new Map<string, ProAgendaAllDayEvent[]>();
    for (const event of allDayEvents) {
      const start = parseDayKey(event.date);
      for (let i = 0; i < Math.max(1, event.span ?? 1); i += 1) {
        const key = dayKey(addDays(start, i));
        const list = map.get(key) ?? [];
        list.push(event);
        map.set(key, list);
      }
    }
    return map;
  }, [allDayEvents]);

  return (
    <div className="pro-agenda__month">
      <div className="pro-agenda__month-head">
        {WEEKDAY_NAMES.map((name) => (
          <span key={name} className="pro-agenda__month-weekday">
            {name}
          </span>
        ))}
      </div>
      <div className="pro-agenda__month-grid">
        {cells.map((day) => {
          const key = dayKey(day);
          const outside = day.getMonth() !== anchor.getMonth();
          const timed = placedByDay.get(key) ?? [];
          const allDay = allDayByDay.get(key) ?? [];
          const chips = [
            ...allDay.map((event) => ({
              id: `allday-${event.id}`,
              title: event.title,
              color: event.color,
              allDay: true,
              time: "",
              open: () => onAllDayEventClick?.(event),
            })),
            ...timed.map((item) => ({
              id: `event-${item.event.id}`,
              title: item.event.title,
              color: item.event.color,
              allDay: false,
              time: formatMinutes(item.start),
              open: () => onEventClick?.(item.event),
            })),
          ];
          const visible = chips.slice(0, maxChips);
          const hidden = chips.length - visible.length;
          return (
            <div
              key={key}
              className="pro-agenda__month-cell"
              data-outside={outside || undefined}
              data-weekend={isWeekend(day) || undefined}
              onClick={() => onDayClick?.(day)}
            >
              <span className="pro-agenda__month-date" data-today={isSameDay(day, today) || undefined}>
                {day.getDate()}
              </span>
              <div className="pro-agenda__month-events">
                {visible.map((chip) => (
                  <div
                    key={chip.id}
                    className="pro-agenda__month-event"
                    data-all-day={chip.allDay || undefined}
                    style={{ "--pro-agenda-event-accent": chip.color ?? DEFAULT_ACCENT } as CSSProperties}
                    onClick={(event: MouseEvent<HTMLElement>) => {
                      event.stopPropagation();
                      chip.open();
                    }}
                  >
                    <span className="pro-agenda__month-event-title">{chip.title}</span>
                    {chip.allDay ? null : (
                      <span className="pro-agenda__month-event-time">{chip.time}</span>
                    )}
                  </div>
                ))}
                {hidden > 0 ? <span className="pro-agenda__month-more">{moreLabel(hidden)}</span> : null}
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* 页面                                                                */
/* ------------------------------------------------------------------ */

function buildDemoData(today: Date) {
  const base = startOfDay(today);
  const d = (offset: number) => dayKey(addDays(base, offset));
  const events: ProAgendaEvent[] = [
    { id: "10", title: "Sprint Planning", date: d(-1), start: "10:00", end: "11:30", color: "#f59e0b" },
    { id: "1", title: "Team Standup", date: d(0), start: "09:00", duration: 30 },
    { id: "5", title: "Product Sync", date: d(0), start: "09:00", end: "10:00", color: "#f59e0b" },
    { id: "6", title: "Eng Huddle", date: d(0), start: "09:15", end: "10:15", color: "#8b5cf6" },
    { id: "16", title: "Planning", date: d(0), start: "10:15", end: "11:15", color: "#3b82f6", status: "unconfirmed" },
    { id: "2", title: "Lunch", date: d(0), start: "12:00", end: "13:00", color: "#d946ef" },
    { id: "3", title: "Design Review", date: d(0), start: "14:00", end: "15:30", color: "#3b82f6" },
    { id: "8", title: "Quick Check-in", date: d(0), start: "14:00", duration: 15, color: "#06b6d4" },
    { id: "7", title: "Client Call", date: d(0), start: "14:30", end: "15:30", color: "#ef4444" },
    { id: "9", title: "Wrap-up Notes", date: d(0), start: "14:40", duration: 10, color: "#84cc16" },
    { id: "4", title: "1:1 with Manager", date: d(0), start: "16:00", duration: 30, color: "#10b981" },
    { id: "17", title: "Company All-Hands", date: d(1), start: "09:00", end: "10:00", color: "#6b7280", readOnly: true },
    { id: "18", title: "Vendor Demo", date: d(1), start: "13:00", end: "14:00", color: "#f59e0b", status: "declined" },
    { id: "14", title: "Code Review", date: d(2), start: "11:00", end: "12:00", color: "#10b981" },
    { id: "11", title: "Retro", date: d(3), start: "15:00", end: "16:00", color: "#8b5cf6" },
    { id: "15", title: "Board Meeting", date: d(8), start: "09:00", end: "10:30", color: "#3b82f6" },
  ];
  const allDayEvents: ProAgendaAllDayEvent[] = [
    { id: "allday-1", title: "Company Holiday", date: d(0), span: 3, color: "#10b981" },
    { id: "allday-2", title: "Team Offsite", date: d(0), span: 1, color: "#3b82f6" },
  ];
  return { events, allDayEvents };
}

/** /pro/agenda 页面。 */
export function ProAgendaPage() {
  const demo = useMemo(() => buildDemoData(new Date()), []);
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">数据展示</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Agenda</h1>
        <p>
          周视图日程：20px 标题、segment 视图切换、ghost 导航按钮、40px 周表头、可折叠全天区、
          60px/小时时间网格与当前时间红线。事件按重叠关系分泳道，已结束事件叠加 40% 表面色。
        </p>
      </header>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>Default</h2>
          <span>pro-components-agenda--default</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <div className="pro-agenda-frame">
            <ProAgenda events={demo.events} allDayEvents={demo.allDayEvents} />
          </div>
        </div>
      </section>
    </div>
  );
}
