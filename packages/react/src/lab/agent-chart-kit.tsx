// Agent UI · Data Visualization 的原语层（2026-12-10）。
// 图表统一走站内 ECharts 宿主；KPI/指标/表格/热力图用 HTML/CSS，
// 与公开 story 的结构一致：520 宽卡片、20 内距、16 圆角、轻投影。
import { Fragment, useId, useMemo, type ReactNode } from "react";
import {
  CandlestickChart,
  FunnelChart,
  GaugeChart,
  LineChart,
  PieChart,
  RadarChart,
  SankeyChart,
  ScatterChart,
  SunburstChart,
  BarChart,
} from "echarts/charts";
import {
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  MarkPointComponent,
  RadarComponent,
  TooltipComponent,
  VisualMapComponent,
} from "echarts/components";
import { useColorModePref } from "../lib/theme";
import { DenseTooltip } from "../components/DenseTooltip";
import {
  EChart,
  echarts,
  readChartTheme,
  type EChartsCoreOption,
} from "../lib/charts";
import { EllipsisVertical } from "@gravity-ui/icons";
import { ArrowDown, ArrowUp } from "lucide-react";

echarts.use([
  BarChart,
  CandlestickChart,
  FunnelChart,
  GaugeChart,
  LineChart,
  PieChart,
  RadarChart,
  SankeyChart,
  ScatterChart,
  SunburstChart,
  GridComponent,
  LegendComponent,
  MarkLineComponent,
  MarkPointComponent,
  RadarComponent,
  TooltipComponent,
  VisualMapComponent,
]);

export const AGENT_COLORS = {
  blue: "#0a84ff",
  blueSoft: "#64b5ff",
  bluePale: "#bfdbfe",
  green: "#30d158",
  red: "#ff453a",
  orange: "#ff9f0a",
  purple: "#bf5af2",
  teal: "#64d2ff",
};

export function useAgentChartTheme() {
  const [, , resolved] = useColorModePref();
  return useMemo(() => {
    const base = readChartTheme();
    return {
      ...base,
      grid: { left: 46, right: 14, top: 12, bottom: 26 },
      tooltip: {
        backgroundColor: base.surface,
        borderColor: base.border,
        borderWidth: 1,
        textStyle: { color: base.fg, fontSize: 12 },
        extraCssText: "box-shadow: 0 8px 24px rgb(0 0 0 / .12); border-radius: 10px;",
      },
      axis: { color: base.muted, fontSize: 11 },
    };
  }, [resolved]);
}

export function axisBase(theme: ReturnType<typeof useAgentChartTheme>): EChartsCoreOption {
  return {
    animationDuration: 500,
    grid: theme.grid,
    tooltip: { trigger: "axis", ...theme.tooltip },
    xAxis: {
      type: "category",
      boundaryGap: false,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...theme.axis, margin: 10 },
    },
    yAxis: {
      type: "value",
      splitNumber: 4,
      axisLine: { show: false },
      axisTick: { show: false },
      axisLabel: { ...theme.axis },
      splitLine: { lineStyle: { color: theme.border, opacity: 0.6 } },
    },
  };
}

export function AgentChartCard({
  title,
  subtitle,
  value,
  delta,
  deltaDir = "up",
  ranges,
  activeRange,
  period,
  legend,
  height = 180,
  width = "default",
  footer,
  children,
}: {
  title: string;
  subtitle?: string;
  value?: ReactNode;
  delta?: string;
  deltaDir?: "up" | "down";
  ranges?: string[];
  activeRange?: string;
  period?: string;
  legend?: { label: string; color: string }[];
  height?: number;
  width?: "default" | "narrow" | "wide";
  footer?: ReactNode;
  children: ReactNode;
}) {
  return (
    <div
      className={`agent-chart-card${width === "narrow" ? " agent-chart-card--narrow" : width === "wide" ? " agent-chart-card--wide" : ""}`}
    >
      <div className="agent-chart-card__head">
        <div>
          <div className="agent-chart-card__title">{title}</div>
          {subtitle !== undefined && <div className="agent-chart-card__sub">{subtitle}</div>}
        </div>
        <button type="button" className="agent-chart-card__menu" aria-label="图表菜单">
          <EllipsisVertical width={15} height={15} aria-hidden="true" />
        </button>
      </div>
      {value !== undefined && (
        <div className="agent-chart-card__value-row">
          <strong className="agent-chart-card__value">{value}</strong>
          {delta !== undefined && (
            <span className="agent-chart-card__delta" data-dir={deltaDir}>
              {deltaDir === "up" ? <ArrowUp size={11} aria-hidden="true" /> : <ArrowDown size={11} aria-hidden="true" />} {delta}
            </span>
          )}
          {ranges !== undefined ? (
            <span className="agent-chart-card__ranges">
              {ranges.map((range) => (
                <button
                  key={range}
                  type="button"
                  className={`agent-chart-card__range${range === activeRange ? " is-active" : ""}`}
                >
                  {range}
                </button>
              ))}
            </span>
          ) : period !== undefined ? (
            <span className="agent-chart-card__period">{period}</span>
          ) : null}
        </div>
      )}
      <div className="agent-chart-card__plot" style={{ height }}>
        {children}
      </div>
      {footer}
      {legend !== undefined && (
        <div className="agent-chart-card__legend">
          {legend.map((item) => (
            <span key={item.label}>
              <i className="agent-chart-card__dot" style={{ background: item.color }} />
              {item.label}
            </span>
          ))}
        </div>
      )}
    </div>
  );
}

