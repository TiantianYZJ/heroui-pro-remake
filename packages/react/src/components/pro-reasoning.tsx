// HeroUI Pro 复刻 · Reasoning（2026-12-05）
// Storybook 计算样式：触发行 min 32 高 / padding 0 8 / gap 8 / 14·500 muted / radius 10；
// streaming 前缀 16×16 九宫格 loader + 微光标签；内容 14/1.5 muted，高度 200ms 展开。
import { useState, type CSSProperties, type ReactNode } from "react";
import { ProTextShimmer } from "./pro-rating";

function GridLoader() {
  const cells: Array<{ x: number; y: number; i: number; o: number }> = [
    { x: 0, y: 0, i: 0, o: 1 },
    { x: 6, y: 0, i: 1, o: 0.85 },
    { x: 12, y: 0, i: 2, o: 0.55 },
    { x: 0, y: 6, i: 1, o: 0.85 },
    { x: 6, y: 6, i: 2, o: 0.55 },
    { x: 12, y: 6, i: 3, o: 0.3 },
    { x: 0, y: 12, i: 2, o: 0.55 },
    { x: 6, y: 12, i: 3, o: 0.3 },
    { x: 12, y: 12, i: 4, o: 0.15 },
  ];
  return (
    <span className="pro-grid-loader" aria-hidden="true">
      <svg viewBox="0 0 16 16" width={16} height={16}>
        {cells.map((cell, n) => (
          <rect
            key={n}
            className="pro-grid-loader__cell"
            x={cell.x}
            y={cell.y}
            width={4}
            height={4}
            opacity={cell.o}
            style={{ "--i": cell.i } as CSSProperties}
          />
        ))}
      </svg>
    </span>
  );
}

function ChevronDown() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden="true" className="pro-reasoning__indicator">
      <path
        clipRule="evenodd"
        d="M2.97 5.47a.75.75 0 0 1 1.06 0L8 9.44l3.97-3.97a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 0 1 0-1.06"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

export function ProReasoning({
  status = "done",
  label,
  text,
  defaultOpen = false,
}: {
  status?: "streaming" | "done" | "stopped" | "error";
  label?: ReactNode;
  text: ReactNode;
  defaultOpen?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const streaming = status === "streaming";
  const fallback =
    status === "streaming"
      ? "正在思考"
      : status === "stopped"
        ? "已停止思考"
        : status === "error"
          ? "没能完成思考"
          : "已思考";
  const labelNode = label ?? fallback;
  return (
    <div className="pro-reasoning" data-status={status}>
      <button
        type="button"
        className="pro-reasoning__trigger"
        aria-expanded={open}
        onClick={() => setOpen((v) => !v)}
      >
        {streaming && <GridLoader />}
        <span className="pro-reasoning__label">
          {streaming ? <ProTextShimmer>{labelNode}</ProTextShimmer> : labelNode}
        </span>
        <ChevronDown />
      </button>
      <div className="pro-reasoning__panel" data-open={open || undefined}>
        <div className="pro-reasoning__panel-inner">
          <p className="pro-reasoning__text">{text}</p>
        </div>
      </div>
    </div>
  );
}
