// HeroUI Pro 复刻 · Widget（2026-12-04）
// Storybook 计算样式：外层 16px 圆角、次级灰底；header 32 高、padding 0 16、标题 14·600；
// 内容区 margin 0 6 6、白色 12px 圆角、padding 16、细阴影。独立重写。
import type { ReactNode } from "react";

export interface ProWidgetLegendItem {
  label: ReactNode;
  color: string;
}

export function ProWidget({
  title,
  legend,
  actions,
  children,
}: {
  title: ReactNode;
  legend?: ProWidgetLegendItem[];
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="pro-widget" data-snow-surface="">
      <div className="pro-widget__header">
        <span className="pro-widget__title">{title}</span>
        {legend !== undefined && legend.length > 0 && (
          <div className="pro-widget__legend">
            {legend.map((item, index) => (
              <span key={index} className="pro-widget__legend-item">
                <span className="pro-widget__legend-dot" style={{ background: item.color }} />
                <span className="pro-widget__legend-label">{item.label}</span>
              </span>
            ))}
          </div>
        )}
        {actions !== undefined && <div className="pro-widget__actions">{actions}</div>}
      </div>
      <div className="pro-widget__content">{children}</div>
    </div>
  );
}