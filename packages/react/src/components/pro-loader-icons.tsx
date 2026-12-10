// HeroUI Pro 复刻 · Loader 的 14 个指示图形（2026-12-05）
// 几何全部来自公开 Storybook 的计算样式 / 渲染结果：
// ring 24×24 描边 2.5 / classic 12 齿（5.76×1.92 rx0.96）/ dots 三点 / pulse r4.8
// scan 18×18 方框 + 横线 / grid 16×16 九宫格 4 单位 / shuffle 三块 9×9 方块
// wave 五根 2.4×24 圆角柱 / sparkle 五颗星 21×21 / atom 三环 r7.6 描边 0.8
// morph 18 点圆周形变 / helix 球面点阵 / twist 纬度环 / infinity 8 字 42×28。
import type { CSSProperties } from "react";

export type ProLoaderVariant =
  | "ring"
  | "classic"
  | "dots"
  | "pulse"
  | "scan"
  | "grid"
  | "shuffle"
  | "wave"
  | "sparkle"
  | "atom"
  | "morph"
  | "helix"
  | "twist"
  | "infinity";

type IndicatorProps = {
  variant: ProLoaderVariant;
  viewBox: string;
  children: React.ReactNode;
};

function Indicator({ variant, viewBox, children }: IndicatorProps) {
  return (
    <svg
      aria-hidden="true"
      focusable="false"
      className={`pro-loader__indicator pro-loader__indicator--${variant}`}
      viewBox={viewBox}
    >
      {children}
    </svg>
  );
}

/** 圆环：底环 20% + 1/4 弧；整圈 0.8s 匀速旋转（官方 24s 转 10800°）。 */
function RingIndicator() {
  return (
    <Indicator variant="ring" viewBox="0 0 24 24">
      <g fill="none" stroke="currentColor" strokeWidth={2.5}>
        <circle className="pro-loader__track" cx={12} cy={12} r={10} />
        <path className="pro-loader__ring-arc" d="M22 12A10 10 0 0 1 11.71 22" strokeLinecap="round" />
      </g>
    </Indicator>
  );
}

const CLASSIC_ANGLES = Array.from({ length: 12 }, (_, i) => i * 30);

/** 经典 12 齿：每齿 100ms 步进，1.2s 一轮透明度由 1 压到 0.15。 */
function ClassicIndicator() {
  return (
    <Indicator variant="classic" viewBox="-12 -12 24 24">
      <g fill="currentColor">
        {CLASSIC_ANGLES.map((angle, i) => (
          <rect
            key={angle}
            className="pro-loader__classic-bar"
            x={6.02}
            y={-0.96}
            width={5.76}
            height={1.92}
            rx={0.96}
            transform={`rotate(${angle})`}
            style={{ animationDelay: `${-i * 100}ms` }}
          />
        ))}
      </g>
    </Indicator>
  );
}

const DOTS = [4, 12, 20];

/** 三点：r2.6，1.2s 一轮，相邻相差 120ms。 */
function DotsIndicator() {
  return (
    <Indicator variant="dots" viewBox="0 0 24 24">
      <g fill="currentColor">
        {DOTS.map((cx, i) => (
          <circle
            key={cx}
            className="pro-loader__dots-dot"
            cx={cx}
            cy={12}
            r={2.6}
            style={{ animationDelay: `${-i * 120}ms` }}
          />
        ))}
      </g>
    </Indicator>
  );
}

/** 单点呼吸：r4.8，1.4s；scale 0.92→1，透明度 0.45→1。 */
function PulseIndicator() {
  return (
    <Indicator variant="pulse" viewBox="0 0 24 24">
      <circle className="pro-loader__pulse-dot" cx={12} cy={12} r={4.8} fill="currentColor" />
    </Indicator>
  );
}

/** 扫描：18×18 圆角方框，横线上下扫 ±5.5（1.8s）。 */
function ScanIndicator() {
  return (
    <Indicator variant="scan" viewBox="0 0 24 24">
      <g fill="none" stroke="currentColor">
        <rect className="pro-loader__track" x={3} y={3} width={18} height={18} strokeWidth={2} />
        <path className="pro-loader__scan-line" d="M7.5 12H16.5" strokeLinecap="round" strokeWidth={2.5} />
      </g>
    </Indicator>
  );
}

