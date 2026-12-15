// 高密度热力图 / 心跳条专用 Tooltip（2026-12-15，#25）：
// 容器级指针委托 + 单个 HeroUI Tooltip（悬停时才挂载），不为每个格子建 Trigger。
// - 通过 `data-tip-key` 识别格子；只有换格才 setState，扫动时不重渲染整个网格。
// - 锚点跟随当前格中心；Content 以 key 重挂让 RAC 重新计算落点。
// - 样式去掉入场动画，扫过时立即出现/切换（delay=0、closeDelay=0）。
import {
  useRef,
  useState,
  type CSSProperties,
  type PointerEvent,
  type ReactNode,
} from "react";
import { Tooltip } from "@heroui/react";

type Placement = "top" | "bottom" | "left" | "right" | "top start" | "top end" | "bottom start" | "bottom end" | "left top" | "left bottom" | "right top" | "right bottom";

interface TipState {
  key: string;
  content: ReactNode;
  left: number;
  top: number;
  width: number;
  height: number;
}

export interface DenseTooltipProps {
  as?: "div" | "span";
  className?: string;
  style?: CSSProperties;
  role?: string;
  ariaLabel?: string;
  children: ReactNode;
  /** 根据带 data-tip-key 的元素返回提示内容；返回 null 则忽略该格 */
  contentOf: (cell: HTMLElement) => ReactNode | null;
  placement?: Placement;
  offset?: number;
}

export function DenseTooltip({
  as = "div",
  className,
  style,
  role,
  ariaLabel,
  children,
  contentOf,
  placement = "top",
  offset = 8,
}: DenseTooltipProps) {
  const hostRef = useRef<HTMLDivElement | HTMLSpanElement | null>(null);
  const lastKeyRef = useRef<string | null>(null);
  const [tip, setTip] = useState<TipState | null>(null);

  function clear() {
    lastKeyRef.current = null;
    setTip(null);
  }

  function handleMove(event: PointerEvent<HTMLElement>) {
    if (event.pointerType === "touch") return;
    const target = event.target as HTMLElement | null;
    const cell = target?.closest<HTMLElement>("[data-tip-key]");
    if (!cell) return;
    const key = cell.dataset.tipKey ?? "";
    if (key === "" || key === lastKeyRef.current) return;
    const content = contentOf(cell);
    if (content === null || content === undefined) return;
    const host = hostRef.current;
    if (!host) return;
    const hostRect = host.getBoundingClientRect();
    const rect = cell.getBoundingClientRect();
    lastKeyRef.current = key;
    setTip({
      key,
      content,
      left: rect.left - hostRect.left + rect.width / 2,
      top: rect.top - hostRect.top + rect.height / 2,
      width: rect.width,
      height: rect.height,
    });
  }

  const Tag = as;
  const anchorStyle: CSSProperties = tip
    ? {
        position: "absolute",
        left: tip.left,
        top: tip.top,
        width: 1,
        height: 1,
        pointerEvents: "none",
        opacity: 0,
        transform: "translate(-50%, -50%)",
      }
    : {};

  return (
    <Tag
      // React 19: ref 类型随 Tag 变化，统一按 HTMLElement 处理
      ref={hostRef as never}
      className={className}
      style={{ position: "relative", ...style }}
      role={role}
      aria-label={ariaLabel}
      onPointerMove={handleMove}
      onPointerLeave={clear}
      onPointerCancel={clear}
    >
      {children}
      {tip !== null && (
        <Tooltip
          delay={0}
          closeDelay={0}
          isOpen
          shouldSkipAnimation
          onOpenChange={(open) => {
            if (!open) clear();
          }}
        >
          <Tooltip.Trigger className="pointer-tip-anchor" style={anchorStyle} aria-hidden="true" tabIndex={-1} />
          <Tooltip.Content
            key={tip.key}
            placement={placement}
            offset={offset}
            className="pointer-tip-content"
          >
            {tip.content}
          </Tooltip.Content>
        </Tooltip>
      )}
    </Tag>
  );
}
