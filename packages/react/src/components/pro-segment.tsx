// HeroUI Pro 复刻 · Segment（2026-12-04）
// 公开 Storybook 计算样式：容器 padding 4 / radius 20 / 高度 40（md），
// 选项高 32 / 左右 16 / 14·500；选中项是白色滑块 + 软阴影，滑动 220ms。
// 用原生 button + 量尺实现滑块，不引入 Pro 包。
import { useLayoutEffect, useRef, useState, type KeyboardEvent, type ReactNode } from "react";

export interface ProSegmentItem {
  value: string;
  label: ReactNode;
  icon?: ReactNode;
  disabled?: boolean;
}

export function ProSegment({
  items,
  value,
  defaultValue,
  onChange,
  size = "md",
  variant = "default",
  disabled = false,
  ariaLabel,
}: {
  items: ProSegmentItem[];
  value?: string;
  defaultValue?: string;
  onChange?: (value: string) => void;
  size?: "sm" | "md" | "lg";
  variant?: "default" | "ghost";
  disabled?: boolean;
  ariaLabel: string;
}) {
  const [internal, setInternal] = useState(defaultValue ?? items[0]?.value ?? "");
  const current = value ?? internal;
  const wrapRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const [indicator, setIndicator] = useState({ x: 0, width: 0 });

  useLayoutEffect(() => {
    const btn = itemRefs.current.get(current);
    if (btn === undefined) return;
    // 指示块 left:0 落在容器边框盒左缘，offsetLeft 从同一原点量起：直接取 offsetLeft，
    // 滑块才和选中项对齐（原实现写死 -4，sm 尺寸下会偏左 2–4px）。
    setIndicator({ x: btn.offsetLeft, width: btn.offsetWidth });
  }, [current, items, size]);

  function select(next: string) {
    if (disabled) return;
    const item = items.find((i) => i.value === next);
    if (item?.disabled === true) return;
    setInternal(next);
    onChange?.(next);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (disabled) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const enabled = items.filter((i) => i.disabled !== true);
    if (enabled.length === 0) return;
    const idx = enabled.findIndex((i) => i.value === current);
    const next =
      e.key === "Home"
        ? enabled[0]
        : e.key === "End"
          ? enabled[enabled.length - 1]
          : enabled[(idx + (e.key === "ArrowRight" ? 1 : -1) + enabled.length) % enabled.length];
    select(next.value);
    itemRefs.current.get(next.value)?.focus();
  }

  return (
    <div
      ref={wrapRef}
      className={`pro-segment pro-segment--${size} pro-segment--${variant}`}
      role="radiogroup"
      aria-label={ariaLabel}
      aria-disabled={disabled || undefined}
      onKeyDown={onKeyDown}
      data-disabled={disabled || undefined}
    >
      <span
        className="pro-segment__indicator"
        style={{ transform: `translateX(${indicator.x}px)`, width: `${indicator.width}px` }}
        aria-hidden="true"
      />
      {items.map((item) => {
        const selected = item.value === current;
        return (
          <button
            key={item.value}
            ref={(el) => {
              if (el === null) itemRefs.current.delete(item.value);
              else itemRefs.current.set(item.value, el);
            }}
            type="button"
            role="radio"
            aria-checked={selected}
            disabled={disabled || item.disabled === true}
            className="pro-segment__item"
            data-selected={selected || undefined}
            tabIndex={selected ? 0 : -1}
            onClick={() => select(item.value)}
          >
            {item.icon}
            {item.label}
          </button>
        );
      })}
    </div>
  );
}