const GRID_CELLS = [
  { x: 0, y: 0, d: 0 },
  { x: 6, y: 0, d: 1 },
  { x: 12, y: 0, d: 2 },
  { x: 0, y: 6, d: 1 },
  { x: 6, y: 6, d: 2 },
  { x: 12, y: 6, d: 3 },
  { x: 0, y: 12, d: 2 },
  { x: 6, y: 12, d: 3 },
  { x: 12, y: 12, d: 4 },
];

/** 九宫格：对角线成组，每组错开 120ms，640ms 一轮。 */
function GridIndicator() {
  return (
    <Indicator variant="grid" viewBox="0 0 16 16">
      <g fill="currentColor">
        {GRID_CELLS.map((cell) => (
          <rect
            key={`${cell.x}-${cell.y}`}
            className="pro-loader__grid-cell"
            x={cell.x}
            y={cell.y}
            width={4}
            height={4}
            style={{ animationDelay: `${-cell.d * 120}ms` }}
          />
        ))}
      </g>
    </Indicator>
  );
}

const SHUFFLE_TILES = [
  { x: 0, y: 0 },
  { x: 11, y: 0 },
  { x: 11, y: 11 },
];

/** 三块方块在三个角之间轮转，每块 1.2s 走一步（整轮 3.6s）。 */
function ShuffleIndicator() {
  return (
    <Indicator variant="shuffle" viewBox="0 0 24 24">
      <g fill="currentColor">
        {SHUFFLE_TILES.map((tile, i) => (
          <rect
            key={`${tile.x}-${tile.y}`}
            className="pro-loader__shuffle-tile"
            x={2}
            y={2}
            width={9}
            height={9}
            style={
              {
                "--pro-loader-tile-x": `${tile.x}px`,
                "--pro-loader-tile-y": `${tile.y}px`,
                animationDelay: `${-i * 1200}ms`,
              } as CSSProperties
            }
          />
        ))}
      </g>
    </Indicator>
  );
}

const WAVE_BARS = [0, 5.4, 10.8, 16.2, 21.6];

/** 声波：五根 2.4 宽圆角柱，180ms 错峰，900ms 一轮。 */
function WaveIndicator() {
  return (
    <Indicator variant="wave" viewBox="0 0 24 24">
      <g fill="currentColor">
        {WAVE_BARS.map((x, i) => (
          <rect
            key={x}
            className="pro-loader__wave-bar"
            x={x}
            y={0}
            width={2.4}
            height={24}
            rx={1.2}
            style={{ animationDelay: `${-i * 180}ms` }}
          />
        ))}
      </g>
    </Indicator>
  );
}

const SPARKLE_STARS = [
  "M10.5 2.66C11.08 6.74 13.42 9.08 17.5 9.66C13.42 10.24 11.08 12.58 10.5 16.66C9.92 12.58 7.58 10.24 3.5 9.66C7.58 9.08 9.92 6.74 10.5 2.66Z",
  "M3.78 0.77C4.1 3.02 5.38 4.3 7.63 4.62C5.38 4.94 4.1 6.22 3.78 8.47C3.46 6.22 2.18 4.94 -0.07 4.62C2.18 4.3 3.46 3.02 3.78 0.77Z",
  "M17.22 2.31C17.48 4.15 18.53 5.2 20.37 5.46C18.53 5.72 17.48 6.77 17.22 8.61C16.96 6.77 15.91 5.72 14.07 5.46C15.91 5.2 16.96 4.15 17.22 2.31Z",
  "M16.38 12.11C16.7 14.36 17.98 15.64 20.23 15.96C17.98 16.28 16.7 17.56 16.38 19.81C16.06 17.56 14.78 16.28 12.53 15.96C14.78 15.64 16.06 14.36 16.38 12.11Z",
  "M4.62 13.58C4.85 15.21 5.79 16.15 7.42 16.38C5.79 16.61 4.85 17.55 4.62 19.18C4.39 17.55 3.45 16.61 1.82 16.38C3.45 16.15 4.39 15.21 4.62 13.58Z",
];

/** 星芒：五颗星各自缩放闪烁，196ms 错峰，980ms 一轮。 */
function SparkleIndicator() {
  return (
    <Indicator variant="sparkle" viewBox="0 0 21 21">
      <g fill="currentColor">
        {SPARKLE_STARS.map((d, i) => (
          <path
            key={d}
            className="pro-loader__sparkle-star"
            d={d}
            style={{ animationDelay: `${-i * 196}ms` }}
          />
        ))}
      </g>
    </Indicator>
  );
}

