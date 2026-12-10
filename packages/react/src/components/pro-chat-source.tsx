// HeroUI Pro 复刻 · Chat Source（2026-12-05）
// Storybook 计算样式：24 高胶囊 / padding 0 8 0 4 / gap 4 / 12px 文本 / 软底 + 发丝边。
// 独立重写：URL 与文档两种来源；URL 默认用地球图标，也可传 favicon。
import { Globe } from "@gravity-ui/icons";

function DocumentGlyph() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden="true" className="pro-chat-source__icon">
      <path
        clipRule="evenodd"
        d="M5 13.5h6a1.5 1.5 0 0 0 1.5-1.5V7.243a1.5 1.5 0 0 0-.44-1.061L8.819 2.939a1.5 1.5 0 0 0-1.06-.439H5A1.5 1.5 0 0 0 3.5 4v8A1.5 1.5 0 0 0 5 13.5m9-6.257a3 3 0 0 0-.879-2.122L9.88 1.88A3 3 0 0 0 7.757 1H5a3 3 0 0 0-3 3v8a3 3 0 0 0 3 3h6a3 3 0 0 0 3-3zM5 8.25a.75.75 0 0 1 .75-.75h4.5a.75.75 0 0 1 0 1.5h-4.5A.75.75 0 0 1 5 8.25m.75 2.25a.75.75 0 0 0 0 1.5h2.5a.75.75 0 0 0 0-1.5z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

export function ProChatSource({
  title,
  type = "document",
  href,
  iconUrl,
}: {
  title: string;
  type?: "url" | "document";
  href?: string;
  iconUrl?: string;
}) {
  const icon =
    type === "document" ? (
      <DocumentGlyph />
    ) : iconUrl !== undefined ? (
      <img className="pro-chat-source__icon" src={iconUrl} alt="" width={16} height={16} />
    ) : (
      <Globe width={16} height={16} className="pro-chat-source__icon" aria-hidden="true" />
    );
  const hostname = (() => {
    if (href === undefined) return "";
    try {
      return new URL(href).hostname;
    } catch {
      return "";
    }
  })();
  const body = (
    <>
      {icon}
      <span className="pro-chat-source__title">{title}</span>
    </>
  );
  return (
    <span className="pro-chat-source" data-type={type}>
      {href === undefined ? (
        <span className="pro-chat-source__trigger">{body}</span>
      ) : (
        <a className="pro-chat-source__trigger" href={href} target="_blank" rel="noopener noreferrer">
          {body}
        </a>
      )}
      {href !== undefined && (
        <span className="pro-chat-source__preview" role="tooltip">
          <span className="pro-chat-source__preview-title">{title}</span>
          {hostname !== "" && <span className="pro-chat-source__preview-host">{hostname}</span>}
          <span className="pro-chat-source__preview-url">{href}</span>
        </span>
      )}
    </span>
  );
}
