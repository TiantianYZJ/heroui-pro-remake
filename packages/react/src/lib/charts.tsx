// ECharts 按需注册模块（看板前端组 2026-12-01）：折线卡 / 统计卡的图表渲染统一走这里。
//
// 体积口径（按需注册，不引全量 echarts）：只注册本次用到的
// LineChart（渐变面积折线）与 GaugeChart（统计卡仪表盘式状态环）、
// Grid/Tooltip 两个组件与 CanvasRenderer（全量入口会 import 整个 echarts 包，禁用）。
//
// 绑定层口径：echarts-for-react 已按指令安装，但其 v3.1.0 的初始化序列是
// 「建空实例 → 等 echarts 的 'finished' 事件 → 才 setOption」；本仓 dev 环境实测
// （echarts 5.6 与 6.1 同样）：空实例与真实渲染都不派发 'finished'，初始化 Promise
// 永不 resolve，画布停在空 div（canvas 永远不出现）。故渲染宿主用下方自绘 EChart
// 组件（init + setOption + ResizeObserver + dispose，不依赖任何库内部事件），
// echarts 本体（按需注册）仍是实际渲染引擎。
//
// 配色口径：
// - 糖果配色（清新活力）：CANDY 里一组中亮度马卡龙色，浅/深主题都可读；
//   折线卡按卡 id 稳定取色（pickCandy），同屏多张卡色彩错开但每次渲染一致。
// - 文字 / 边框 / 提示浮层颜色走当前生效的语义 token（readChartTheme 在 option 构建时
//   读 html 计算样式，HeroUI 名优先、Primer 名兼容回退），浅深主题翻转由
//   useColorModePref 的 resolved 参与 option 重建驱动（canvas 里的颜色是落笔时
//   定格的，主题切换必须重画一次）。
import { useEffect, useRef } from "react";
import * as echarts from "echarts/core";
import type { ECharts } from "echarts/core";
import { GaugeChart, LineChart } from "echarts/charts";
import { GridComponent, TooltipComponent } from "echarts/components";
import { CanvasRenderer } from "echarts/renderers";
import type { EChartsCoreOption } from "echarts/core";

echarts.use([CanvasRenderer, GaugeChart, GridComponent, LineChart, TooltipComponent]);

export { echarts };
export type { EChartsCoreOption };

/**
 * 图表宿主（echarts-for-react 的本地替代绑定层）：挂载时 init，容器尺寸变化
 * （RGL 拖拽/缩放/窗口变化）经 ResizeObserver 自动 resize，卸载时 dispose。
 * option 变化（数据刷新 / 主题翻转）→ notMerge setOption 整体替换，不留旧系列残影。
 */
export function EChart(props: {
  option: EChartsCoreOption;
  className?: string;
  ariaLabel?: string;
}) {
  const ref = useRef<HTMLDivElement | null>(null);
  const instRef = useRef<ECharts | null>(null);

  useEffect(() => {
    const el = ref.current;
    if (el === null) return;
    const inst = echarts.init(el);
    instRef.current = inst;
    const ro = new ResizeObserver(() => inst.resize());
    ro.observe(el);
    return () => {
      ro.disconnect();
      inst.dispose();
      instRef.current = null;
    };
  }, []);

  useEffect(() => {
    instRef.current?.setOption(props.option, true);
  }, [props.option]);

  return <div ref={ref} className={props.className} role="img" aria-label={props.ariaLabel} />;
}

/** 糖果配色（清新活力）：折线卡 / 状态环的点缀色。 */
export const CANDY = [
  "#22D3EE", // 青
  "#8B5CF6", // 紫
  "#F472B6", // 粉
  "#34D399", // 薄荷绿
  "#FBBF24", // 杏黄
  "#60A5FA", // 天蓝
] as const;

/** 卡 id → 糖果色（稳定哈希：同一张卡每次渲染同色，不同卡尽量错开）。 */
export function pickCandy(seed: string): string {
  let h = 0;
  for (let i = 0; i < seed.length; i++) {
    h = (h * 31 + seed.charCodeAt(i)) >>> 0;
  }
  return CANDY[h % CANDY.length];
}

/** 6 位 hex → 加透明度的 hex8（渐变面积用；ECharts 原生支持 #RRGGBBAA）。 */
function withAlpha(color: string, alphaHex: string): string {
  return `${color}${alphaHex}`;
}

/** 图表主题（option 构建时从 html 计算样式读 token；canvas 读不到 CSS 变量）。 */
export interface ChartTheme {
  fg: string;
  muted: string;
  border: string;
  surface: string;
}

/**
 * 读当前生效的语义 token。2026-12-02 起宿主页由 HeroUI 主题供色，实际定义的是
 * --foreground / --muted / --border / --surface / --background；旧的 Primer 名
 * （--fgColor-*）在无 token 桥时为空。只读旧名会把图表硬编码成浅色（深色卡面上
 * 环心数字/#1f2328 几乎不可见），所以 HeroUI 名优先、Primer 名仅作兼容回退。
 */