const ATOM_RINGS = [90, -30, 30];

/** 原子：三圈椭圆环依次翻面（scaleY 1→0.12），600ms 一轮，200ms 错峰。 */
function AtomIndicator() {
  return (
    <Indicator variant="atom" viewBox="0 0 16 16">
      <g fill="none" stroke="currentColor" strokeWidth={0.8}>
        <circle cx={8} cy={8} r={7.6} />
        {ATOM_RINGS.map((angle, i) => (
          <g key={angle} transform={`rotate(${angle} 8 8)`}>
            <circle
              className="pro-loader__atom-ring"
              cx={8}
              cy={8}
              r={7.6}
              style={{ animationDelay: `${-i * 200}ms` }}
            />
          </g>
        ))}
      </g>
    </Indicator>
  );
}

// 18 个点：圆周 (8,8) r5.67 起步，方形 / 三角形各自的目标位移（官方内联 --_square / --_triangle）。
const MORPH_DOTS: Array<[number, number, number, number, number, number]> = [
  [8, 2.33, 0, 0.95, 0, 0.45],
  [9.939, 2.672, 0.16, 0.61, -1, 1.75],
  [11.645, 3.657, 0.54, -0.38, -1.76, 2.42],
  [12.91, 5.165, -0.19, -0.3, -2.09, 2.56],
  [13.584, 7.015, -0.86, -0.06, -1.82, 2.35],
  [13.584, 8.985, -0.86, 0.07, -0.88, 2.03],
  [12.91, 10.835, -0.19, 0.3, 0.74, 1.82],
  [11.645, 12.343, 0.54, 0.38, 0.12, 0.32],
  [9.939, 13.328, 0.16, -0.61, -0.06, -0.67],
  [8, 13.67, 0, -0.95, 0, -1.01],
  [6.061, 13.328, -0.16, -0.61, 0.06, -0.67],
  [4.355, 12.343, -0.55, 0.38, -0.12, 0.32],
  [3.09, 10.835, 0.19, 0.3, -0.74, 1.82],
  [2.416, 8.985, 0.86, 0.07, 0.88, 2.03],
  [2.416, 7.015, 0.86, -0.06, 1.82, 2.35],
  [3.09, 5.165, 0.19, -0.3, 2.09, 2.55],
  [4.355, 3.657, -0.55, -0.38, 1.76, 2.42],
  [6.061, 2.672, -0.16, 0.61, 1, 1.75],
];

/** 形变：圆 → 方 → 三角，1.1s 一轮；整体另有 3.3s 的呼吸缩放。 */
function MorphIndicator() {
  return (
    <Indicator variant="morph" viewBox="0 0 16 16">
      <g className="pro-loader__morph-dots" fill="currentColor">
        {MORPH_DOTS.map(([cx, cy, sx, sy, tx, ty]) => (
          <circle
            key={`${cx}-${cy}`}
            className="pro-loader__morph-dot"
            cx={cx}
            cy={cy}
            r={0.68}
            style={
              {
                "--pro-loader-morph-sx": `${sx}px`,
                "--pro-loader-morph-sy": `${sy}px`,
                "--pro-loader-morph-tx": `${tx}px`,
                "--pro-loader-morph-ty": `${ty}px`,
              } as CSSProperties
            }
          />
        ))}
      </g>
    </Indicator>
  );
}

// 球面点阵：17 层，层距 0.854，赤道半径 7.6（y=10 处最大）。
const HELIX_ROWS = Array.from({ length: 17 }, (_, i) => {
  const y = 3.167 + i * 0.854;
  const ratio = (y - 10) / 7.26;
  const radius = 7.6 * Math.sqrt(Math.max(0, 1 - ratio * ratio));
  return { y, radius };
});