/** SVG 迷你折线（KPI 卡右侧）；带渐隐面积，和公开 KPI Grid 一致。 */
export function Sparkline({
  values,
  color = AGENT_COLORS.blue,
  width = 140,
  height = 46,
}: {
  values: number[];
  color?: string;
  width?: number;
  height?: number;
}) {
  const gradientId = useId().replace(/:/g, "");
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const points = values.map((value, index) => {
    const x = (index / Math.max(1, values.length - 1)) * (width - 2) + 1;
    const y = height - 3 - ((value - min) / span) * (height - 8);
    return [x, y] as const;
  });
  const line = points.map(([x, y], index) => `${index === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)}`).join(" ");
  const area = `${line} L${width - 1} ${height - 1} L1 ${height - 1} Z`;
  return (
    <svg width={width} height={height} viewBox={`0 0 ${width} ${height}`} aria-hidden="true">
      <defs>
        <linearGradient id={gradientId} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.2" />
          <stop offset="100%" stopColor={color} stopOpacity="0.01" />
        </linearGradient>
      </defs>
      <path d={area} fill={`url(#${gradientId})`} />
      <path d={line} fill="none" stroke={color} strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export function AgentKpiSection({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: {
    label: string;
    value: string;
    trend: string;
    dir: "up" | "down";
    icon?: ReactNode;
    series: number[];
    color?: string;
  }[];
}) {
  return (
    <section className="agent-kpi-section">
      <div className="agent-kpi-section__head">
        <div className="agent-kpi-section__title">{title}</div>
        {subtitle !== undefined && <div className="agent-kpi-section__sub">{subtitle}</div>}
      </div>
      <div className="agent-kpi-list">
        {items.map((item) => (
          <div key={item.label} className="agent-kpi-card">
            <div className="agent-kpi-card__main">
              <div className="agent-kpi-card__label">{item.label}</div>
              <div className="agent-kpi-card__value">{item.value}</div>
              <div className="agent-kpi-card__trend" data-dir={item.dir}>
                {item.dir === "up" ? <ArrowUp size={11} aria-hidden="true" /> : <ArrowDown size={11} aria-hidden="true" />} {item.trend}
              </div>
            </div>
            <div className="agent-kpi-card__spark">
              <Sparkline values={item.series} color={item.color ?? AGENT_COLORS.blue} />
            </div>
            {item.icon !== undefined && <span className="agent-kpi-card__icon">{item.icon}</span>}
          </div>
        ))}
      </div>
    </section>
  );
}

export function AgentMetrics({
  title,
  subtitle,
  items,
  wide = false,
  narrow = false,
}: {
  title: string;
  subtitle?: string;
  items: { label: string; value: string; trend: string; dir: "up" | "down"; icon?: ReactNode }[];
  wide?: boolean;
  narrow?: boolean;
}) {
  return (
    <section className={`agent-metrics${wide ? " agent-metrics--wide" : ""}${narrow ? " agent-metrics--narrow" : ""}`}>
      <div className="agent-metrics__head">
        <div className="agent-metrics__title">{title}</div>
        {subtitle !== undefined && <div className="agent-metrics__sub">{subtitle}</div>}
      </div>
      <div className="agent-metrics__grid">
        {items.map((item) => (
          <div key={item.label} className="agent-metric-card">
            <div className="agent-metric-card__label">{item.label}</div>
            <div className="agent-metric-card__value">{item.value}</div>
            <div className="agent-metric-card__trend" data-dir={item.dir}>
              {item.dir === "up" ? <ArrowUp size={11} aria-hidden="true" /> : <ArrowDown size={11} aria-hidden="true" />} {item.trend}
            </div>
            {item.icon !== undefined && <span className="agent-metric-card__icon">{item.icon}</span>}
          </div>
        ))}
      </div>
    </section>
  );
}

export function AgentMeterList({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: { label: string; value: string; pct: number; desc: string; tone: "warning" | "accent" | "success" }[];
}) {
  const color = {
    warning: "var(--pro-warning)",
    accent: "var(--pro-primary)",
    success: "var(--pro-success)",
  };
  return (
    <section className="agent-meter-card">
      <div className="agent-meter-card__title">{title}</div>
      {subtitle !== undefined && <div className="agent-meter-card__sub">{subtitle}</div>}
      <div className="agent-meter-list">
        {items.map((item) => (
          <div key={item.label}>
            <div className="agent-meter__head">
              <span>{item.label}</span>
              <span className="agent-meter__value">{item.value}</span>
            </div>
            <div className="agent-meter__track">
              <div
                className="agent-meter__fill"
                style={{ width: `${Math.max(0, Math.min(100, item.pct * 100))}%`, background: color[item.tone] }}
              />
            </div>
            <div className="agent-meter__desc">{item.desc}</div>
          </div>
        ))}
      </div>
    </section>
  );
}

export function AgentHeatmap({
  title,
  subtitle,
  rows,
  cols,
  values,
}: {
  title: string;
  subtitle?: string;
  rows: string[];
  cols: string[];
  values: number[][];
}) {
  const min = Math.min(...values.flat());
  const max = Math.max(...values.flat());
  const span = max - min || 1;
  return (
    <section className="agent-heatmap-card">
      <div className="agent-chart-card__title">{title}</div>
      {subtitle !== undefined && <div className="agent-chart-card__sub">{subtitle}</div>}
      <DenseTooltip
        className="agent-heatmap"
        style={{ gridTemplateColumns: `34px repeat(${cols.length}, minmax(0, 1fr))` }}
        contentOf={(cell) => cell.dataset.tipText ?? null}
      >
        {rows.map((row, rowIndex) => (
          <Fragment key={row}>
            <span className="agent-heatmap__label">
              {row}
            </span>
            {cols.map((col, colIndex) => {
              const value = values[rowIndex]?.[colIndex] ?? min;
              const t = (value - min) / span;
              return (
                <span
                  key={`${row}-${col}`}
                  className="agent-heatmap__cell"
                  style={{ background: `color-mix(in oklab, ${AGENT_COLORS.blue} ${Math.round(12 + t * 88)}%, #dbeafe)` }}
                  data-tip-key={`${row}-${col}`}
                  data-tip-text={`${row} ${col}：${value}`}
                />
              );
            })}
          </Fragment>
        ))}
        <span />
        {cols.map((col) => (
          <span key={`x-${col}`} className="agent-heatmap__x">
            {col}
          </span>
        ))}
      </DenseTooltip>
      <div className="agent-heatmap__scale">
        <span>{min}</span>
        <span className="agent-heatmap__gradient" />
        <span>{max}</span>
      </div>
    </section>
  );
}

export interface AgentTableColumn {
  key: string;
  label: string;
  numeric?: boolean;
}

export function AgentTableCard({
  title,
  subtitle,
  columns,
  rows,
  secondary = false,
  empty = false,
  filter = false,
  filterValue,
  onFilter,
}: {
  title: string;
  subtitle?: string;
  columns: AgentTableColumn[];
  rows: ReactNode[][];
  secondary?: boolean;
  empty?: boolean;
  filter?: boolean;
  filterValue?: string;
  onFilter?: (value: string) => void;
}) {
  const shown = empty ? [] : rows;
  return (
    <section className={`agent-table-card${secondary ? " agent-table-card--secondary" : ""}`}>
      <div className="agent-table-card__head">
        <div>
          <div className="agent-table-card__title">{title}</div>
          {subtitle !== undefined && <div className="agent-table-card__sub">{subtitle}</div>}
        </div>
      </div>
      {filter && (
        <div className="agent-table-card__toolbar">
          <input
            className="agent-table-card__search"
            value={filterValue ?? ""}
            onChange={(e) => onFilter?.(e.target.value)}
            placeholder="Filter…"
            aria-label="Filter table"
          />
        </div>
      )}
      {shown.length === 0 ? (
        <div className="agent-table__empty">No rows to show.</div>
      ) : (
        <table className="agent-table">
          <thead>
            <tr>
              {columns.map((column) => (
                <th key={column.key} className={column.numeric ? "num" : undefined}>
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {shown.map((row, rowIndex) => (
              <tr key={rowIndex}>
                {row.map((cell, cellIndex) => (
                  <td key={cellIndex} className={columns[cellIndex]?.numeric ? "num" : undefined}>
                    {cell}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </section>
  );
}

export function AgentComparisonList({
  title,
  subtitle,
  items,
}: {
  title: string;
  subtitle?: string;
  items: { name: string; value: string; pct: number }[];
}) {
  return (
    <section className="agent-compare-card">
      <div className="agent-chart-card__title">{title}</div>
      {subtitle !== undefined && <div className="agent-chart-card__sub">{subtitle}</div>}
      <div className="agent-compare">
        {items.map((item, index) => (
          <div key={item.name} className="agent-compare__row">
            <span className="agent-compare__rank">{index + 1}</span>
            <span className="agent-compare__name">{item.name}</span>
            <span className="agent-compare__value">{item.value}</span>
            <span className="agent-compare__bar">
              <span className="agent-compare__fill" style={{ width: `${Math.max(2, Math.min(100, item.pct * 100))}%` }} />
            </span>
          </div>
        ))}
      </div>
    </section>
  );
}