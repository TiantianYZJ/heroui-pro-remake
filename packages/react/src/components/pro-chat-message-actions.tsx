// HeroUI Pro 复刻 · Chat Message Actions（2026-12-05）
// Storybook 计算样式：操作行 32 高；按钮 32×32 / 16px 图标 / 圆钮 ghost / 默认 muted。
import { ArrowRotateRight, Copy, Ellipsis, ThumbsDown, ThumbsUp } from "@gravity-ui/icons";
import { Tooltip } from "@heroui/react";

export function ProChatMessageActions({
  feedback = null,
  onCopy,
  onFeedback,
  onRegenerate,
  onMore,
  showMore = true,
}: {
  feedback?: "up" | "down" | null;
  onCopy?: () => void;
  onFeedback?: (value: "up" | "down") => void;
  onRegenerate?: () => void;
  onMore?: () => void;
  showMore?: boolean;
}) {
  const items = [
    { key: "copy", label: "复制", icon: <Copy width={16} height={16} />, onClick: onCopy },
    { key: "up", label: "有帮助", icon: <ThumbsUp width={16} height={16} />, onClick: () => onFeedback?.("up"), active: feedback === "up" },
    { key: "down", label: "没帮助", icon: <ThumbsDown width={16} height={16} />, onClick: () => onFeedback?.("down"), active: feedback === "down" },
    { key: "retry", label: "重新生成", icon: <ArrowRotateRight width={16} height={16} />, onClick: onRegenerate },
    ...(showMore ? [{ key: "more", label: "更多操作", icon: <Ellipsis width={16} height={16} />, onClick: onMore }] : []),
  ];
  return (
    <div className="pro-chat-actions" role="toolbar" aria-label="消息操作">
      {items.map((item) => (
        <Tooltip key={item.key} delay={0} closeDelay={0}>
          <Tooltip.Trigger>
            <button
              type="button"
              className="pro-chat-actions__button"
              aria-label={item.label}
              data-active={item.active || undefined}
              onClick={item.onClick}
            >
              {item.icon}
            </button>
          </Tooltip.Trigger>
          <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
            {item.label}
          </Tooltip.Content>
        </Tooltip>
      ))}
    </div>
  );
}
