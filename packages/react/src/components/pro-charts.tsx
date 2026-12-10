// HeroUI Pro 复刻 · Charts 族（2026-12-06）
// Storybook 基准：图表卡 520×264 / padding 16 / radius 16 / 白色 surface；
// 标题 14·500、副标题 12 muted；坐标轴 11 muted、横向分隔线 separator；主色蓝。
// 面积/柱/折线/饼/雷达/组合走 ECharts（复用站点 EChart 宿主），径向环与提示卡用原生 SVG/HTML。
import { useMemo, type ReactNode } from "react";
import { BarChart, LineChart, PieChart, RadarChart } from "echarts/charts";
import { GridComponent, LegendComponent, RadarComponent, TooltipComponent } from "echarts/components";
import { ArrowUp } from "@gravity-ui/icons";
import { useColorModePref } from "../lib/theme";
import {
  EChart,
  echarts,
  readChartTheme,
  type EChartsCoreOption,
} from "../lib/charts";

echarts.use([BarChart, LineChart, PieChart, RadarChart, GridComponent, TooltipComponent, LegendComponent, RadarComponent]);

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const BLUES = ["#3b82f6", "#1d4ed8", "#60a5fa", "#93c5fd", "#2563eb", "#bfdbfe"];

function useChartTheme() {
  const [, , resolved] = useColorModePref();
  return useMemo(() => {
    const theme = readChartTheme();
    return {
      ...theme,
      axis: { color: theme.muted, fontSize: 11 },
      grid: { left: 42, right: 12, top: 10, bottom: 24 },
      tooltip: {
        backgroundColor: theme.surface,
        borderColor: theme.border,
        borderWidth: 1,
        textStyle: { color: theme.fg, fontSize: 12 },
        extraCssText: "box-shadow: 0 8px 24px rgb(0 0 0 / .12); border-radius: 10px;",
      },
    };
  }, [resolved]);
}

function ChartCard({
  title,
  subtitle,
  extra,
  height = 180,
  children,
}: {
  title: string;
  subtitle?: string;
  extra?: ReactNode;
  height?: number;
  children: ReactNode;
}) {
  return (
    <div className="pro-chart-card">
      <div className="pro-chart-card__head">
        <div>
          <div className="pro-chart-card__title">{title}</div>
          {subtitle !== undefined && <div className="pro-chart-card__subtitle">{subtitle}</div>}
        </div>
        {extra}
      </div>
      <div className="pro-chart-card__plot" style={{ height }}>{children}</div>
    </div>
  );
}

function axisBase(theme: ReturnType<typeof useChartTheme>): EChartsCoreOption {
  return {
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
      splitLine: { lineStyle: { color: theme.border, opacity: 0.55 } },
    },
  };
}

export function ProAreaChart() {
  const theme = useChartTheme();
  const option: EChartsCoreOption = {
    ...axisBase(theme),
    xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS },
    yAxis: {
      ...(axisBase(theme).yAxis as object),
      max: 12000,
      interval: 3000,
      axisLabel: { ...theme.axis, formatter: (value: number) => `$${value / 1000}k` },
    },
    series: [{
      type: "line",
      data: [4200, 5300, 4850, 6450, 5600, 7350, 7900, 7450, 8300, 7850, 8650, 9800],
      smooth: 0.35,
      symbol: "none",
      lineStyle: { color: BLUES[0], width: 2 },
      itemStyle: { color: BLUES[0] },
      areaStyle: {
        color: {
          type: "linear", x: 0, y: 0, x2: 0, y2: 1,
          colorStops: [
            { offset: 0, color: "rgba(59,130,246,.22)" },
            { offset: 1, color: "rgba(59,130,246,.02)" },
          ],
        },
      },
    }],
  };
  return (
    <ChartCard title="Monthly Revenue">
      <EChart option={option} className="pro-chart-canvas" ariaLabel="Monthly revenue area chart" />
    </ChartCard>
  );
}

