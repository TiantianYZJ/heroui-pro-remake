// HeroUI Pro 复刻 · Prompt Suggestion（2026-12-05）
// Storybook 计算样式：容器 max 714 / 标题 24·600 / 说明 14 muted / 组间距 32；
// 建议项 2 列、gap 8、padding 12·16、radius 16、描边、14/1.375、右侧 16 箭头。
import type { ReactNode } from "react";

function ArrowGlyph() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden="true" className="pro-prompt-suggestion__arrow">
      <path
        clipRule="evenodd"
        d="M5.47 13.03a.75.75 0 0 1 0-1.06L9.44 8 5.47 4.03a.75.75 0 0 1 1.06-1.06l4.5 4.5a.75.75 0 0 1 0 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

export function ProPromptSuggestion({
  title = "想先做点什么？",
  description,
  items,
  onSelect,
}: {
  title?: ReactNode;
  description?: ReactNode;
  items: string[];
  onSelect?: (item: string) => void;
}) {
  return (
    <div className="pro-prompt-suggestion">
      <div className="pro-prompt-suggestion__header">
        <h2 className="pro-prompt-suggestion__title">{title}</h2>
        {description !== undefined && <p className="pro-prompt-suggestion__desc">{description}</p>}
      </div>
      <div className="pro-prompt-suggestion__items">
        {items.map((item) => (
          <button
            key={item}
            type="button"
            className="pro-prompt-suggestion__item"
            onClick={() => onSelect?.(item)}
          >
            <span className="pro-prompt-suggestion__label">{item}</span>
            <ArrowGlyph />
          </button>
        ))}
      </div>
    </div>
  );
}
