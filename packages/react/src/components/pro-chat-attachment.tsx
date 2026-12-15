// HeroUI Pro 复刻 · Chat Attachment（2026-12-06 按官方 Storybook 实测校准）
// Storybook 实测（iframe.html + 计算样式）：
// - 文件卡：高 64 / padding 0 12 / gap 10 / radius 12 / 发丝边 / 透明底 / max-width 256；
//   图标 20 muted、名称 14·500、大小 12 muted；卡片本身 hover 不变
// - 输入框里的附件是紧凑方块：图片 = 64×64 预览块（发丝边 + radius 12），
//   文档 = 76×64「图标 + 删除钮」，不显示名称与大小
// - 删除钮：文档卡内 20×20、radius 12、透明底、muted，hover 变深；
//   图片卡上的删除钮 12×12（图标 8）悬浮在右上 7·7，hover 卡片才淡入（.15s）
// - 图片卡的名称信息层：底部向上渐变（黑 75% → 透明）、padding 20·6·4、名称 12·500 白，hover 才出现
import { File, FileCode, FileText, Xmark } from "@gravity-ui/icons";
import { Tooltip } from "@heroui/react";
import { AppTooltip } from "./AppTooltip";

function iconFor(name: string) {
  const ext = name.split(".").pop()?.toLowerCase() ?? "";
  if (["ts", "tsx", "js", "jsx", "json", "css", "html"].includes(ext)) return <FileCode width={20} height={20} />;
  if (["pdf", "txt", "md", "doc", "docx"].includes(ext)) return <FileText width={20} height={20} />;
  return <File width={20} height={20} />;
}

function RemoveButton({
  name,
  onRemove,
  floating = false,
}: {
  name: string;
  onRemove: () => void;
  /** 图片卡上的悬浮小钮（12×12，图标 8） */
  floating?: boolean;
}) {
  return (
    <Tooltip delay={0} closeDelay={0}>
      <Tooltip.Trigger>
        <button
          type="button"
          className={`pro-chat-attachment__remove${floating ? " pro-chat-attachment__remove--floating" : ""}`}
          aria-label={`移除 ${name}`}
          onClick={onRemove}
        >
          <Xmark width={floating ? 8 : 12} height={floating ? 8 : 12} />
        </button>
      </Tooltip.Trigger>
      <Tooltip.Content placement="top" className="pro-tooltip">
        移除附件
      </Tooltip.Content>
    </Tooltip>
  );
}

export function ProChatAttachment({
  name,
  size,
  variant = "file",
  src,
  onRemove,
  compact = false,
}: {
  name: string;
  size: string;
  variant?: "file" | "media";
  src?: string;
  onRemove?: () => void;
  /** 输入框里的文档附件：只留图标与删除钮，不显示名称和大小 */
  compact?: boolean;
}) {
  if (variant === "media") {
    return (
      <div className="pro-chat-attachment pro-chat-attachment--media" data-variant="media">
        {src !== undefined ? (
          <img className="pro-chat-attachment__image" src={src} alt={name} />
        ) : (
          <span className="pro-chat-attachment__image pro-chat-attachment__image--empty" aria-hidden="true" />
        )}
        <div className="pro-chat-attachment__overlay">
          <span className="pro-chat-attachment__media-name">{name}</span>
        </div>
        {onRemove !== undefined && <RemoveButton name={name} onRemove={onRemove} floating />}
      </div>
    );
  }
  return (
    <div
      className={`pro-chat-attachment${compact ? " pro-chat-attachment--compact" : ""}`}
      data-variant="file"
    >
      <span className="pro-chat-attachment__icon" aria-hidden="true">{iconFor(name)}</span>
      {!compact && (
        <span className="pro-chat-attachment__info">
          <AppTooltip content={name}>
            <span className="pro-chat-attachment__name">{name}</span>
          </AppTooltip>
          <span className="pro-chat-attachment__size">{size}</span>
        </span>
      )}
      {onRemove !== undefined && <RemoveButton name={name} onRemove={onRemove} />}
    </div>
  );
}