export function ProBarChart() {
  const theme = useChartTheme();
  const option: EChartsCoreOption = {
    ...axisBase(theme),
    xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS, boundaryGap: true },
    yAxis: { ...(axisBase(theme).yAxis as object), max: 60, interval: 15 },
    series: [{
      type: "bar",
      data: [18, 32, 27, 45, 36, 49, 43, 53, 47, 60, 55, 58],
      barWidth: 10,
      itemStyle: { color: BLUES[0], borderRadius: [5, 5, 5, 5] },
    }],
  };
  return (
    <ChartCard
      title="Daily Sales"
      subtitle="Units sold per month"
      extra={<span className="pro-chart-trend"><ArrowUp width={12} height={12} />12.5%</span>}
    >
      <EChart option={option} className="pro-chart-canvas" ariaLabel="Daily sales bar chart" />
    </ChartCard>
  );
}

export function ProLineChart() {
  const theme = useChartTheme();
  const option: EChartsCoreOption = {
    ...axisBase(theme),
    xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS },
    yAxis: {
      ...(axisBase(theme).yAxis as object),
      max: 20000,
      interval: 5000,
      axisLabel: { ...theme.axis, formatter: (value: number) => (value === 0 ? "0" : `${value / 1000}k`) },
    },
    series: [
      {
        name: "Organic", type: "line", smooth: 0.2, symbol: "none",
        data: [6000, 11500, 7000, 12000, 14000, 9000, 15500, 17000, 17500, null, null, null],
        lineStyle: { color: "#60a5fa", width: 2 }, itemStyle: { color: "#60a5fa" },
      },
      {
        name: "Paid Ads", type: "line", smooth: 0.2, symbol: "none",
        data: [1200, 9000, 11000, 10500, 13000, 7500, 9500, 11000, 9000, 5500, null, null],
        lineStyle: { color: BLUES[1], width: 2 }, itemStyle: { color: BLUES[1] },
      },
    ],
  };
  return (
    <ChartCard title="Traffic Source" subtitle="231,856 · Sessions" extra={<span className="pro-chart-legend-inline"><i style={{ background: BLUES[0] }} />Organic<i style={{ background: BLUES[1] }} />Paid Ads</span>}>
      <EChart option={option} className="pro-chart-canvas" ariaLabel="Traffic source line chart" />
    </ChartCard>
  );
}

export function ProPieChart() {
  const theme = useChartTheme();
  const option: EChartsCoreOption = {
    tooltip: { trigger: "item", ...theme.tooltip },
    legend: {
      bottom: 0, left: "center", icon: "circle", itemWidth: 8, itemHeight: 8, itemGap: 14,
      textStyle: { color: theme.muted, fontSize: 12 },
    },
    series: [{
      type: "pie",
      radius: ["0%", "72%"],
      center: ["50%", "46%"],
      startAngle: 90,
      data: [
        { name: "Chrome", value: 52, itemStyle: { color: "#3b82f6" } },
        { name: "Safari", value: 24, itemStyle: { color: "#1d4ed8" } },
        { name: "Firefox", value: 14, itemStyle: { color: "#2563eb" } },
        { name: "Edge", value: 10, itemStyle: { color: "#93c5fd" } },
      ],
      label: { show: false },
      itemStyle: { borderColor: theme.surface, borderWidth: 2 },
    }],
  };
  return (
    <ChartCard title="Browser Usage" height={218}>
      <EChart option={option} className="pro-chart-canvas" ariaLabel="Browser usage pie chart" />
    </ChartCard>
  );
}

export function ProRadarChart() {
  const theme = useChartTheme();
  const option: EChartsCoreOption = {
    tooltip: theme.tooltip as EChartsCoreOption,
    radar: {
      center: ["50%", "52%"], radius: "64%", splitNumber: 4,
      indicator: [
        { name: "Design", max: 100 }, { name: "Leadership", max: 100 }, { name: "Testing", max: 100 },
        { name: "DevOps", max: 100 }, { name: "Backend", max: 100 }, { name: "Frontend", max: 100 },
      ],
      axisName: { color: theme.muted, fontSize: 11 },
      splitLine: { lineStyle: { color: theme.border } },
      splitArea: { areaStyle: { color: ["transparent", "transparent"] } },
      axisLine: { lineStyle: { color: theme.border } },
      axisTick: { show: false },
    },
    series: [{
      type: "radar",
      symbol: "none",
      data: [{ value: [86, 58, 90, 62, 70, 78] }],
      lineStyle: { color: BLUES[0], width: 2 },
      areaStyle: { color: "rgba(59,130,246,.18)" },
    }],
  };
  return (
    <ChartCard title="Skill Assessment" height={210}>
      <EChart option={option} className="pro-chart-canvas" ariaLabel="Skill assessment radar chart" />
    </ChartCard>
  );
}

