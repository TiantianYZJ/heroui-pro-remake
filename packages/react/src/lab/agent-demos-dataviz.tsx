// Agent UI / Data Visualization（50 个公开 story）。
// 图表统一由 agent-chart-kit 的 ECharts 宿主渲染；KPI/表格/热力图走 HTML。
import { useMemo, useState } from "react";
import { Activity, ArrowDown, ArrowUp, CircleDollarSign, Percent, Users } from "lucide-react";
import type { EChartsCoreOption } from "echarts/core";
import {
  AgentChartCard,
  AgentComparisonList,
  AgentHeatmap,
  AgentKpiSection,
  AgentMeterList,
  AgentMetrics,
  AgentTableCard,
  AGENT_COLORS,
  axisBase,
  useAgentChartTheme,
} from "./agent-chart-kit";

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun"];
const DAYS = ["Jun 13", "Jun 18", "Jun 23", "Jun 28", "Jul 3", "Jul 7", "Jul 12"];
const WEEKS = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"];

function lineSeries(
  name: string,
  data: (number | null)[],
  color: string,
  extra: Record<string, unknown> = {},
) {
  return {
    name,
    type: "line",
    data,
    smooth: 0.25,
    symbol: "none",
    lineStyle: { color, width: 2 },
    itemStyle: { color },
    emphasis: { focus: "series" },
    ...extra,
  };
}

function areaStyle(color: string, top = 0.2) {
  return {
    color: {
      type: "linear",
      x: 0,
      y: 0,
      x2: 0,
      y2: 1,
      colorStops: [
        { offset: 0, color: `${color}${Math.round(top * 255).toString(16).padStart(2, "0")}` },
        { offset: 1, color: `${color}05` },
      ],
    },
  };
}

function lineChartDemo() {
  return <LineChartStory />;
}

function LineChartStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: { ...(axisBase(theme).xAxis as object), data: DAYS },
      yAxis: {
        ...(axisBase(theme).yAxis as object),
        min: 5000,
        max: 5800,
        axisLabel: { ...theme.axis, formatter: (v: number) => `$${(v / 1000).toFixed(1)}K` },
      },
      series: [
        lineSeries("Total balance", [5040, 5210, 5190, 5160, 5480, 5620, 5600], AGENT_COLORS.blue),
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard
      title="Portfolio"
      subtitle="Balance movement across the selected period."
      value="$5,606.94"
      delta="+10.85%"
      ranges={["1W", "1M", "3M", "6M", "All"]}
      activeRange="1M"
      legend={[{ label: "Total balance", color: AGENT_COLORS.blue }]}
    >
      <div className="agent-chart-canvas">
        <EChartBlock option={option} label="Portfolio line chart" />
      </div>
    </AgentChartCard>
  );
}

// 单独包一层，避免 50 个 story 各写一遍 className
import { EChart } from "../lib/charts";
function EChartBlock({ option, label }: { option: EChartsCoreOption; label: string }) {
  return <EChart option={option} className="agent-chart-canvas" ariaLabel={label} />;
}

function MultiSeriesStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS },
      series: [
        lineSeries("Revenue", [42, 55, 49, 68, 72, 88], AGENT_COLORS.blue),
        lineSeries("Expenses", [30, 38, 35, 44, 49, 52], AGENT_COLORS.orange),
        lineSeries("Profit", [12, 17, 14, 24, 23, 36], AGENT_COLORS.green),
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard
      title="Revenue vs expenses"
      subtitle="Monthly performance across the first half of the year."
      legend={[
        { label: "Revenue", color: AGENT_COLORS.blue },
        { label: "Expenses", color: AGENT_COLORS.orange },
        { label: "Profit", color: AGENT_COLORS.green },
      ]}
    >
      <EChartBlock option={option} label="Multi series line chart" />
    </AgentChartCard>
  );
}

function LiveLineStory() {
  const theme = useAgentChartTheme();
  const values = [32, 38, 35, 44, 41, 52, 49, 58, 62, 60, 70, 74];
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: { ...(axisBase(theme).xAxis as object), data: values.map((_, index) => `${index * 5}s`) },
      series: [
        lineSeries("Requests", values, AGENT_COLORS.blue, {
          markPoint: {
            symbol: "circle",
            symbolSize: 9,
            itemStyle: { color: AGENT_COLORS.blue, borderColor: theme.surface, borderWidth: 2 },
            data: [{ coord: [values.length - 1, values[values.length - 1]] }],
          },
        }),
      ],
    }),
    [theme, values],
  );
  return (
    <AgentChartCard
      title="Live traffic"
      subtitle="Requests per second, streaming from the edge."
      value="74 rps"
      delta="live"
      legend={[{ label: "Requests", color: AGENT_COLORS.blue }]}
    >
      <EChartBlock option={option} label="Live line chart" />
    </AgentChartCard>
  );
}

function ProfitLossStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS },
      series: [
        lineSeries("Profit", [18, 24, 20, 31, 28, 38], AGENT_COLORS.green, {
          areaStyle: areaStyle(AGENT_COLORS.green, 0.16),
        }),
        lineSeries("Loss", [-6, -10, -8, -12, -9, -14], AGENT_COLORS.red, {
          areaStyle: areaStyle(AGENT_COLORS.red, 0.16),
        }),
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard
      title="Profit and loss"
      subtitle="Positive and negative movements in the same scale."
      legend={[
        { label: "Profit", color: AGENT_COLORS.green },
        { label: "Loss", color: AGENT_COLORS.red },
      ]}
    >
      <EChartBlock option={option} label="Profit loss line chart" />
    </AgentChartCard>
  );
}

function AreaStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS },
      series: [
        lineSeries("Active users", [22, 30, 28, 42, 46, 55], AGENT_COLORS.blue, {
          areaStyle: areaStyle(AGENT_COLORS.blue, 0.22),
        }),
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard title="Active users" subtitle="Monthly active users over six months.">
      <EChartBlock option={option} label="Area chart" />
    </AgentChartCard>
  );
}

function BarStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS, boundaryGap: true },
      series: [
        {
          type: "bar",
          data: [18, 32, 27, 45, 36, 49],
          barWidth: 18,
          itemStyle: { color: AGENT_COLORS.blue, borderRadius: [6, 6, 0, 0] },
        },
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard title="Daily sales" subtitle="Units sold per month.">
      <EChartBlock option={option} label="Bar chart" />
    </AgentChartCard>
  );
}

function ComposedStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS, boundaryGap: true },
      series: [
        {
          type: "bar",
          name: "Orders",
          data: [32, 41, 38, 52, 48, 61],
          barWidth: 18,
          itemStyle: { color: AGENT_COLORS.bluePale, borderRadius: [5, 5, 0, 0] },
        },
        lineSeries("Revenue", [24, 28, 26, 34, 32, 38], AGENT_COLORS.blue),
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard
      title="Orders and revenue"
      subtitle="Volume and value moving together."
      legend={[
        { label: "Orders", color: AGENT_COLORS.bluePale },
        { label: "Revenue", color: AGENT_COLORS.blue },
      ]}
    >
      <EChartBlock option={option} label="Composed chart" />
    </AgentChartCard>
  );
}

function CandlestickStory() {
  const theme = useAgentChartTheme();
  const data = [
    [184, 186, 181, 188],
    [186, 185, 183, 187],
    [185, 189, 184, 191],
    [189, 193, 187, 194],
    [193, 190, 188, 194],
    [190, 195, 189, 196],
    [195, 192, 190, 197],
    [192, 197, 191, 199],
  ];
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: {
        ...(axisBase(theme).xAxis as object),
        data: ["Jun 3", "Jun 4", "Jun 5", "Jun 6", "Jun 9", "Jun 10", "Jun 11", "Jun 12"],
        boundaryGap: true,
        axisLabel: { ...theme.axis, interval: 1 },
      },
      yAxis: {
        ...(axisBase(theme).yAxis as object),
        min: 180,
        max: 205,
        axisLabel: { ...theme.axis, formatter: (v: number) => `$${v.toFixed(2)}` },
      },
      series: [
        {
          type: "candlestick",
          data,
          itemStyle: {
            color: AGENT_COLORS.green,
            color0: AGENT_COLORS.red,
            borderColor: AGENT_COLORS.green,
            borderColor0: AGENT_COLORS.red,
          },
          barWidth: 8,
        },
      ],
    }),
    [theme, data],
  );
  return (
    <AgentChartCard
      title="Daily price movement"
      subtitle="Daily open, high, low, and close prices across eight sessions."
      legend={[
        { label: "Close above open", color: AGENT_COLORS.green },
        { label: "Close below open", color: AGENT_COLORS.red },
      ]}
    >
      <EChartBlock option={option} label="Candlestick chart" />
    </AgentChartCard>
  );
}

function HorizontalBarStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      grid: { left: 90, right: 16, top: 10, bottom: 20 },
      tooltip: theme.tooltip,
      xAxis: {
        type: "value",
        splitNumber: 4,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: theme.axis,
        splitLine: { lineStyle: { color: theme.border, opacity: 0.6 } },
      },
      yAxis: {
        type: "category",
        data: ["Enterprise", "Growth", "Starter", "Free"],
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: theme.axis,
      },
      series: [
        {
          type: "bar",
          data: [86, 62, 41, 24],
          barWidth: 14,
          itemStyle: { color: AGENT_COLORS.blue, borderRadius: [0, 7, 7, 0] },
        },
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard title="Plan distribution" subtitle="Accounts by plan tier.">
      <EChartBlock option={option} label="Horizontal bar chart" />
    </AgentChartCard>
  );
}

function PieStory({ semantic = false, donut = false }: { semantic?: boolean; donut?: boolean }) {
  const theme = useAgentChartTheme();
  const data = semantic
    ? [
        { name: "Healthy", value: 54, color: AGENT_COLORS.green },
        { name: "At risk", value: 26, color: AGENT_COLORS.orange },
        { name: "Critical", value: 12, color: AGENT_COLORS.red },
        { name: "Unknown", value: 8, color: theme.muted },
      ]
    : [
        { name: "Chrome", value: 52, color: AGENT_COLORS.blue },
        { name: "Safari", value: 24, color: "#1d4ed8" },
        { name: "Firefox", value: 14, color: "#2563eb" },
        { name: "Edge", value: 10, color: AGENT_COLORS.bluePale },
      ];
  const option: EChartsCoreOption = useMemo(
    () => ({
      tooltip: { trigger: "item", ...theme.tooltip },
      legend: {
        bottom: 0,
        left: "center",
        icon: "circle",
        itemWidth: 8,
        itemHeight: 8,
        itemGap: 14,
        textStyle: { color: theme.muted, fontSize: 12 },
      },
      series: [
        {
          type: "pie",
          radius: donut ? ["52%", "72%"] : ["0%", "72%"],
          center: ["50%", "44%"],
          startAngle: 90,
          data: data.map((item) => ({ name: item.name, value: item.value, itemStyle: { color: item.color } })),
          label: { show: false },
          itemStyle: { borderColor: theme.surface, borderWidth: 2 },
        },
      ],
    }),
    [theme, data, donut],
  );
  return (
    <AgentChartCard
      title={semantic ? "Account health" : donut ? "Traffic share" : "Browser usage"}
      subtitle={semantic ? "Semantic colors carry meaning." : "Share of sessions by browser."}
      height={218}
    >
      <EChartBlock option={option} label={semantic ? "Semantic pie chart" : donut ? "Donut chart" : "Pie chart"} />
    </AgentChartCard>
  );
}

