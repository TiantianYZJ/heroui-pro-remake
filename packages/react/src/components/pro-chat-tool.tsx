// HeroUI Pro 复刻 · Chat Tool（2026-12-05）
// Storybook 计算样式：整行触发 36 高 / padding 8·12 / gap 8 / 12px 文本；
// 外框 12 圆角 + 发丝边 + overflow hidden；展开后代码块 12 圆角、11px 等宽、padding 6·10。
import { useState } from "react";
import { ProCodeText } from "./pro-code-block";

function StatusIcon({ status }: { status: "running" | "complete" | "failed" }) {
  if (status === "running") {
    return (
      <span className="pro-chat-tool__status" data-status="running" aria-hidden="true">
        <svg width={14} height={14} viewBox="0 0 16 16" fill="none">
          <circle cx="8" cy="8" r="6" stroke="currentColor" strokeOpacity="0.25" strokeWidth="1.6" />
          <path d="M14 8a6 6 0 0 0-6-6" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" />
        </svg>
      </span>
    );
  }
  if (status === "failed") {
    return (
      <span className="pro-chat-tool__status" data-status="failed" aria-hidden="true">
        <svg width={14} height={14} viewBox="0 0 16 16" fill="none">
          <path
            clipRule="evenodd"
            d="M8 1.5a6.5 6.5 0 1 1 0 13 6.5 6.5 0 0 1 0-13M8 5a.75.75 0 0 1 .75.75v3a.75.75 0 0 1-1.5 0v-3A.75.75 0 0 1 8 5m0 8a1 1 0 1 0 0-2 1 1 0 0 0 0 2"
            fill="currentColor"
            fillRule="evenodd"
          />
        </svg>
      </span>
    );
  }
  return (
    <span className="pro-chat-tool__status" data-status="complete" aria-hidden="true">
      <svg width={14} height={14} viewBox="0 0 16 16" fill="none">
        <path
          clipRule="evenodd"
          d="M13.5 8a5.5 5.5 0 1 1-11 0 5.5 5.5 0 0 1 11 0M15 8A7 7 0 1 1 1 8a7 7 0 0 1 14 0m-3.9-1.55a.75.75 0 1 0-1.2-.9L7.419 8.858 6.03 7.47a.75.75 0 0 0-1.06 1.06l2 2a.75.75 0 0 0 1.13-.08z"
          fill="currentColor"
          fillRule="evenodd"
        />
      </svg>
    </span>
  );
}

function Chevron() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden="true" className="pro-chat-tool__indicator">
      <path
        clipRule="evenodd"
        d="M2.97 5.47a.75.75 0 0 1 1.06 0L8 9.44l3.97-3.97a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 0 1 0-1.06"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

function CodeBlock({ code }: { code: string }) {
  return (
    <div className="pro-chat-tool__code">
      <ProCodeText code={code} language="json" fontSize={11} lineHeight={1.5} />
    </div>
  );
}

const STATUS_TEXT = {
  running: "正在使用工具：",
  complete: "已使用工具：",
  failed: "工具调用失败：",
} as const;

export function ProChatTool({
  name,
  status = "complete",
  args,
  result,
  defaultOpen = false,
}: {
  name: string;
  status?: "running" | "complete" | "failed";
  args?: unknown;
  result?: unknown;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const hasArgs = args !== undefined;
  const hasResult = result !== undefined;
  const expandable = hasArgs || hasResult;
  return (
    <div className="pro-chat-tool" data-status={status}>
      <button
        type="button"
        className="pro-chat-tool__trigger"
        aria-expanded={expandable ? open : undefined}
        onClick={() => {
          if (expandable) setOpen((v) => !v);
        }}
      >
        <span className="pro-chat-tool__trigger-label">
          <StatusIcon status={status} />
          <span>
            {STATUS_TEXT[status]}
            <span className="pro-chat-tool__name">{name}</span>
          </span>
        </span>
        {expandable && <Chevron />}
      </button>
      {expandable && (
        <div className="pro-chat-tool__panel" data-open={open || undefined}>
          <div className="pro-chat-tool__panel-inner">
            <div className="pro-chat-tool__content">
              {hasArgs && (
                <div className="pro-chat-tool__section">
                  <span className="pro-chat-tool__section-title">参数</span>
                  <CodeBlock code={JSON.stringify(args, null, 2)} />
                </div>
              )}
              {hasResult && (
                <div className="pro-chat-tool__section">
                  <span className="pro-chat-tool__section-title">结果</span>
                  <CodeBlock code={typeof result === "string" ? result : JSON.stringify(result, null, 2)} />
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
