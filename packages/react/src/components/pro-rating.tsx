// HeroUI Pro 复刻 · Rating（2026-12-04）
// Storybook 计算样式：星星 20px、间距 5px；选中金色，未选中 muted；整组 radiogroup。
// 独立重写：hover 预览、点击/方向键、sm/md/lg、只读。
import { useId, useState, type CSSProperties, type KeyboardEvent, type ReactNode } from "react";

function Star({ size }: { size: number }) {
  return (
    <svg viewBox="0 0 16 16" width={size} height={size} fill="currentColor" aria-hidden="true">
      <path d="M6.886.773C7.29-.231 8.71-.231 9.114.773l1.472 3.667l3.943.268c1.08.073 1.518 1.424.688 2.118L12.185 9.36l.964 3.832c.264 1.05-.886 1.884-1.802 1.31L8 12.4l-3.347 2.101c-.916.575-2.066-.26-1.802-1.309l.964-3.832L.783 6.826c-.83-.694-.391-2.045.688-2.118l3.943-.268z" />
    </svg>
  );
}

export function ProRating({
  value,
  defaultValue = 0,
  onChange,
  max = 5,
  size = "md",
  readOnly = false,
  label = "Rating",
  icon,
}: {
  value?: number;
  defaultValue?: number;
  onChange?: (value: number) => void;
  max?: number;
  size?: "sm" | "md" | "lg";
  readOnly?: boolean;
  label?: string;
  icon?: ReactNode;
}) {
  const [internal, setInternal] = useState(defaultValue);
  const [hover, setHover] = useState<number | null>(null);
  const current = value ?? internal;
  const shown = hover ?? current;
  const px = size === "sm" ? 16 : size === "lg" ? 24 : 20;

  function set(next: number) {
    if (readOnly) return;
    setInternal(next);
    onChange?.(next);
  }

  function onKeyDown(e: KeyboardEvent) {
    if (readOnly) return;
    if (e.key !== "ArrowLeft" && e.key !== "ArrowRight" && e.key !== "Home" && e.key !== "End") return;
    e.preventDefault();
    const nextScale =
      e.key === "Home" ? 1 : e.key === "End" ? max : Math.min(max, Math.max(1, current + (e.key === "ArrowRight" ? 1 : -1)));
    set(nextScale);
  }

  return (
    <span
      className={`pro-rating pro-rating--${size}`}
      role="radiogroup"
      aria-label={label}
      aria-readonly={readOnly || undefined}
      onMouseLeave={() => setHover(null)}
      onKeyDown={onKeyDown}
    >
      {Array.from({ length: max }, (_, i) => {
        const starValue = i + 1;
        const active = starValue <= shown;
        return (
          <button
            key={starValue}
            type="button"
            role="radio"
            aria-checked={current === starValue}
            aria-label={`${starValue} star${starValue === 1 ? "" : "s"}`}
            className="pro-rating__item"
            data-active={active || undefined}
            tabIndex={readOnly ? -1 : current === starValue || (current === 0 && starValue === 1) ? 0 : -1}
            disabled={readOnly}
            onMouseEnter={() => {
              if (!readOnly) setHover(starValue);
            }}
            onClick={() => set(starValue)}
          >
            <span className="pro-rating__icon">{icon === undefined ? <Star size={px} /> : icon}</span>
          </button>
        );
      })}
    </span>
  );
}

/** 文本微光：原文 45% + 高光副本，mask-clip:text 裁出 8ch 光带，2.5s ease 扫过。 */
export function ProTextShimmer({ children }: { children: ReactNode }) {
  const textId = useId();
  return (
    <span className="pro-shimmer" role="status">
      <span className="pro-shimmer__text" id={textId}>{children}</span>
      <span
        className="pro-shimmer__highlight"
        aria-hidden="true"
        inert
        style={{ "--_firefox-mask": `-moz-element(#${textId})` } as CSSProperties}
      >
        {children}
      </span>
    </span>
  );
}