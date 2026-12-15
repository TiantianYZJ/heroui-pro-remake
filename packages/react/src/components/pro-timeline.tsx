// HeroUI Pro 复刻 · Timeline（2026-12-04；2026-12-15 抗锯齿打磨）
// Storybook 计算样式：条目 grid 22px 轨道 + 内容、gap 10、下内距 12；
// 标记 22px 圆、1px 边框；连接线 2px；标题/描述/时间 12px（sm/compact）。
// 2026-12-15：圆环改由内联 SVG circle 绘制（分数 DPR 下比 CSS border 更平滑），
// 图标按官方 55% 尺寸渲染，状态描边按官方混色规则（55% 状态色 + 边框色）。
import type { ReactNode } from "react";

export type ProTimelineStatus = "default" | "current" | "warning" | "success" | "muted" | "danger";

export interface ProTimelineItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
  time?: ReactNode;
  status?: ProTimelineStatus;
  badge?: ReactNode;
  /** 标记里的图标（Gravity/Lucide 均可）；不传时用默认对勾/感叹号/圆点。 */
  icon?: ReactNode;
}

export function ProBadge({
  children,
  tone = "default",
}: {
  children: ReactNode;
  tone?: "default" | "accent" | "success" | "warning" | "danger";
}) {
  return (
    <span className="pro-badge" data-tone={tone}>
      {children}
    </span>
  );
}

export function ProTimeline({
  items,
  size = "sm",
  compact = true,
  axis = "start",
}: {
  items: ProTimelineItem[];
  size?: "sm" | "md";
  compact?: boolean;
  axis?: "start" | "end";
}) {
  return (
    <ol className={`pro-timeline pro-timeline--${size}${compact ? " pro-timeline--compact" : ""}`} data-axis={axis}>
      {items.map((item, index) => {
        const status = item.status ?? "default";
        return (
          <li
            key={item.id}
            className="pro-timeline__item"
            data-status={status}
            aria-current={status === "current" ? "true" : undefined}
          >
            <span className="pro-timeline__rail">
              <span className="pro-timeline__marker" data-status={status} aria-hidden="true">
                <svg className="pro-timeline__ring" viewBox="0 0 56 56" aria-hidden="true">
                  <circle cx="28" cy="28" r="26.75" />
                </svg>
                {item.icon !== undefined ? (
                  item.icon
                ) : status === "success" ? (
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                    <path d="m3.5 8.5 3 3 6-7" />
                  </svg>
                ) : status === "danger" || status === "warning" ? (
                  <svg viewBox="0 0 16 16" width="14" height="14" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round">
                    <path d="M8 4.5v4M8 11.5h.01" />
                  </svg>
                ) : (
                  <span className="pro-timeline__dot" />
                )}
              </span>
              {index < items.length - 1 && <span className="pro-timeline__connector" aria-hidden="true" />}
            </span>
            <div className="pro-timeline__content">
              <div className="pro-timeline__row">
                <div className="pro-timeline__text">
                  <div className="pro-timeline__title-line">
                    <h3>{item.title}</h3>
                    {item.badge !== undefined && item.badge}
                  </div>
                  {item.description !== undefined && <p>{item.description}</p>}
                </div>
                {item.time !== undefined && <time>{item.time}</time>}
              </div>
            </div>
          </li>
        );
      })}
    </ol>
  );
}