function FunnelStory({ horizontal = false }: { horizontal?: boolean }) {
  const theme = useAgentChartTheme();
  const data = [
    { name: "Leads", value: 13000, color: AGENT_COLORS.blue },
    { name: "Qualified", value: 6900, color: "#1f8fff" },
    { name: "Evaluation", value: 3100, color: "#4aa8ff" },
    { name: "Proposal", value: 1500, color: "#7cc0ff" },
    { name: "Won", value: 860, color: AGENT_COLORS.green },
  ];
  const option: EChartsCoreOption = useMemo(
    () => ({
      tooltip: { trigger: "item", ...theme.tooltip },
      series: [
        {
          type: "funnel",
          orient: horizontal ? "horizontal" : "vertical",
          left: "8%",
          right: "8%",
          top: 8,
          bottom: horizontal ? 52 : 62,
          gap: 2,
          sort: "descending",
          label: { show: false },
          itemStyle: { borderWidth: 0, borderRadius: 2 },
          data: data.map((item) => ({ name: item.name, value: item.value, itemStyle: { color: item.color } })),
        },
      ],
    }),
    [theme, data, horizontal],
  );
  return (
    <AgentChartCard
      title="Sales conversion"
      subtitle="Stage-to-stage conversion from captured leads to won opportunities."
      height={230}
      footer={
        <div className="agent-funnel-legend">
          {data.map((item) => (
            <span key={item.name}>
              <i style={{ background: item.color }} />
              <em>{item.name}</em>
              <strong>
                {(item.value / 1000).toFixed(1).replace(".0", "")}K · {((item.value / 13000) * 100).toFixed(1).replace(".0", "")}%
              </strong>
            </span>
          ))}
        </div>
      }
    >
      <EChartBlock option={option} label="Funnel chart" />
    </AgentChartCard>
  );
}

function RadarStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      tooltip: theme.tooltip,
      radar: {
        center: ["50%", "50%"],
        radius: "64%",
        splitNumber: 4,
        indicator: [
          { name: "Design", max: 100 },
          { name: "Leadership", max: 100 },
          { name: "Testing", max: 100 },
          { name: "DevOps", max: 100 },
          { name: "Backend", max: 100 },
          { name: "Frontend", max: 100 },
        ],
        axisName: theme.axis,
        splitLine: { lineStyle: { color: theme.border } },
        splitArea: { areaStyle: { color: ["transparent", "transparent"] } },
        axisLine: { lineStyle: { color: theme.border } },
        axisTick: { show: false },
      },
      series: [
        {
          type: "radar",
          symbol: "none",
          data: [{ value: [86, 58, 90, 62, 70, 78] }],
          lineStyle: { color: AGENT_COLORS.blue, width: 2 },
          areaStyle: { color: `${AGENT_COLORS.blue}2e` },
        },
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard title="Skill assessment" subtitle="Team coverage across six disciplines." height={230}>
      <EChartBlock option={option} label="Radar chart" />
    </AgentChartCard>
  );
}

function RadialStory() {
  const rings = [
    { label: "Calories", value: "1,623/2,000 kcal", pct: 0.81, r: 66, color: AGENT_COLORS.bluePale },
    { label: "Steps", value: "8,328/10,000", pct: 0.83, r: 52, color: AGENT_COLORS.blueSoft },
    { label: "Exercise", value: "25/120 min", pct: 0.21, r: 38, color: AGENT_COLORS.blue },
  ];
  return (
    <AgentChartCard title="Energy activity" subtitle="Three goals, three rings." height={250}>
      <div className="agent-radial">
        <div className="agent-radial__stats">
          {rings.map((ring) => (
            <div key={ring.label}>
              <span>{ring.label}</span>
              <strong>{ring.value}</strong>
            </div>
          ))}
        </div>
        <svg className="agent-radial__svg" viewBox="0 0 180 180" aria-hidden="true">
          {rings.map((ring) => {
            const circumference = 2 * Math.PI * ring.r;
            return (
              <g key={ring.label} transform="rotate(-90 90 90)">
                <circle cx="90" cy="90" r={ring.r} fill="none" stroke="var(--pro-soft)" strokeWidth="8" />
                <circle
                  cx="90"
                  cy="90"
                  r={ring.r}
                  fill="none"
                  stroke={ring.color}
                  strokeWidth="8"
                  strokeLinecap="round"
                  strokeDasharray={`${circumference * ring.pct} ${circumference}`}
                />
              </g>
            );
          })}
        </svg>
      </div>
    </AgentChartCard>
  );
}

function ArcGaugeStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      series: [
        {
          type: "gauge",
          startAngle: 210,
          endAngle: -30,
          min: 0,
          max: 100,
          radius: "92%",
          center: ["50%", "58%"],
          pointer: { show: false },
          progress: { show: true, width: 12, itemStyle: { color: AGENT_COLORS.blue } },
          axisLine: { lineStyle: { width: 12, color: [[1, theme.border]] } },
          axisTick: { show: false },
          splitLine: { show: false },
          axisLabel: { show: false },
          anchor: { show: false },
          detail: {
            valueAnimation: true,
            offsetCenter: [0, "4%"],
            formatter: "{value}%",
            color: theme.fg,
            fontSize: 28,
            fontWeight: 650,
          },
          data: [{ value: 72 }],
        },
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard title="Capacity" subtitle="Seventy-two percent of the current allocation." height={190}>
      <EChartBlock option={option} label="Arc gauge chart" />
    </AgentChartCard>
  );
}

