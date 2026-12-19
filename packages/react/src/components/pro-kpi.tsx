// HeroUI Pro 复刻 · KPI 家族（2026-12-04）
// 依据公开 Storybook 的真实 DOM 与计算样式独立重写，不复制 Pro 源码/样式：
// - 卡片：padding 16 / gap 12 / radius 16 / 软阴影
// - 标题 14·500 muted；数值 24·600；趋势 chip 20 高、12·500
// - 底部图表 80 高，渐变面积、入场裁切动画
// - 字体：Pro 使用系统 UI 字体栈（与本站一致）
import { Children, Fragment, useEffect, useId, useRef, useState, type CSSProperties, type PointerEvent as ReactPointerEvent, type ReactNode } from "react";
import { Tooltip } from "@heroui/react";

export type ProTone = "success" | "danger" | "warning" | "primary" | "neutral";

const TONE_VAR: Record<ProTone, string> = {
  success: "var(--pro-success)",
  danger: "var(--pro-danger)",
  warning: "var(--pro-warning)",
  primary: "var(--pro-primary)",
  neutral: "var(--pro-muted)",
};

export function ProTrendChip({
  value,
  direction = "up",
  tone,
  size = "sm",
}: {
  value: ReactNode;
  direction?: "up" | "down" | "neutral";
  tone?: ProTone;
  size?: "sm" | "md" | "lg";
}) {
  const resolved: ProTone =
    tone ?? (direction === "up" ? "success" : direction === "down" ? "danger" : "neutral");
  // 官方实测指示器尺寸：sm 12 / md 14 / lg 16
  const iconPx = size === "lg" ? 16 : size === "md" ? 14 : 12;
  return (
    <span
      className={`pro-trend-chip pro-trend-chip--${size}`}
      data-tone={resolved}
      data-direction={direction}
    >
      {direction === "up" && (
        <svg viewBox="0 0 24 24" width={iconPx} height={iconPx} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 19V5m-5 5 5-5 5 5" />
        </svg>
      )}
      {direction === "down" && (
        <svg viewBox="0 0 24 24" width={iconPx} height={iconPx} fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
          <path d="M12 5v14m5-5-5 5-5-5" />
        </svg>
      )}
      <span>{value}</span>
    </span>
  );
}

