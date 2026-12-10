// HeroUI Pro 复刻 · ItemCard / ItemCardGroup（2026-12-06）
// 公开 Storybook 计算样式：卡片 padding 12 16 / gap 12 / radius 16；图标 36·radius 8·--pro-soft；
// 标题 14·500·20、描述 12·400·16 muted（margin-top 2）；右侧动作区 padding-left 8、按钮 sm 32 高。
// 官方 5 个变体：default / secondary / tertiary / outline / transparent。独立重写，不复制 Pro 源码。
import { Children, Fragment, type ReactNode } from "react";

export type ProItemCardVariant = "default" | "secondary" | "tertiary" | "outline" | "transparent";

export function ProItemCard({
  title,
  description,
  icon,
  action,
  onClick,
  variant = "default",
  className,
}: {
  title: ReactNode;
  description?: ReactNode;
  icon?: ReactNode;
  action?: ReactNode;
  onClick?: () => void;
  variant?: ProItemCardVariant;
  className?: string;
}) {
  return (
    <div
      className={`pro-item-card pro-item-card--${variant}${onClick !== undefined ? " pro-item-card--pressable" : ""}${className !== undefined ? ` ${className}` : ""}`}
      onClick={onClick}
      role={onClick !== undefined ? "button" : undefined}
      tabIndex={onClick !== undefined ? 0 : undefined}
      onKeyDown={
        onClick !== undefined
          ? (e) => {
              if (e.key === "Enter" || e.key === " ") {
                e.preventDefault();
                onClick();
              }
            }
          : undefined
      }
    >
      {icon !== undefined && <span className="pro-item-card__icon">{icon}</span>}
      <div className="pro-item-card__content">
        <span className="pro-item-card__title">{title}</span>
        {description !== undefined && (
          <span className="pro-item-card__description">{description}</span>
        )}
      </div>
      {action !== undefined && <div className="pro-item-card__action">{action}</div>}
    </div>
  );
}

export function ProItemCardGroup({
  title,
  description,
  layout = "list",
  children,
}: {
  title?: ReactNode;
  description?: ReactNode;
  layout?: "list" | "grid" | "grid-3";
  children: ReactNode;
}) {
  const items = Children.toArray(children);
  return (
    <div className={`pro-item-group pro-item-group--${layout}`} role="group">
      {title !== undefined && (
        <div className="pro-item-group__head">
          <h3 className="pro-item-group__title">{title}</h3>
          {description !== undefined && (
            <p className="pro-item-group__description">{description}</p>
          )}
        </div>
      )}
      {items.map((child, index) => (
        <Fragment key={index}>
          {layout === "list" && index > 0 ? (
            <hr className="pro-item-group__separator" role="separator" aria-orientation="horizontal" />
          ) : null}
          {child}
        </Fragment>
      ))}
    </div>
  );
}

/** 轻量 switch（原生 checkbox + 轨道/滑块过渡），只服务实验室示例。 */
export function ProSwitch({
  checked,
  onChange,
  label,
}: {
  checked: boolean;
  onChange: (next: boolean) => void;
  label: string;
}) {
  return (
    <label className="pro-switch">
      <input
        type="checkbox"
        role="switch"
        aria-label={label}
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
      />
      <span className="pro-switch__track" aria-hidden="true">
        <span className="pro-switch__thumb" />
      </span>
    </label>
  );
}