export function ProRadialChart() {
  const rings = [
    { label: "Calories", value: "1,623/2,000 kcal", pct: 0.81, r: 62, color: "#bfdbfe" },
    { label: "Steps", value: "8,328/10,000 steps", pct: 0.83, r: 48, color: "#60a5fa" },
    { label: "Exercise", value: "25/120 min", pct: 0.21, r: 34, color: "#3b82f6" },
  ];
  return (
    <ChartCard title="Energy Activity" height={280}>
      <div className="pro-radial">
        <div className="pro-radial__stats">
          {rings.map((ring) => (
            <div key={ring.label} className="pro-radial__stat">
              <span>{ring.label}</span>
              <strong>{ring.value}</strong>
            </div>
          ))}
        </div>
        <div className="pro-radial__ring">
          <svg viewBox="0 0 160 160" aria-hidden="true">
            {rings.map((ring) => {
              const c = 2 * Math.PI * ring.r;
              return (
                <g key={ring.label} transform="rotate(-90 80 80)">
                  <circle cx="80" cy="80" r={ring.r} fill="none" stroke="var(--pro-soft)" strokeWidth="10" />
                  <circle
                    cx="80" cy="80" r={ring.r} fill="none" stroke={ring.color} strokeWidth="10"
                    strokeLinecap="round" strokeDasharray={`${c * ring.pct} ${c}`}
                  />
                </g>
              );
            })}
          </svg>
          <span className="pro-radial__center"><em>Calories</em><strong>700 kcal</strong></span>
        </div>
      </div>
    </ChartCard>
  );
}

export function ProComposedChart() {
  const theme = useChartTheme();
  const option: EChartsCoreOption = {
    ...axisBase(theme),
    xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS.slice(0, 8), boundaryGap: true },
    yAxis: [
      {
        ...(axisBase(theme).yAxis as object),
        max: 12000,
        interval: 3000,
        axisLabel: { ...theme.axis, formatter: (value: number) => `$${value / 1000}k` },
      },
      {
        type: "value", max: 1000, interval: 250, axisLine: { show: false }, axisTick: { show: false },
        axisLabel: { ...theme.axis }, splitLine: { show: false },
      },
    ],
    series: [
      { name: "Revenue", type: "bar", data: [4200, 5600, 4300, 6200, 5700, 6900, 6400, 7200], barWidth: 10, itemStyle: { color: BLUES[0], borderRadius: [5, 5, 5, 5] } },
      { name: "Orders", type: "line", yAxisIndex: 1, data: [330, 500, 420, 620, 560, 720, 640, 700], smooth: 0.3, symbol: "none", lineStyle: { color: BLUES[1], width: 2 } },
    ],
  };
  return (
    <ChartCard
      title="Revenue & Orders"
      height={210}
      extra={<span className="pro-chart-legend-inline"><i style={{ background: BLUES[0] }} />Revenue<i style={{ background: BLUES[1] }} />Orders</span>}
    >
      <EChart option={option} className="pro-chart-canvas" ariaLabel="Revenue and orders composed chart" />
    </ChartCard>
  );
}

export function ProChartTooltip() {
  return (
    <div className="pro-chart-tooltip">
      <div className="pro-chart-tooltip__title">January</div>
      <div className="pro-chart-tooltip__row">
        <span className="pro-chart-tooltip__label"><i style={{ background: BLUES[0] }} />Revenue</span>
        <strong>$12,400</strong>
      </div>
      <div className="pro-chart-tooltip__row">
        <span className="pro-chart-tooltip__label"><i style={{ background: BLUES[1] }} />Expenses</span>
        <strong>$8,200</strong>
      </div>
    </div>
  );
}