/** Intl 数字显示；挂载/数值变化时做 600ms 数字滚动（Pro 用 Number Flow）。 */
export function ProNumberValue({
  value,
  locale = "zh-CN",
  currency,
  percent = false,
  compact = false,
  animate = true,
  prefix,
  suffix,
  className,
}: {
  value: number | string;
  locale?: string;
  currency?: string;
  percent?: boolean;
  compact?: boolean;
  animate?: boolean;
  prefix?: ReactNode;
  suffix?: ReactNode;
  className?: string;
}) {
  const numeric = typeof value === "number" ? value : null;
  const [shown, setShown] = useState<number>(animate && numeric !== null ? 0 : (numeric ?? 0));
  const current = useRef<number>(animate && numeric !== null ? 0 : (numeric ?? 0));

  useEffect(() => {
    if (!animate || numeric === null) return;
    const from = current.current;
    const start = performance.now();
    let raf = 0;
    const tick = (now: number) => {
      const p = Math.min(1, (now - start) / 600);
      const eased = 1 - Math.pow(1 - p, 3);
      const next = from + (numeric - from) * eased;
      current.current = next;
      setShown(next);
      if (p < 1) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [numeric, animate]);

  let text: string;
  if (numeric === null) {
    text = String(value);
  } else {
    text = new Intl.NumberFormat(locale, {
      style: percent ? "percent" : currency !== undefined ? "currency" : "decimal",
      currency,
      notation: compact ? "compact" : "standard",
      maximumFractionDigits: currency !== undefined ? 2 : 1,
      minimumFractionDigits: 0,
    }).format(animate ? shown : numeric);
  }
  return (
    <span className={className === undefined ? "pro-number" : `pro-number ${className}`}>
      {prefix !== undefined && <span className="pro-number__prefix">{prefix}</span>}
      <span className="pro-number__value">{text}</span>
      {suffix !== undefined && <span className="pro-number__suffix">{suffix}</span>}
    </span>
  );
}

function smoothPath(data: number[], width: number, height: number): string {
  if (data.length === 0) return "";
  if (data.length === 1) return `M 0 ${height / 2} L ${width} ${height / 2}`;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 3;
  const pts = data.map((v, i) => ({
    x: (i / (data.length - 1)) * width,
    y: pad + (1 - (v - min) / range) * (height - pad * 2),
  }));
  let d = `M ${pts[0].x} ${pts[0].y}`;
  for (let i = 0; i < pts.length - 1; i += 1) {
    const p0 = pts[i - 1] ?? pts[i];
    const p1 = pts[i];
    const p2 = pts[i + 1];
    const p3 = pts[i + 2] ?? p2;
    const c1x = p1.x + (p2.x - p0.x) / 6;
    const c1y = p1.y + (p2.y - p0.y) / 6;
    const c2x = p2.x - (p3.x - p1.x) / 6;
    const c2y = p2.y - (p3.y - p1.y) / 6;
    d += ` C ${c1x} ${c1y}, ${c2x} ${c2y}, ${p2.x} ${p2.y}`;
  }
  return d;
}

function ProSparkline({ data, tone }: { data: number[]; tone: ProTone }) {
  const id = useId().replace(/:/g, "");
  const [active, setActive] = useState<{ index: number; x: number; y: number } | null>(null);
  const line = smoothPath(data, 100, 30);
  const area = `${line} L 100 30 L 0 30 Z`;
  const min = Math.min(...data);
  const max = Math.max(...data);
  const range = max - min || 1;
  const pad = 3;

  function onPointerMove(event: ReactPointerEvent<HTMLDivElement>) {
    if (data.length === 0) return;
    const rect = event.currentTarget.getBoundingClientRect();
    const ratio = Math.max(0, Math.min(1, (event.clientX - rect.left) / rect.width));
    const index = data.length === 1 ? 0 : Math.round(ratio * (data.length - 1));
    const x = data.length === 1 ? 50 : (index / (data.length - 1)) * 100;
    const y = pad + (1 - (data[index] - min) / range) * (30 - pad * 2);
    setActive((prev) => (prev?.index === index && prev.x === x && prev.y === y ? prev : { index, x, y }));
  }

  return (
    <div
      className="pro-chart"
      style={{ color: TONE_VAR[tone] } as CSSProperties}
      onPointerMove={onPointerMove}
      onPointerLeave={() => setActive(null)}
    >
      <svg viewBox="0 0 100 30" preserveAspectRatio="none" role="img" aria-label="趋势图">
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" x2="0" y1="0" y2="1">
            <stop offset="0%" stopColor="currentColor" stopOpacity="0.2" />
            <stop offset="100%" stopColor="currentColor" stopOpacity="0.02" />
          </linearGradient>
          <clipPath id={`${id}-clip`}>
            <rect x="0" y="0" width="100" height="30" />
          </clipPath>
        </defs>
        <g clipPath={`url(#${id}-clip)`} className="pro-chart__ink">
          <path d={area} fill={`url(#${id}-fill)`} />
          <path d={line} fill="none" stroke="currentColor" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinecap="round" strokeLinejoin="round" />
        </g>
      </svg>
      {active !== null && (
        <span
          className="pro-chart__hover-dot"
          style={{ left: `${active.x}%`, top: `${(active.y / 30) * 100}%` }}
          aria-hidden="true"
        />
      )}
      {active !== null && (
        <Tooltip
          delay={0}
          closeDelay={0}
          isOpen
          shouldSkipAnimation
          onOpenChange={(open) => {
            if (!open) setActive(null);
          }}
        >
          <Tooltip.Trigger
            className="pointer-tip-anchor"
            style={{
              left: `${active.x}%`,
              top: `${(active.y / 30) * 100}%`,
              width: 1,
              height: 1,
              transform: "translate(-50%, -50%)",
            }}
            aria-hidden="true"
            tabIndex={-1}
          />
          <Tooltip.Content key={active.index} placement="top" offset={8} className="pointer-tip-content">
            {data[active.index].toLocaleString("zh-CN")}
          </Tooltip.Content>
        </Tooltip>
      )}
    </div>
  );
}

export function ProKpi({
  label,
  value,
  icon,
  iconTone = "success",
  trend,
  trendDirection,
  trendTone,
  actions,
  footer,
  chart,
  chartTone,
  chartInline = false,
  progress,
  className,
}: {
  label: ReactNode;
  value: ReactNode;
  icon?: ReactNode;
  iconTone?: ProTone;
  trend?: ReactNode;
  trendDirection?: "up" | "down" | "neutral";
  trendTone?: ProTone;
  actions?: ReactNode;
  footer?: ReactNode;
  /** 底部图表数据；传了才会渲染 80px 图表 */
  chart?: number[];
  chartTone?: ProTone;
  chartInline?: boolean;
  /** 0-100 */
  progress?: number;
  className?: string;
}) {
  const tone = iconTone;
  return (
    <div className={className === undefined ? "pro-kpi" : `pro-kpi ${className}`}>
      <div className="pro-kpi__header">
        {icon !== undefined && (
          <span className="pro-kpi__icon" data-tone={tone}>
            {icon}
          </span>
        )}
        <span className="pro-kpi__title">{label}</span>
        {actions !== undefined && <span className="pro-kpi__actions">{actions}</span>}
      </div>
      <div className={`pro-kpi__content${chartInline ? " pro-kpi__content--chart" : ""}`}>
        <span className="pro-kpi__value">{value}</span>
        {chartInline && chart !== undefined && <ProSparkline data={chart} tone={chartTone ?? "primary"} />}
        {trend !== undefined && (
          <ProTrendChip value={trend} direction={trendDirection} tone={trendTone} />
        )}
      </div>
      {progress !== undefined && (
        <div className="pro-kpi__progress" role="progressbar" aria-valuenow={progress} aria-valuemin={0} aria-valuemax={100}>
          <span style={{ width: `${Math.max(0, Math.min(100, progress))}%` }} />
        </div>
      )}
      {chart !== undefined && !chartInline && <ProSparkline data={chart} tone={chartTone ?? "success"} />}
      {footer !== undefined && <div className="pro-kpi__footer">{footer}</div>}
    </div>
  );
}

/**
 * Pro KPIGroup 的独立重写：整组是一张卡（白底 + 三层阴影 + radius 16 + overflow hidden），
 * 组内 KPI 卡片去掉自己的阴影，之间用 1px 分隔线（横向 1×68 margin 16 0；纵向整宽 1px）。
 */
export function ProKpiGroup({
  children,
  layout = "horizontal",
}: {
  children: ReactNode;
  layout?: "horizontal" | "vertical";
}) {
  const items = Children.toArray(children);
  return (
    <div className={`pro-kpi-group pro-kpi-group--${layout}`} role="group" data-snow-surface="">
      {items.map((child, index) => (
        <Fragment key={index}>
          {index > 0 ? <span className="pro-kpi-group__separator" aria-hidden="true" /> : null}
          {child}
        </Fragment>
      ))}
    </div>
  );
}

/** Pro EmptyState 的独立重写：默认/描边/带底色；内容居中，图标圆形软底。 */
export function ProEmptyState({
  icon,
  title,
  description,
  actions,
  variant = "plain",
  size = "md",
}: {
  icon?: ReactNode;
  title: ReactNode;
  description?: ReactNode;
  actions?: ReactNode;
  variant?: "plain" | "outline" | "background";
  size?: "sm" | "md" | "lg";
}) {
  return (
    <div className={`pro-empty pro-empty--${variant} pro-empty--${size}`}>
      {icon !== undefined && <span className="pro-empty__media">{icon}</span>}
      <div className="pro-empty__text">
        <h3 className="pro-empty__title">{title}</h3>
        {description !== undefined && <p className="pro-empty__description">{description}</p>}
      </div>
      {actions !== undefined && <div className="pro-empty__actions">{actions}</div>}
    </div>
  );
}