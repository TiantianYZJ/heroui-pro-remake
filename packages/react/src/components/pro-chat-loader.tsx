// HeroUI Pro 复刻 · Chat Loader（2026-12-05）
// Storybook 计算样式：dots 6px / gap 4 / 1.2s bounce（-0.24/-0.12/0 延迟）；
// pulse 8px / 1.4s；spinner 24px；skeleton = 32 头像 + 3 条 12 高圆角条（间距 8）。
import type { ReactNode } from "react";

function Dots() {
  return (
    <span className="pro-chat-loader__dots" role="status" aria-label="正在加载">
      <span className="pro-chat-loader__dot" />
      <span className="pro-chat-loader__dot" />
      <span className="pro-chat-loader__dot" />
    </span>
  );
}

function Pulse() {
  return <span className="pro-chat-loader__pulse" role="status" aria-label="正在加载" />;
}

function Spinner() {
  return (
    <span className="pro-chat-loader__spinner" role="status" aria-label="正在加载">
      <svg viewBox="0 0 24 24" width={24} height={24} fill="none" aria-hidden="true">
        <circle cx="12" cy="12" r="9" stroke="currentColor" strokeOpacity="0.2" strokeWidth="2.5" />
        <path d="M21 12a9 9 0 0 0-9-9" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    </span>
  );
}

function Skeleton({ lines }: { lines: number }) {
  const widths = ["100%", "85%", "62%", "78%"];
  return (
    <div className="pro-chat-loader__skeleton" aria-busy="true" aria-label="正在生成回复">
      <span className="pro-chat-loader__skeleton-avatar" aria-hidden="true" />
      <span className="pro-chat-loader__skeleton-body" aria-hidden="true">
        {Array.from({ length: lines }, (_, i) => (
          <span key={i} className="pro-chat-loader__skeleton-line" style={{ width: widths[i % widths.length] }} />
        ))}
      </span>
    </div>
  );
}

export function ProChatLoader({
  variant = "dots",
  lines = 3,
  label,
}: {
  variant?: "dots" | "pulse" | "spinner" | "skeleton";
  lines?: number;
  label?: ReactNode;
}) {
  const visual =
    variant === "pulse" ? <Pulse /> : variant === "spinner" ? <Spinner /> : variant === "skeleton" ? <Skeleton lines={lines} /> : <Dots />;
  if (label === undefined) return visual;
  return (
    <span className="pro-chat-loader">
      {visual}
      <span className="pro-chat-loader__label">{label}</span>
    </span>
  );
}