function LinearGaugeStory() {
  return (
    <AgentChartCard title="Goal progress" subtitle="A linear gauge with a clear upper bound." height={160}>
      <div className="agent-linear-gauge">
        <div className="agent-linear-gauge__value">72%</div>
        <div className="agent-linear-gauge__track">
          <div className="agent-linear-gauge__fill" style={{ width: "72%" }} />
        </div>
        <div className="agent-linear-gauge__scale">
          <span>0</span>
          <span>50</span>
          <span>100</span>
        </div>
      </div>
    </AgentChartCard>
  );
}

function SankeyStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      tooltip: { trigger: "item", ...theme.tooltip },
      series: [
        {
          type: "sankey",
          left: 8,
          right: 72,
          top: 4,
          bottom: 4,
          nodeWidth: 7,
          nodeGap: 18,
          draggable: false,
          emphasis: { focus: "adjacency" },
          lineStyle: { color: "gradient", curveness: 0.5, opacity: 0.35 },
          itemStyle: { color: AGENT_COLORS.blue, borderWidth: 0, borderRadius: 4 },
          label: { color: theme.fg, fontSize: 11, position: "right" },
          data: [
            { name: "Visitors", itemStyle: { color: AGENT_COLORS.blue } },
            { name: "Signups", itemStyle: { color: AGENT_COLORS.blue } },
            { name: "Activated", itemStyle: { color: AGENT_COLORS.blue } },
            { name: "Paid", itemStyle: { color: AGENT_COLORS.blue } },
            { name: "Bounced", itemStyle: { color: AGENT_COLORS.blueSoft } },
            { name: "Inactive", itemStyle: { color: AGENT_COLORS.blueSoft } },
          ],
          links: [
            { source: "Visitors", target: "Signups", value: 100 },
            { source: "Visitors", target: "Bounced", value: 48 },
            { source: "Visitors", target: "Inactive", value: 52 },
            { source: "Signups", target: "Activated", value: 50 },
            { source: "Signups", target: "Inactive", value: 30 },
            { source: "Activated", target: "Paid", value: 34 },
            { source: "Activated", target: "Inactive", value: 16 },
          ],
        },
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard
      title="Customer journey"
      subtitle="Half of visitors activate; two-thirds of them convert to paid."
      height={260}
      legend={[{ label: "Flow volume", color: AGENT_COLORS.blueSoft }]}
    >
      <EChartBlock option={option} label="Sankey chart" />
    </AgentChartCard>
  );
}

function ScatterStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      grid: { left: 46, right: 16, top: 12, bottom: 28 },
      tooltip: { trigger: "item", ...theme.tooltip },
      xAxis: {
        type: "value",
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: theme.axis,
        splitLine: { lineStyle: { color: theme.border, opacity: 0.6 } },
      },
      yAxis: {
        type: "value",
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: theme.axis,
        splitLine: { lineStyle: { color: theme.border, opacity: 0.6 } },
      },
      series: [
        {
          type: "scatter",
          symbolSize: 9,
          itemStyle: { color: AGENT_COLORS.blue, opacity: 0.75 },
          data: [
            [12, 32], [18, 41], [22, 36], [28, 55], [34, 48], [41, 62], [46, 58], [52, 72],
            [58, 65], [64, 78], [70, 84], [76, 72], [82, 88], [88, 94], [94, 86],
          ],
        },
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard title="Conversion vs spend" subtitle="Each point is a campaign.">
      <EChartBlock option={option} label="Scatter chart" />
    </AgentChartCard>
  );
}

function HeatmapStory() {
  return (
    <AgentHeatmap
      title="Traffic intensity"
      subtitle="Request intensity by weekday and hour."
      rows={["Mon", "Tue", "Wed"]}
      cols={["09", "12", "15"]}
      values={[
        [31, 78, 62],
        [28, 88, 70],
        [44, 66, 82],
      ]}
    />
  );
}

function SunburstStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      tooltip: { trigger: "item", ...theme.tooltip },
      series: [
        {
          type: "sunburst",
          radius: ["18%", "92%"],
          center: ["50%", "50%"],
          nodeClick: false,
          label: { color: "#fff", fontSize: 10 },
          itemStyle: { borderColor: theme.surface, borderWidth: 2 },
          data: [
            {
              name: "Product",
              itemStyle: { color: AGENT_COLORS.blue },
              children: [
                { name: "Web", value: 42, itemStyle: { color: AGENT_COLORS.blueSoft } },
                { name: "Mobile", value: 28, itemStyle: { color: AGENT_COLORS.bluePale } },
              ],
            },
            {
              name: "Growth",
              itemStyle: { color: AGENT_COLORS.orange },
              children: [
                { name: "SEO", value: 24, itemStyle: { color: "#ffc46b" } },
                { name: "Ads", value: 18, itemStyle: { color: "#ffd89e" } },
              ],
            },
            {
              name: "Support",
              itemStyle: { color: AGENT_COLORS.green },
              children: [{ name: "Docs", value: 16, itemStyle: { color: "#7ee2a8" } }],
            },
          ],
        },
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard title="Budget allocation" subtitle="Teams, then channels." height={250}>
      <EChartBlock option={option} label="Sunburst chart" />
    </AgentChartCard>
  );
}

function DenseSeriesStory() {
  const theme = useAgentChartTheme();
  const values = useMemo(
    () => Array.from({ length: 120 }, (_, index) => 40 + Math.sin(index / 7) * 12 + (index % 11) * 0.8),
    [],
  );
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: {
        ...(axisBase(theme).xAxis as object),
        data: values.map((_, index) => String(index + 1)),
        axisLabel: { ...theme.axis, interval: 23 },
      },
      series: [lineSeries("Sessions", values, AGENT_COLORS.blue, { smooth: 0.12 })],
    }),
    [theme, values],
  );
  return (
    <AgentChartCard title="Dense series" subtitle="120 points without losing the trend.">
      <EChartBlock option={option} label="Dense line chart" />
    </AgentChartCard>
  );
}

function StackedAreaStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS },
      series: [
        lineSeries("Organic", [18, 22, 20, 28, 31, 36], AGENT_COLORS.blue, {
          stack: "total",
          areaStyle: areaStyle(AGENT_COLORS.blue, 0.18),
        }),
        lineSeries("Paid", [12, 15, 14, 18, 20, 24], AGENT_COLORS.blueSoft, {
          stack: "total",
          areaStyle: areaStyle(AGENT_COLORS.blueSoft, 0.18),
        }),
        lineSeries("Referral", [6, 8, 7, 10, 11, 13], AGENT_COLORS.bluePale, {
          stack: "total",
          areaStyle: areaStyle(AGENT_COLORS.bluePale, 0.18),
        }),
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard
      title="Traffic sources"
      subtitle="Stacked area across the first half of the year."
      legend={[
        { label: "Organic", color: AGENT_COLORS.blue },
        { label: "Paid", color: AGENT_COLORS.blueSoft },
        { label: "Referral", color: AGENT_COLORS.bluePale },
      ]}
    >
      <EChartBlock option={option} label="Stacked area chart" />
    </AgentChartCard>
  );
}

function LineTrendStory() {
  return <LineChartStory />;
}

function StackedBarStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      ...axisBase(theme),
      xAxis: { ...(axisBase(theme).xAxis as object), data: MONTHS, boundaryGap: true },
      series: [
        {
          type: "bar",
          name: "Web",
          stack: "total",
          data: [18, 22, 20, 26, 24, 30],
          barWidth: 22,
          itemStyle: { color: AGENT_COLORS.blue, borderRadius: [0, 0, 0, 0] },
        },
        {
          type: "bar",
          name: "Mobile",
          stack: "total",
          data: [12, 15, 14, 19, 18, 23],
          itemStyle: { color: AGENT_COLORS.blueSoft },
        },
        {
          type: "bar",
          name: "Desktop",
          stack: "total",
          data: [8, 10, 9, 13, 12, 16],
          itemStyle: { color: AGENT_COLORS.bluePale, borderRadius: [5, 5, 0, 0] },
        },
      ],
    }),
    [theme],
  );
  return (
    <AgentChartCard
      title="Sessions by device"
      subtitle="Stacked bars with a shared baseline."
      legend={[
        { label: "Web", color: AGENT_COLORS.blue },
        { label: "Mobile", color: AGENT_COLORS.blueSoft },
        { label: "Desktop", color: AGENT_COLORS.bluePale },
      ]}
    >
      <EChartBlock option={option} label="Stacked bar chart" />
    </AgentChartCard>
  );
}

function SparkAreaStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      grid: { left: 46, right: 12, top: 10, bottom: 24 },
      tooltip: { trigger: "axis", ...theme.tooltip },
      xAxis: {
        type: "category",
        boundaryGap: false,
        data: MONTHS,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: theme.axis,
      },
      yAxis: {
        type: "value",
        min: 0,
        max: 100,
        splitNumber: 4,
        axisLine: { show: false },
        axisTick: { show: false },
        axisLabel: { ...theme.axis, formatter: (v: number) => `$${v}K` },
        splitLine: { lineStyle: { color: theme.border, opacity: 0.6 } },
      },
      series: [lineSeries("Revenue", [48, 52, 50, 58, 56, 64], AGENT_COLORS.blue, {
        areaStyle: areaStyle(AGENT_COLORS.blue, 0.18),
      })],
    }),
    [theme],
  );
  return (
    <AgentChartCard
      title="Revenue trend"
      subtitle="Revenue compared with the monthly target."
      height={160}
      width="wide"
      legend={[{ label: "Revenue", color: AGENT_COLORS.blue }]}
    >
      <EChartBlock option={option} label="Revenue trend" />
    </AgentChartCard>
  );
}

function DashboardStory() {
  return (
    <div className="agent-dashboard">
      <div className="agent-dashboard__head">
        <div className="agent-dashboard__title">Quarterly overview</div>
        <div className="agent-dashboard__sub">Headline performance with its supporting trend.</div>
      </div>
      <div className="agent-dashboard__kpis">
        <div className="agent-dashboard__kpi">
          <span>Revenue</span>
          <strong>842,000</strong>
          <em data-dir="up"><ArrowUp size={11} aria-hidden="true" /> +12.4%</em>
        </div>
        <div className="agent-dashboard__kpi">
          <span>Active users</span>
          <strong>18,420</strong>
          <em data-dir="up"><ArrowUp size={11} aria-hidden="true" /> +8.7%</em>
        </div>
      </div>
      <div className="agent-dashboard__chart">
        <div className="agent-dashboard__title">Revenue trend</div>
        <div className="agent-dashboard__sub">Revenue compared with the monthly target.</div>
        <DashboardLineChart />
      </div>
    </div>
  );
}

function RevenueTrendChart() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      grid: { left: 0, right: 0, top: 4, bottom: 0 },
      tooltip: { trigger: "axis", ...theme.tooltip },
      xAxis: { type: "category", show: false, boundaryGap: false, data: MONTHS },
      yAxis: { type: "value", show: false, scale: true },
      series: [lineSeries("Revenue", [48, 52, 50, 58, 56, 64], AGENT_COLORS.blue, {
        areaStyle: areaStyle(AGENT_COLORS.blue, 0.18),
      })],
    }),
    [theme],
  );
  return <EChartBlock option={option} label="Revenue trend" />;
}

function DashboardLineChart() {
  return (
    <div style={{ height: 160 }}>
      <RevenueTrendChart />
    </div>
  );
}

