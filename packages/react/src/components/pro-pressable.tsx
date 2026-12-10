// HeroUI Pro 复刻 · Pressable Feedback（2026-12-06）
// 官方实测（pro-components-pressablefeedback--with-ripple）：
// - .pressable-feedback__ripple：absolute inset 0 / radius 继承 / overflow hidden
// - .pressable-feedback__ripple-surface：静息高度 0；按下时是一个 16×16 的圆，
//   150ms linear 从 scale(1) 放大到 scale(11.0114)，同时 opacity 150ms ease 过渡
//   （官方 getAnimations 实测：CSSTransition opacity 150ms ease + Animation 150ms linear）。
// - hover 高光（::before）与按住高光（::after）保留为附加层，不改变布局。
import { useState, type PointerEvent, type ReactNode } from "react";

export function ProPressable({
  children,
  variant = "primary",
  className = "",
  disabled = false,
  onPress,
}: {
  children: ReactNode;
  variant?: "primary" | "secondary" | "outline" | "ghost" | "danger";
  className?: string;
  disabled?: boolean;
  onPress?: () => void;
}) {
  const [hovered, setHovered] = useState(false);
  const [pressed, setPressed] = useState(false);
  const down = (event: PointerEvent<HTMLButtonElement>) => {
    setPressed(true);
    const box = event.currentTarget.getBoundingClientRect();
    event.currentTarget.style.setProperty("--pro-pressable-x", `${event.clientX - box.left}px`);
    event.currentTarget.style.setProperty("--pro-pressable-y", `${event.clientY - box.top}px`);
  };
  return (
    <button
      type="button"
      className={`pro-pressable pro-pressable--${variant}${hovered ? " pro-pressable--hovered" : ""}${pressed ? " pro-pressable--pressed" : ""} ${className}`.trim()}
      disabled={disabled}
      onPointerEnter={() => setHovered(true)}
      onPointerLeave={() => {
        setHovered(false);
        setPressed(false);
      }}
      onPointerDown={down}
      onPointerUp={() => setPressed(false)}
      onPointerCancel={() => setPressed(false)}
      onKeyDown={(e) => {
        if (e.key === " " || e.key === "Enter") setPressed(true);
      }}
      onKeyUp={() => setPressed(false)}
      onClick={onPress}
    >
      <span className="pro-pressable__label">{children}</span>
      <span className="pro-pressable__ripple" aria-hidden="true">
        <span className="pro-pressable__surface" />
      </span>
    </button>
  );
}
