// HeroUI Pro 复刻 · Chat Conversation（2026-12-06）
// Storybook 实测：滚动区默认 520 高 / overflow-y auto；内容 max-width 714 / padding 32·16 / gap 32；
// 上下 32px mask 渐隐（右侧额外留 10px 给滚动条）；回底按钮 32×32 / radius 24 / surface 底 +
// 三层表面阴影，sticky bottom 16，滚离底部时出现，带 Tooltip「Scroll to bottom」。
import { useEffect, useRef, useState, type ReactNode } from "react";
import { ChevronDown } from "@gravity-ui/icons";
import { Tooltip } from "@heroui/react";

export function ProChatConversation({
  children,
  height = 520,
}: {
  children: ReactNode;
  height?: number;
}) {
  const rootRef = useRef<HTMLDivElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const pinned = useRef(true);
  const [atBottom, setAtBottom] = useState(true);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    root.scrollTop = root.scrollHeight;

    const onScroll = () => {
      const bottom = root.scrollHeight - root.scrollTop - root.clientHeight < 8;
      pinned.current = bottom;
      setAtBottom(bottom);
    };
    root.addEventListener("scroll", onScroll, { passive: true });

    const resize = new ResizeObserver(() => {
      if (pinned.current) root.scrollTop = root.scrollHeight;
    });
    if (contentRef.current) resize.observe(contentRef.current);

    return () => {
      root.removeEventListener("scroll", onScroll);
      resize.disconnect();
    };
  }, []);

  function scrollToBottom() {
    const root = rootRef.current;
    if (!root) return;
    pinned.current = true;
    root.scrollTo({ top: root.scrollHeight, behavior: "smooth" });
  }

  return (
    <div
      className="pro-chat-conversation"
      ref={rootRef}
      style={{ height }}
      role="log"
      aria-label="Conversation"
      tabIndex={-1}
      data-at-bottom={atBottom || undefined}
    >
      <div className="pro-chat-conversation__content" ref={contentRef}>
        {children}
      </div>
      <div className="pro-chat-conversation__scroll-button-container" data-state={atBottom ? "hidden" : "visible"}>
        <Tooltip delay={0} closeDelay={0}>
          <Tooltip.Trigger>
            <button
              type="button"
              className="pro-chat-conversation__scroll-button"
              aria-label="Scroll to bottom"
              onClick={scrollToBottom}
            >
              <ChevronDown width={16} height={16} aria-hidden="true" />
            </button>
          </Tooltip.Trigger>
          <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
            Scroll to bottom
          </Tooltip.Content>
        </Tooltip>
      </div>
    </div>
  );
}