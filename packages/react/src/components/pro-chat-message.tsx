// HeroUI Pro 复刻 · Chat Message（2026-12-06）
// Storybook：user 行右对齐，气泡 padding 8·16 / radius 16 / soft 底 / 14·1.5；
// assistant 行 gap 12 / padding 8·0，32 头像，body gap 8，正文 14·1.6，操作条 32。
import type { ReactNode } from "react";

export function ProChatMessage({
  role,
  children,
  avatar = "AI",
  actions,
}: {
  role: "user" | "assistant";
  children: ReactNode;
  avatar?: string;
  actions?: ReactNode;
}) {
  if (role === "user") {
    return (
      <div className="pro-chat-message pro-chat-message--user">
        <div className="pro-chat-message__bubble">{children}</div>
      </div>
    );
  }
  return (
    <div className="pro-chat-message pro-chat-message--assistant">
      <span className="pro-chat-message__avatar" aria-hidden="true">{avatar}</span>
      <div className="pro-chat-message__body">
        <div className="pro-chat-message__content">{children}</div>
        {actions !== undefined && <div className="pro-chat-message__actions">{actions}</div>}
      </div>
    </div>
  );
}