function ChartTableDashboardStory() {
  return (
    <div className="agent-dashboard">
      <div className="agent-dashboard__head">
        <div className="agent-dashboard__title">Performance dashboard</div>
        <div className="agent-dashboard__sub">A chart and its underlying rows, side by side.</div>
      </div>
      <div className="agent-dashboard__split">
        <div className="agent-dashboard__chart">
          <div className="agent-dashboard__title">Revenue trend</div>
          <div className="agent-dashboard__sub">Last six months.</div>
          <DashboardLineChart />
        </div>
        <div className="agent-dashboard__chart">
          <div className="agent-dashboard__title">Top channels</div>
          <table className="agent-dashboard__mini-table">
            <thead>
              <tr>
                <th>Channel</th>
                <th>Revenue</th>
                <th>Share</th>
              </tr>
            </thead>
            <tbody>
              <tr><td>Organic</td><td>$42K</td><td>38%</td></tr>
              <tr><td>Paid</td><td>$28K</td><td>25%</td></tr>
              <tr><td>Referral</td><td>$18K</td><td>16%</td></tr>
              <tr><td>Social</td><td>$12K</td><td>11%</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function ComposedInterfaceStory() {
  return (
    <div className="agent-dashboard">
      <div className="agent-dashboard__head">
        <div className="agent-dashboard__title">Workspace overview</div>
        <div className="agent-dashboard__sub">Metrics, trend and recent activity in one frame.</div>
      </div>
      <div className="agent-dashboard__kpis">
        <div className="agent-dashboard__kpi"><span>Projects</span><strong>24</strong><em data-dir="up"><ArrowUp size={11} aria-hidden="true" /> +3</em></div>
        <div className="agent-dashboard__kpi"><span>Deployments</span><strong>1,284</strong><em data-dir="up"><ArrowUp size={11} aria-hidden="true" /> +18.2%</em></div>
      </div>
      <div className="agent-dashboard__split">
        <div className="agent-dashboard__chart">
          <div className="agent-dashboard__title">Activity</div>
          <SparkAreaStory />
        </div>
        <div className="agent-dashboard__chart">
          <div className="agent-dashboard__title">Recent</div>
          <table className="agent-dashboard__mini-table">
            <tbody>
              <tr><td>API monitor shipped</td><td>2h</td></tr>
              <tr><td>NAS deploy completed</td><td>5h</td></tr>
              <tr><td>Docs updated</td><td>1d</td></tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function NarrowWidgetStory() {
  const theme = useAgentChartTheme();
  const option: EChartsCoreOption = useMemo(
    () => ({
      grid: { left: 0, right: 0, top: 4, bottom: 0 },
      tooltip: { trigger: "axis", ...theme.tooltip },
      xAxis: { type: "category", show: false, boundaryGap: false, data: MONTHS },
      yAxis: { type: "value", show: false, scale: true },
      series: [lineSeries("Uptime", [99.2, 99.4, 99.1, 99.7, 99.6, 99.9], AGENT_COLORS.green, {
        areaStyle: areaStyle(AGENT_COLORS.green, 0.16),
      })],
    }),
    [theme],
  );
  return (
    <AgentChartCard
      title="Uptime"
      subtitle="Last six months"
      value="99.9%"
      delta="+0.3%"
      width="narrow"
      height={120}
    >
      <EChartBlock option={option} label="Narrow widget chart" />
    </AgentChartCard>
  );
}

const metricIcons = {
  revenue: <CircleDollarSign size={16} aria-hidden="true" />,
  conversion: <Percent size={16} aria-hidden="true" />,
  churn: <Activity size={16} aria-hidden="true" />,
  users: <Users size={16} aria-hidden="true" />,
};

function MetricsStory() {
  return (
    <AgentMetrics
      title="Business health"
      subtitle="Current performance compared with the prior period."
      items={[
        { label: "Revenue", value: "$842K", trend: "+12.4%", dir: "up", icon: metricIcons.revenue },
        { label: "Conversion", value: "18%", trend: "+4.8%", dir: "up", icon: metricIcons.conversion },
        { label: "Churn", value: "3.2", trend: "-2.1%", dir: "down", icon: metricIcons.churn },
        { label: "Active users", value: "18K", trend: "+8.7%", dir: "up", icon: metricIcons.users },
      ]}
    />
  );
}

function FinancialMetricsStory() {
  return (
    <AgentMetrics
      title="Financial summary"
      subtitle="Revenue, cost and margin for the current quarter."
      items={[
        { label: "Revenue", value: "$128,420", trend: "+12.4%", dir: "up", icon: metricIcons.revenue },
        { label: "Expenses", value: "$42,180", trend: "+3.2%", dir: "down", icon: metricIcons.churn },
        { label: "Net profit", value: "$86,240", trend: "+18.1%", dir: "up", icon: metricIcons.users },
        { label: "Margin", value: "67.2%", trend: "+2.8%", dir: "up", icon: metricIcons.conversion },
      ]}
    />
  );
}

function NarrowFinancialMetricsStory() {
  return (
    <AgentMetrics
      title="Cash position"
      subtitle="A compact financial readout."
      narrow
      items={[
        { label: "Available", value: "$248,120", trend: "+4.2%", dir: "up" },
        { label: "Committed", value: "$62,400", trend: "-1.8%", dir: "down" },
        { label: "Runway", value: "18 mo", trend: "+2 mo", dir: "up" },
      ]}
    />
  );
}

function WideFinancialMetricsStory() {
  return (
    <AgentMetrics
      title="Portfolio performance"
      subtitle="Four columns for a wide dashboard slot."
      wide
      items={[
        { label: "Revenue", value: "$842K", trend: "+12.4%", dir: "up", icon: metricIcons.revenue },
        { label: "Conversion", value: "18%", trend: "+4.8%", dir: "up", icon: metricIcons.conversion },
        { label: "Churn", value: "3.2", trend: "-2.1%", dir: "down", icon: metricIcons.churn },
        { label: "Active users", value: "18K", trend: "+8.7%", dir: "up", icon: metricIcons.users },
      ]}
    />
  );
}

function RouteMetricsStory() {
  return (
    <section className="agent-route-card">
      <div className="agent-chart-card__title">Route metrics</div>
      <div className="agent-chart-card__sub">Latency and error rate by route.</div>
      <div className="agent-route">
        {[
          ["/api/workspace/counts", "GET", "12 ms", "0.01%"],
          ["/api/nodes", "GET", "18 ms", "0.02%"],
          ["/api/deploy", "POST", "240 ms", "0.12%"],
          ["/api/events", "GET", "26 ms", "0.00%"],
        ].map(([route, method, latency, errors]) => (
          <div key={route} className="agent-route__row">
            <div>
              <div className="agent-route__name">{route}</div>
              <div className="agent-route__meta">{method} · last 24h</div>
            </div>
            <div className="agent-route__value">
              {latency}
              <small>{errors} errors</small>
            </div>
          </div>
        ))}
      </div>
    </section>
  );
}

const TABLE_COLUMNS = [
  { key: "name", label: "Project" },
  { key: "status", label: "Status" },
  { key: "owner", label: "Owner" },
  { key: "updated", label: "Updated", numeric: true },
];

const TABLE_ROWS = [
  ["PEYT Chat", "Active", "TiantianYZJ", "2h ago"],
  ["PEYT Dashboard", "Active", "Alex Chen", "5h ago"],
  ["XiatianAI", "Active", "Alex Chen", "1d ago"],
  ["Docs", "Draft", "TiantianYZJ", "3d ago"],
  ["ChatMail", "Paused", "TiantianYZJ", "1w ago"],
];

function DataTableStory() {
  return (
    <AgentTableCard
      title="Projects"
      subtitle="All projects in the workspace."
      columns={TABLE_COLUMNS}
      rows={TABLE_ROWS}
    />
  );
}

function SecondaryTableStory() {
  return (
    <AgentTableCard
      title="Recent deployments"
      subtitle="A quieter table for secondary content."
      secondary
      columns={[
        { key: "service", label: "Service" },
        { key: "env", label: "Env" },
        { key: "result", label: "Result", numeric: true },
      ]}
      rows={[
        ["dash", "production", "success"],
        ["api", "production", "success"],
        ["preview", "staging", "failed"],
      ]}
    />
  );
}

function FilterableSecondaryTableStory() {
  const [query, setQuery] = useState("");
  const rows = TABLE_ROWS.filter((row) => String(row[0]).toLowerCase().includes(query.toLowerCase()));
  return (
    <AgentTableCard
      title="Projects"
      subtitle="Filter as you type."
      secondary
      filter
      filterValue={query}
      onFilter={setQuery}
      columns={TABLE_COLUMNS}
      rows={rows}
    />
  );
}

function FinancialRankingTableStory() {
  return (
    <AgentTableCard
      title="Revenue ranking"
      subtitle="Accounts ordered by revenue."
      columns={[
        { key: "account", label: "Account" },
        { key: "plan", label: "Plan" },
        { key: "revenue", label: "Revenue", numeric: true },
        { key: "growth", label: "Growth", numeric: true },
      ]}
      rows={[
        ["Northwind", "Enterprise", "$248,000", "+18.4%"],
        ["Acme Corp", "Enterprise", "$196,400", "+12.1%"],
        ["Globex", "Growth", "$84,200", "+8.7%"],
        ["Initech", "Starter", "$24,800", "-2.3%"],
      ]}
    />
  );
}

function FilterableCatalogTableStory() {
  const [query, setQuery] = useState("");
  const items = [
    ["Atlas UI", "Design system", "$49"],
    ["Nimbus", "Hosting", "$29"],
    ["Orbit", "Analytics", "$19"],
    ["Pulse", "Monitoring", "$39"],
  ];
  const rows = items.filter((row) => row.join(" ").toLowerCase().includes(query.toLowerCase()));
  return (
    <AgentTableCard
      title="Catalog"
      subtitle="Filter products by name or category."
      filter
      filterValue={query}
      onFilter={setQuery}
      columns={[
        { key: "name", label: "Product" },
        { key: "category", label: "Category" },
        { key: "price", label: "Price", numeric: true },
      ]}
      rows={rows}
    />
  );
}

function MarketMetricsTableStory() {
  return (
    <AgentTableCard
      title="Market metrics"
      subtitle="Prices, volume and change."
      columns={[
        { key: "symbol", label: "Symbol" },
        { key: "price", label: "Price", numeric: true },
        { key: "change", label: "Change", numeric: true },
        { key: "volume", label: "Volume", numeric: true },
      ]}
      rows={[
        ["BTC", "$67,420", "+2.4%", "18.2B"],
        ["ETH", "$3,840", "+1.8%", "9.4B"],
        ["SOL", "$172.40", "-0.7%", "3.1B"],
        ["AVAX", "$38.20", "+4.2%", "820M"],
      ]}
    />
  );
}

function EmptyTableStory() {
  return (
    <AgentTableCard
      title="Deployments"
      subtitle="Nothing has been deployed yet."
      columns={[
        { key: "service", label: "Service" },
        { key: "env", label: "Env" },
        { key: "result", label: "Result" },
      ]}
      rows={[]}
      empty
    />
  );
}

function ComparisonListStory() {
  return (
    <AgentComparisonList
      title="Channel comparison"
      subtitle="Revenue contribution by channel."
      items={[
        { name: "Organic", value: "$42K", pct: 0.82 },
        { name: "Paid", value: "$28K", pct: 0.58 },
        { name: "Referral", value: "$18K", pct: 0.38 },
        { name: "Social", value: "$12K", pct: 0.24 },
        { name: "Email", value: "$8K", pct: 0.16 },
      ]}
    />
  );
}

function KpiGridStory({ variant }: { variant: string }) {
  const base = [
    { label: "Monthly revenue", value: "$128K", trend: "+12.4%", dir: "up" as const, series: [18, 22, 20, 26, 24, 30, 36] },
    { label: "Active customers", value: "2,847", trend: "+3.1%", dir: "up" as const, series: [22, 24, 23, 27, 29, 28, 31] },
    { label: "Net retention", value: "114.2%", trend: "+1.8%", dir: "up" as const, series: [96, 98, 97, 102, 106, 110, 114] },
    { label: "Churn rate", value: "1.9%", trend: "-0.4%", dir: "down" as const, series: [3.2, 2.8, 2.6, 2.4, 2.2, 2.0, 1.9], color: AGENT_COLORS.red },
  ];
  let items = base.map((item) => ({ ...item, icon: undefined }));
  if (variant === "single-metric") items = items.slice(0, 1);
  if (variant === "flat-series") items = items.map((item) => ({ ...item, series: item.series.map(() => 24) }));
  if (variant === "partial-history") items = items.map((item) => ({ ...item, series: item.series.slice(0, 3) }));
  if (variant === "full-currency-values") {
    items = items.map((item, index) => ({
      ...item,
      value: index === 0 ? "$128,420.00" : index === 1 ? "2,847" : index === 2 ? "114.20%" : "1.90%",
    }));
  }
  return (
    <AgentKpiSection
      title={variant === "wide-panel" ? "Revenue overview · wide" : "Revenue overview"}
      subtitle="Each number carries the series it came from."
      items={items}
    />
  );
}

function MeterListStory() {
  return (
    <AgentMeterList
      title="Workspace capacity"
      subtitle="Quantities with meaningful lower and upper bounds."
      items={[
        { label: "Storage", value: "36", pct: 0.72, desc: "36 GB of 50 GB used", tone: "warning" },
        { label: "Automations", value: "58%", pct: 0.58, desc: "Monthly automation allowance", tone: "accent" },
        { label: "Availability", value: "99%", pct: 0.99, desc: "Within the healthy range", tone: "success" },
      ]}
    />
  );
}

export function AgentDataVizDemo({ slug }: { slug: string }) {
  switch (slug) {
    case "line-chart":
      return lineChartDemo();
    case "multi-series-line-chart":
      return <MultiSeriesStory />;
    case "live-line-chart":
      return <LiveLineStory />;
    case "profit-loss-line-chart":
      return <ProfitLossStory />;
    case "area-chart":
      return <AreaStory />;
    case "bar-chart":
      return <BarStory />;
    case "composed-chart":
      return <ComposedStory />;
    case "candlestick-chart":
      return <CandlestickStory />;
    case "horizontal-bar-chart":
      return <HorizontalBarStory />;
    case "pie-chart":
      return <PieStory />;
    case "semantic-color-pie-chart":
      return <PieStory semantic />;
    case "donut-chart":
      return <PieStory donut />;
    case "vertical-funnel-chart":
      return <FunnelStory />;
    case "horizontal-funnel-chart":
      return <FunnelStory horizontal />;
    case "radar-chart":
      return <RadarStory />;
    case "radial-chart":
      return <RadialStory />;
    case "arc-gauge-chart":
      return <ArcGaugeStory />;
    case "linear-gauge-chart":
      return <LinearGaugeStory />;
    case "sankey-chart":
      return <SankeyStory />;
    case "scatter-chart":
      return <ScatterStory />;
    case "heatmap":
      return <HeatmapStory />;
    case "sunburst-chart":
      return <SunburstStory />;
    case "dense-series":
      return <DenseSeriesStory />;
    case "chart-area-stacked":
      return <StackedAreaStory />;
    case "chart-line-trend":
      return <LineTrendStory />;
    case "chart-stacked-bar":
      return <StackedBarStory />;
    case "dashboard":
      return <DashboardStory />;
    case "chart-and-table-dashboard":
      return <ChartTableDashboardStory />;
    case "composed-interface":
      return <ComposedInterfaceStory />;
    case "narrow-widget":
      return <NarrowWidgetStory />;
    case "metrics":
      return <MetricsStory />;
    case "financial-metrics":
      return <FinancialMetricsStory />;
    case "narrow-financial-metrics":
      return <NarrowFinancialMetricsStory />;
    case "wide-financial-metrics":
      return <WideFinancialMetricsStory />;
    case "route-metrics":
      return <RouteMetricsStory />;
    case "data-table":
      return <DataTableStory />;
    case "secondary-table":
      return <SecondaryTableStory />;
    case "filterable-secondary-table":
      return <FilterableSecondaryTableStory />;
    case "financial-ranking-table":
      return <FinancialRankingTableStory />;
    case "filterable-catalog-table":
      return <FilterableCatalogTableStory />;
    case "market-metrics-table":
      return <MarketMetricsTableStory />;
    case "empty-table":
      return <EmptyTableStory />;
    case "comparison-list":
      return <ComparisonListStory />;
    case "kpi-grid-default":
      return <KpiGridStory variant="default" />;
    case "kpi-grid-single-metric":
      return <KpiGridStory variant="single-metric" />;
    case "kpi-grid-flat-series":
      return <KpiGridStory variant="flat-series" />;
    case "kpi-grid-partial-history":
      return <KpiGridStory variant="partial-history" />;
    case "kpi-grid-wide-panel":
      return <KpiGridStory variant="wide-panel" />;
    case "kpi-grid-full-currency-values":
      return <KpiGridStory variant="full-currency-values" />;
    case "meter-list-default":
      return <MeterListStory />;
    default:
      return null;
  }
}