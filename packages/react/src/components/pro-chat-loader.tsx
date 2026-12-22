// HeroUI Pro 复刻 · Chat Loader（2026-12-05，2026-12-22 按官方 spinner 校准）
// Storybook 计算样式：dots 6px / gap 4 / 1.2s bounce（-0.24/-0.12/0 延迟）；
// pulse 8px / 1.4s；skeleton = 32 头像 + 3 条 12 高圆角条（间距 8）。
// spinner 官方实测（2026-12-22）：外框 24×24、内层 24×24 旋转，0.75s linear infinite，
// transform-origin 12px 12px（正中心）；图标为双弧线性渐变（前弧 1→0.55，尾弧 0→0.55）。
import { useId, type ReactNode } from "react";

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
  const uid = useId().replace(/[^a-zA-Z0-9_-]/g, "");
  const headId = `pro-spinner-head-${uid}`;
  const tailId = `pro-spinner-tail-${uid}`;
  return (
    <span className="pro-chat-loader__spinner" role="status" aria-label="正在加载">
      <span className="pro-chat-loader__spinner-rotor" aria-hidden="true">
        <svg viewBox="0 0 24 24" width={24} height={24} fill="none" aria-hidden="true">
          <defs>
            <linearGradient id={headId} x1="50%" x2="50%" y1="5.271%" y2="91.793%">
              <stop offset="0%" stopColor="currentColor" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.55" />
            </linearGradient>
            <linearGradient id={tailId} x1="50%" x2="50%" y1="15.24%" y2="87.15%">
              <stop offset="0%" stopColor="currentColor" stopOpacity="0" />
              <stop offset="100%" stopColor="currentColor" stopOpacity="0.55" />
            </linearGradient>
          </defs>
          <g fill="none">
            <path
              d="M8.749.021a1.5 1.5 0 0 1 .497 2.958A7.5 7.5 0 0 0 3 10.375a7.5 7.5 0 0 0 7.5 7.5v3c-5.799 0-10.5-4.7-10.5-10.5C0 5.23 3.726.865 8.749.021"
              fill={`url(#${headId})`}
              transform="translate(1.5 1.625)"
            />
            <path
              d="M15.392 2.673a1.5 1.5 0 0 1 2.119-.115A10.48 10.48 0 0 1 21 10.375c0 5.8-4.701 10.5-10.5 10.5v-3a7.5 7.5 0 0 0 5.007-13.084a1.5 1.5 0 0 1-.115-2.118"
              fill={`url(#${tailId})`}
              transform="translate(1.5 1.625)"
            />
          </g>
        </svg>
      </span>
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