export function readChartTheme(): ChartTheme {
  const cs = getComputedStyle(document.documentElement);
  const pick = (hero: string, legacy: string, fallback: string): string => {
    const primary = cs.getPropertyValue(hero).trim();
    if (primary !== "") return primary;
    const old = cs.getPropertyValue(legacy).trim();
    return old !== "" ? old : fallback;
  };
  return {
    fg: pick("--foreground", "--fgColor-default", "#1f2328"),
    muted: pick("--muted", "--fgColor-muted", "#59636e"),
    border: pick("--border", "--borderColor-default", "#d1d9e0"),
    surface: pick("--surface", "--bgColor-default", "#ffffff"),
  };
}

/* ---------------------------------------------------------------- 折线卡 option */

/**
 * prefers-reduced-motion：系统开了「减少动态效果」时，图表不做入场动画——
 * 命中给 animation:false 并把时长/缓动一并归零；未命中返回空对象（保持现状）。
 * 构造 option 时读一次系统设置即可，不做全局监听（下次数据/主题重建时自然生效）。
 */
function motionOption(): Partial<EChartsCoreOption> {
  const reduce =
    typeof window !== "undefined" &&
    window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  return reduce ? { animation: false, animationDuration: 0, animationEasing: "linear" } : {};
}

/**
 * 渐变面积折线：糖果色描线 + 自上而下渐隐的面积填充，轴全部隐藏（卡内小图不占空间），
 * 悬停出 axis 提示看具体值。数据口径与旧内联 SVG 版一致（0..n 等距）。
 */
export function buildSparkOption(
  series: number[],
  color: string,
  theme: ChartTheme,
): EChartsCoreOption {
  const area = new echarts.graphic.LinearGradient(0, 0, 0, 1, [
    { offset: 0, color: withAlpha(color, "40") },
    { offset: 1, color: withAlpha(color, "00") },
  ]);
  return {
    animationDuration: 200,
    ...motionOption(),
    grid: { left: 2, right: 2, top: 8, bottom: 2 },
    tooltip: {
      trigger: "axis",
      confine: true,
      backgroundColor: theme.surface,
      borderColor: theme.border,
      textStyle: { color: theme.fg, fontSize: 12 },
      formatter: (params: unknown): string => {
        // axis 触发时 params 是数组，取最后一项的值
        const list = Array.isArray(params) ? params : [params];
        const last = list[list.length - 1] as { data?: unknown } | undefined;
        const v = last?.data;
        return typeof v === "number" ? (Number.isInteger(v) ? String(v) : v.toFixed(2)) : "—";
      },
    },
    xAxis: {
      type: "category",
      show: false,
      boundaryGap: false,
      data: series.map((_, i) => i),
    },
    yAxis: { type: "value", show: false, scale: true },
    series: [
      {
        type: "line",
        data: series,
        smooth: 0.35,
        // 点少时显点（旧版单点也画圆点），点多只留线（hover 才见 symbol）
        showSymbol: series.length <= 2,
        symbol: "circle",
        symbolSize: 6,
        lineStyle: { width: 2, color },
        itemStyle: { color },
        areaStyle: { color: area },
      },
    ],
  };
}

/* ---------------------------------------------------------------- 统计卡 option */

/**
 * 仪表盘式状态环：数值落在 0–100 时按占比画进度弧（满环 = 100），弧色取糖果渐变，
 * 其余区间夹到 0/1；环心显示统计值本身。非数字值不走这里（渲染层回落纯文本）。
 */
export function buildStatGaugeOption(
  display: string,
  value: number,
  theme: ChartTheme,
): EChartsCoreOption {
  // 0–100 按占比；0 以下压 0，超过 100 视为饱和满环
  const ratio = Math.max(0, Math.min(1, value / 100));
  const arc = new echarts.graphic.LinearGradient(0, 0, 1, 0, [
    { offset: 0, color: CANDY[1] },
    { offset: 1, color: CANDY[0] },
  ]);
  return {
    ...motionOption(),
    series: [
      {
        type: "gauge",
        startAngle: 90,
        endAngle: -270,
        radius: "92%",
        center: ["50%", "50%"],
        pointer: { show: false },
        axisTick: { show: false },
        splitLine: { show: false },
        axisLabel: { show: false },
        axisLine: {
          lineStyle: { width: 10, color: [[1, theme.border]] },
        },
        progress: {
          show: true,
          width: 10,
          roundCap: true,
          itemStyle: { color: arc },
        },
        data: [{ value: ratio * 100 }],
        detail: {
          valueAnimation: false,
          formatter: () => display,
          color: theme.fg,
          fontSize: 24,
          fontWeight: 600,
          offsetCenter: [0, 0],
          overflow: "truncate",
          width: 120,
        },
      },
    ],
  };
}
