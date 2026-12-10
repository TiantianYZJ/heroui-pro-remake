// HeroUI Pro 复刻 · Chat List View（2026-12-06）
// Storybook 实测：根宽由父级决定（默认 480 / 紧凑 280）；行 padding 12·16 / gap 12 /
// 底边 separator；16px 消息图标 muted；标题 14·20·500；预览 12·16 muted；
// 时间 11px muted / 左内距 8 / margin-left auto；悬停 soft 50%，选中主色 15%，选中悬停 20%。
import type { CSSProperties } from "react";

export interface ProChatSummary {
  id: string;
  title: string;
  preview?: string;
  time?: string;
}

const CHAT_ICON_PATH =
  "m4.843 10.944-.194 2.335a.204.204 0 0 0 .339.17l2.21-1.964.589.013L8 11.5c1.695 0 3.087-.44 4.02-1.177.89-.702 1.48-1.76 1.48-3.323s-.59-2.62-1.48-3.323C11.087 2.94 9.695 2.5 8 2.5s-3.087.44-4.02 1.177C3.09 4.38 2.5 5.437 2.5 7c0 1.648.656 2.742 1.648 3.448zm1.141 3.625 1.77-1.572Q7.875 13 8 13c3.866 0 7-2 7-6s-3.134-6-7-6-7 2-7 6c0 2.117.878 3.674 2.277 4.67l-.123 1.484a1.704 1.704 0 0 0 2.83 1.415";

export function ProChatListView({
  items,
  activeId = null,
  onSelect,
  compact = false,
  width = 480,
}: {
  items: ProChatSummary[];
  activeId?: string | null;
  onSelect?: (id: string) => void;
  compact?: boolean;
  width?: number;
}) {
  const style: CSSProperties = { width };
  return (
    <div
      className={`pro-chat-list${compact ? " pro-chat-list--compact" : ""}`}
      style={style}
      role="listbox"
      aria-label="Recent chats"
    >
      {items.map((item) => (
        <button
          key={item.id}
          type="button"
          role="option"
          aria-selected={item.id === activeId}
          aria-label={[item.title, item.preview].filter(Boolean).join(" ")}
          className="pro-chat-list__item"
          data-selected={item.id === activeId || undefined}
          onClick={() => onSelect?.(item.id)}
        >
          <span className="pro-chat-list__icon" aria-hidden="true">
            <svg viewBox="0 0 16 16" fill="none">
              <path fill="currentColor" fillRule="evenodd" d={CHAT_ICON_PATH} clipRule="evenodd" />
            </svg>
          </span>
          <span className="pro-chat-list__text">
            <span className="pro-chat-list__title">{item.title}</span>
            {item.preview && <span className="pro-chat-list__preview">{item.preview}</span>}
          </span>
          {item.time && <span className="pro-chat-list__meta">{item.time}</span>}
        </button>
      ))}
    </div>
  );
}