/** 螺旋：每层的点在水平方向来回摆（投影成圆周），配深度透明度；2.86s 一轮。 */
function HelixIndicator() {
  return (
    <Indicator variant="helix" viewBox="0 0 20 20">
      <g fill="currentColor">
        {HELIX_ROWS.map((row, i) =>
          [0, 1].map((k) => (
            <g key={`${i}-${k}`} transform={`translate(10 ${row.y.toFixed(3)})`}>
              <g
                className="pro-loader__helix-orbit"
                style={
                  {
                    "--pro-loader-helix-r": `${row.radius.toFixed(2)}px`,
                    animationDelay: `${-(i * 97 + k * 1428)}ms`,
                  } as CSSProperties
                }
              >
                <circle
                  className="pro-loader__helix-dot"
                  cx={0}
                  cy={0}
                  r={(0.26 + (row.radius / 7.6) * 0.34).toFixed(3)}
                  style={
                    {
                      "--pro-loader-helix-op": (0.16 + (row.radius / 7.6) * 0.4).toFixed(3),
                      "--pro-loader-helix-lift": `${(row.radius * 0.32).toFixed(2)}px`,
                      animationDelay: `${-(i * 97 + k * 1428)}ms`,
                    } as CSSProperties
                  }
                />
              </g>
            </g>
          )),
        )}
      </g>
    </Indicator>
  );
}

// 纬线环：8 层，上下压扁 0.343，每层 9 个点。
const TWIST_RINGS = Array.from({ length: 8 }, (_, i) => {
  const y = 10 + (i - 3.5) * 2.24;
  const ratio = (y - 10) / 9.6;
  return { y, radius: 7.4 * Math.sqrt(Math.max(0, 1 - ratio * ratio)) };
});
const TWIST_ANGLES = Array.from({ length: 9 }, (_, i) => i * 40);

/** 扭转：8 层压扁的点环持续旋转（1.38s 一圈），层间错峰。 */
function TwistIndicator() {
  return (
    <Indicator variant="twist" viewBox="0 0 20 20">
      <g fill="currentColor">
        {TWIST_RINGS.map((ring, i) => (
          <g key={ring.y} transform={`translate(10 ${ring.y.toFixed(2)}) scale(1 0.343)`}>
            <g
              className="pro-loader__twist-slab"
              style={{ animationDelay: `${-i * 165}ms` }}
            >
              {TWIST_ANGLES.map((angle) => {
                const rad = (angle * Math.PI) / 180;
                const x = ring.radius * Math.cos(rad);
                const y = ring.radius * Math.sin(rad);
                const depth = (Math.sin(rad) + 1) / 2;
                return (
                  <circle
                    key={angle}
                    className="pro-loader__twist-dot"
                    cx={x.toFixed(2)}
                    cy={y.toFixed(2)}
                    r={(0.3 + depth * 0.42).toFixed(2)}
                    style={
                      {
                        "--pro-loader-twist-op": (0.4 + depth * 0.5).toFixed(2),
                      } as CSSProperties
                    }
                  />
                );
              })}
            </g>
          </g>
        ))}
      </g>
    </Indicator>
  );
}

const COMET_COUNT = 6;

/** 8 字无限：轨道描边 2.75，六个彗尾沿路径行进（1.2s 一圈，尾迹相差 40ms）。 */
function InfinityIndicator() {
  return (
    <Indicator variant="infinity" viewBox="7 0 42 28">
      <g fill="none" stroke="currentColor" strokeWidth={2.75}>
        <path
          className="pro-loader__track"
          d="M28 14C33 5 47 5 47 14C47 23 33 23 28 14C23 5 9 5 9 14C9 23 23 23 28 14Z"
        />
        {Array.from({ length: COMET_COUNT }, (_, i) => (
          <line
            key={i}
            className="pro-loader__infinity-comet"
            x1={27.07}
            y1={14}
            x2={28.93}
            y2={14}
            strokeLinecap="round"
            style={{ animationDelay: `${-i * 40}ms` }}
          />
        ))}
      </g>
    </Indicator>
  );
}

const INDICATORS: Record<ProLoaderVariant, () => React.ReactElement> = {
  ring: RingIndicator,
  classic: ClassicIndicator,
  dots: DotsIndicator,
  pulse: PulseIndicator,
  scan: ScanIndicator,
  grid: GridIndicator,
  shuffle: ShuffleIndicator,
  wave: WaveIndicator,
  sparkle: SparkleIndicator,
  atom: AtomIndicator,
  morph: MorphIndicator,
  helix: HelixIndicator,
  twist: TwistIndicator,
  infinity: InfinityIndicator,
};

export function ProLoaderIndicator({ variant }: { variant: ProLoaderVariant }) {
  const Component = INDICATORS[variant];
  return <Component />;
}
