// HeroUI Pro 复刻 · Emoji Reaction Button（2026-12-05）
// Storybook 计算样式：胶囊（sm 21 / md 23 / lg 29 高），padding 4·6（lg 6·10），gap 6，
// 选中 = accent 10% 底 + 30% 描边；未选中 = 浅灰底。独立重写：aria-pressed 切换、只读、禁用。
import type { ReactNode } from "react";

export function ProEmojiReaction({
  emoji,
  count,
  selected = false,
  onChange,
  size = "md",
  disabled = false,
  readOnly = false,
  label,
}: {
  emoji: ReactNode;
  count?: number;
  selected?: boolean;
  onChange?: (selected: boolean) => void;
  size?: "sm" | "md" | "lg";
  disabled?: boolean;
  readOnly?: boolean;
  label?: string;
}) {
  const locked = disabled || readOnly;
  return (
    <button
      type="button"
      className={`pro-emoji-reaction pro-emoji-reaction--${size}`}
      data-selected={selected || undefined}
      aria-pressed={selected}
      aria-label={label ?? (typeof emoji === "string" ? emoji : "表情回应")}
      disabled={disabled}
      aria-disabled={readOnly || undefined}
      onClick={() => {
        if (locked) return;
        onChange?.(!selected);
      }}
    >
      <span className="pro-emoji-reaction__emoji" aria-hidden="true">{emoji}</span>
      {count !== undefined && <span className="pro-emoji-reaction__count">{count}</span>}
    </button>
  );
}
