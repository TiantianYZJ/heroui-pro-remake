// HeroUI Pro 复刻 · Drawer（2026-12-07 用户：看板编辑区的组件市场 / 参数区改成内容区左右抽屉）
// 为什么不用 HeroUI 基础版 Drawer：它基于 Modal，恒为模态（焦点陷阱 + 外部 inert + 滚动锁），
// 会挡住画布——而组件市场必须能「拖到画布落位」、参数区要边看画布边改。
// 这里做的是非模态浮动抽屉：绝对定位在内容区边缘、sticky 跟随视口、CSS 位移进出，
// 令牌走 pro.css（--pro-surface / --pro-border / --pro-muted …），外观与 Pro 面板一致。
import type { ReactNode } from "react";
import { X } from "lucide-react";
import "../styles/pro.css";
import "./pro-drawer.css";

export interface ProDrawerProps {
  open: boolean;
  side: "left" | "right";
  title: string;
  icon?: ReactNode;
  /** 标题右侧的计数 / 类型徽标。 */
  badge?: ReactNode;
  description?: ReactNode;
  onClose: () => void;
  /** 面板宽度（px）。 */
  width?: number;
  children: ReactNode;
}

export function ProDrawer({
  open,
  side,
  title,
  icon,
  badge,
  description,
  onClose,
  width = 320,
  children,
}: ProDrawerProps) {
  return (
    <aside
      className={`pro-drawer pro-drawer--${side}`}
      data-open={open ? "true" : "false"}
      data-side={side}
      style={{ width }}
      aria-label={title}
      aria-hidden={open ? undefined : true}
      inert={open ? undefined : true}
    >
      <header className="pro-drawer__head">
        <div className="pro-drawer__title">
          {icon !== undefined && (
            <span className="pro-drawer__icon" aria-hidden="true">
              {icon}
            </span>
          )}
          <h2>{title}</h2>
          {badge !== undefined && <span className="pro-drawer__badge">{badge}</span>}
        </div>
        <button
          type="button"
          className="pro-drawer__close"
          aria-label={`收起${title}`}
          onClick={onClose}
        >
          <X size={15} aria-hidden="true" />
        </button>
      </header>
      {description !== undefined && description !== null && description !== "" && (
        <p className="pro-drawer__desc">{description}</p>
      )}
      <div className="pro-drawer__body">{children}</div>
    </aside>
  );
}
