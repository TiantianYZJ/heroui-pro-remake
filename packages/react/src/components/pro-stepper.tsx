// HeroUI Pro 复刻 · Stepper（2026-12-04）
// Storybook 计算样式（md）：指示器 28px 圆、标题 12·500、描述 12 muted；
// 横向步骤等宽、2px 绝对定位连接线；纵向步骤下内距 16、左侧竖连接线。
import type { ReactNode } from "react";

export interface ProStepItem {
  id: string;
  title: ReactNode;
  description?: ReactNode;
}

export function ProStepper({
  items,
  activeIndex,
  orientation = "horizontal",
  size = "md",
  onStepClick,
}: {
  items: ProStepItem[];
  activeIndex: number;
  orientation?: "horizontal" | "vertical";
  size?: "sm" | "md" | "lg";
  onStepClick?: (index: number) => void;
}) {
  const sizeClass = `pro-stepper--${size}`;
  return (
    <ol
      className={`pro-stepper pro-stepper--${orientation} ${sizeClass}`}
      aria-label="Progress"
    >
      {items.map((item, index) => {
        const status = index < activeIndex ? "complete" : index === activeIndex ? "active" : "inactive";
        const complete = status === "complete";
        return (
          <li key={item.id} className="pro-stepper__step" data-status={status}>
            <button
              type="button"
              className="pro-stepper__button"
              aria-current={status === "active" ? "step" : undefined}
              disabled={onStepClick === undefined}
              onClick={() => onStepClick?.(index)}
            >
              <span className="pro-stepper__indicator" data-status={status}>
                {complete ? (
                  <svg viewBox="0 0 17 18" width="15" height="15" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="1 9 7 14 15 4" />
                  </svg>
                ) : (
                  <span>{index + 1}</span>
                )}
              </span>
              <span className="pro-stepper__content">
                <span className="pro-stepper__title">{item.title}</span>
                {item.description !== undefined && (
                  <span className="pro-stepper__description">{item.description}</span>
                )}
              </span>
            </button>
            {index < items.length - 1 && (
              <span className="pro-stepper__separator" aria-hidden="true">
                <span className="pro-stepper__separator-fill" data-complete={complete || undefined} />
              </span>
            )}
          </li>
        );
      })}
    </ol>
  );
}