// HeroUI Pro 复刻 · HoloCard（2026-12-06）
// 官方实测（Storybook 计算样式）：卡片 374×525、perspective 600px、preserve-3d、display grid、touch-action pan-y pinch-zoom；
// rotator（grid / preserve-3d）→ frame（完全透明、overflow clip）→ surface 302×453（四周各内收 36）、圆角 20、
// 140° 六段深色渐变、两层 box-shadow（静息全透明）+ transition box-shadow .15s、overflow clip、z-index 1；
// inset 8px / 圆角 12 / 白 6% 描边 / z-index 1；
// 全息图案 = 115° 彩虹重复渐变（7 个色标到 18px）+ 90° 细竖纹 + mix-blend-mode: overlay，静息恒为 0.1、z-index 2；
// shine 层 = color-dodge + filter brightness(1.25) contrast(1.1) saturate(1.2)、静息 opacity 0、z-index 6；
// shine-pattern = soft-light、opacity 0.9、同一套彩虹底、z-index 2；content z-index 20。
// 标题 30·36·700 白；提示 10·15·500 白 40%、字距 1px、大写。
// 倾斜角度官方在自动化环境里量不到（指针事件未生效），这里按同类全息卡的惯例取 ±12°，离开时回正。
import { useRef, useState, type PointerEvent, type ReactNode } from "react";
import "../styles/pro.css";
import "./pro-holo-card.css";

export interface ProHoloCardProps {
  /** 数字 = 固定像素；字符串（如 "100%"）用于自适应容器宽度（surface 的内收由调用方覆写）。 */
  width?: number | string;
  height?: number | string;
  children?: ReactNode;
  /** surface 背景渐变 */
  gradient?: string;
  /** 全息图案：官方默认是彩虹条纹 */
  pattern?: "rainbow" | "dots" | "lines" | "none";
  /** 最大倾斜角度（度） */
  maxTilt?: number;
  /** 高光纹理：rainbow = 官方彩虹条纹；soft = 柔和光斑（2026-12-07 用户：彩虹条纹像老电视雪花，不要） */
  shine?: "rainbow" | "soft";
  /** 光标高光半径（px）。默认 220；成员卡用更大的识别范围。 */
  shineRadius?: number;
  /** 是否跟随指针倾斜（3D）。关掉后只剩光标高光：概览成员卡用它，避免 preserve-3d 带来的重绘卡顿与渲染错位。 */
  tilt?: boolean;
  /** 静态：不跟随指针 */
  isStatic?: boolean;
  ariaLabel?: string;
}

const DEFAULT_GRADIENT = "linear-gradient(140deg, rgb(58, 55, 48) 0%, rgb(48, 47, 44) 18%, rgb(40, 40, 41) 38%, rgb(33, 34, 38) 58%, rgb(26, 27, 34) 78%, rgb(18, 19, 28) 100%)";

export function ProHoloCard({ width = 374, height = 525, children, gradient = DEFAULT_GRADIENT, pattern = "rainbow", maxTilt = 12, shine = "rainbow", shineRadius = 220, tilt = true, isStatic = false, ariaLabel }: ProHoloCardProps) {
  const root = useRef<HTMLDivElement>(null);
  const rotator = useRef<HTMLDivElement>(null);
  const [active, setActive] = useState(false);
  // 官方内收 36 × 2；数字尺寸才能算，字符串宽度交给调用方的 CSS 覆写
  const surfaceSize =
    typeof width === "number" && typeof height === "number"
      ? { width: width - 72, height: height - 72 }
      : undefined;

  const move = (event: PointerEvent<HTMLDivElement>) => {
    if (isStatic) return;
    const box = root.current?.getBoundingClientRect();
    if (!box) return;
    const px = Math.min(1, Math.max(0, (event.clientX - box.left) / box.width));
    const py = Math.min(1, Math.max(0, (event.clientY - box.top) / box.height));
    const el = root.current;
    if (el) {
      el.style.setProperty("--holo-x", `${(px * 100).toFixed(2)}%`);
      el.style.setProperty("--holo-y", `${(py * 100).toFixed(2)}%`);
      el.style.setProperty("--holo-opacity", "1");
    }
    if (tilt && rotator.current) {
      rotator.current.style.transform = `rotateX(${((0.5 - py) * 2 * maxTilt).toFixed(2)}deg) rotateY(${((px - 0.5) * 2 * maxTilt).toFixed(2)}deg)`;
    }
    if (!active) setActive(true);
  };

  // 离开：只把高光淡出，**不把位置复位**（复位会让光斑瞬间跳回卡片中心）。
  // 倾斜由 rotator 的 transition 回正；高光由 .pro-holo-card__shine 的 opacity transition 淡出。
  const leave = () => {
    setActive(false);
    const el = root.current;
    if (el) el.style.setProperty("--holo-opacity", "0");
    if (tilt && rotator.current) rotator.current.style.transform = "rotateX(0deg) rotateY(0deg)";
  };

  return (
    <div
      ref={root}
      className="pro-holo-card"
      data-active={active ? "true" : undefined}
      data-static={isStatic ? "true" : undefined}
      data-tilt={tilt ? undefined : "false"}
      data-slot="holo-card"
      role="group"
      aria-label={ariaLabel}
      style={{ width, height, ["--holo-radius" as string]: `${shineRadius}px` }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      <div ref={rotator} className="pro-holo-card__rotator" data-slot="holo-card-rotator">
        <div className="pro-holo-card__frame" data-slot="holo-card-frame">
          <div className="pro-holo-card__surface" data-slot="holo-card-surface" style={{ ...surfaceSize, background: gradient }}>
            <div className="pro-holo-card__inset" data-slot="holo-card-inset" />
            {pattern !== "none" ? <div className="pro-holo-card__pattern" data-slot="holo-card-pattern" data-pattern={pattern} /> : null}
            <div className="pro-holo-card__content" data-slot="holo-card-content">
              {children}
            </div>
            <div className="pro-holo-card__shine" data-slot="holo-card-shine" aria-hidden="true">
              <div
                className="pro-holo-card__shine-pattern"
                data-slot="holo-card-shine-pattern"
                data-shine={shine}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

// ---------------------------------------------------------------- 示例
function Title({ title, hint }: { title: string; hint?: string }) {
  return (
    <>
      <span className="pro-holo-card__title">{title}</span>
      {hint ? <span className="pro-holo-card__hint">{hint}</span> : null}
    </>
  );
}

const GALLERY = [
  { title: "Aurora", hint: "Series 01", gradient: "linear-gradient(140deg, oklch(0.62 0.17 160), oklch(0.48 0.16 250))" },
  { title: "Dusk", hint: "Series 02", gradient: "linear-gradient(140deg, oklch(0.66 0.18 30), oklch(0.45 0.18 320))" },
  { title: "Tide", hint: "Series 03", gradient: "linear-gradient(140deg, oklch(0.6 0.14 230), oklch(0.42 0.12 200))" },
];
const GRID = [
  { label: "01", gradient: "linear-gradient(140deg, oklch(0.6 0.18 20), oklch(0.4 0.16 350))" },
  { label: "02", gradient: "linear-gradient(140deg, oklch(0.62 0.16 90), oklch(0.42 0.14 60))" },
  { label: "03", gradient: "linear-gradient(140deg, oklch(0.6 0.17 150), oklch(0.4 0.15 190))" },
  { label: "04", gradient: "linear-gradient(140deg, oklch(0.58 0.18 260), oklch(0.38 0.16 300))" },
  { label: "05", gradient: "linear-gradient(140deg, oklch(0.64 0.15 320), oklch(0.42 0.18 20))" },
  { label: "06", gradient: "linear-gradient(140deg, oklch(0.55 0.05 260), oklch(0.3 0.03 260))" },
];

function Section({ title, note, children }: { title: string; note: string; children: ReactNode }) {
  return (
    <section className="pro-section">
      <div className="pro-section__head">
        <h2>{title}</h2>
        <span>{note}</span>
      </div>
      <div className="pro-demo">{children}</div>
    </section>
  );
}

/** /pro/holo-card 页面。 */
export function ProHoloCardPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">数据展示</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Holo Card</h1>
        <p>跟随指针做 3D 倾斜的全息卡片：外层深色卡 + 内层渐变 surface + overlay 全息图案 + 随指针移动的高光。</p>
      </header>

      <Section title="默认" note="官方 Default · 374×525 / ±12°">
        <ProHoloCard ariaLabel="全息卡片示例">
          <Title title="Holo Card" hint="Move your pointer" />
        </ProHoloCard>
      </Section>

      <Section title="图片画廊" note="官方 Image Gallery · 三张系列卡">
        <div className="pro-holo-card-demo__row">
          {GALLERY.map((item) => (
            <ProHoloCard key={item.title} width={260} height={360} gradient={item.gradient} ariaLabel={item.title}>
              <Title title={item.title} hint={item.hint} />
            </ProHoloCard>
          ))}
        </div>
      </Section>

      <Section title="卡片网格" note="官方 Card Grid · 6 张小卡">
        <div className="pro-holo-card-demo__grid">
          {GRID.map((item) => (
            <ProHoloCard key={item.label} width={180} height={240} gradient={item.gradient} ariaLabel={`卡片 ${item.label}`}>
              <span className="pro-holo-card__index">{item.label}</span>
            </ProHoloCard>
          ))}
        </div>
      </Section>

      <Section title="自定义渐变" note="官方 Custom Gradient">
        <ProHoloCard gradient="linear-gradient(140deg, oklch(0.62 0.2 300), oklch(0.45 0.2 250) 60%, oklch(0.35 0.15 220))" ariaLabel="自定义渐变">
          <Title title="Nebula" hint="Custom gradient" />
        </ProHoloCard>
      </Section>

      <Section title="带图案" note="官方 With Pattern · 点阵 / 细线">
        <div className="pro-holo-card-demo__row">
          <ProHoloCard width={280} height={380} pattern="dots" gradient="linear-gradient(140deg, oklch(0.5 0.12 260), oklch(0.32 0.1 280))" ariaLabel="点阵图案">
            <Title title="Dots" hint="Pattern" />
          </ProHoloCard>
          <ProHoloCard width={280} height={380} pattern="lines" gradient="linear-gradient(140deg, oklch(0.5 0.1 180), oklch(0.3 0.08 200))" ariaLabel="细线图案">
            <Title title="Lines" hint="Pattern" />
          </ProHoloCard>
        </div>
      </Section>

      <Section title="静态" note="官方 Static · 不跟随指针">
        <ProHoloCard isStatic ariaLabel="静态全息卡">
          <Title title="Static" hint="No tilt" />
        </ProHoloCard>
      </Section>

      <Section title="会员卡" note="官方 Membership Card · 横版">
        <ProHoloCard width={440} height={280} gradient="linear-gradient(140deg, oklch(0.5 0.16 30), oklch(0.3 0.12 20))" ariaLabel="会员卡">
          <div className="pro-holo-card__membership">
            <span className="pro-holo-card__brand">PEYT Studio</span>
            <span className="pro-holo-card__number">0000 1234 5678 9012</span>
            <span className="pro-holo-card__meta">Tiantian YZJ · Gold</span>
          </div>
        </ProHoloCard>
      </Section>

      <Section title="信用卡" note="官方 Credit Card · 芯片 + 有效期">
        <ProHoloCard width={440} height={280} pattern="lines" gradient="linear-gradient(140deg, oklch(0.42 0.08 250), oklch(0.22 0.05 260))" ariaLabel="信用卡">
          <div className="pro-holo-card__credit">
            <span className="pro-holo-card__chip" aria-hidden="true" />
            <span className="pro-holo-card__number">4532 8910 4421 7788</span>
            <span className="pro-holo-card__meta">09/29 · 8421</span>
          </div>
        </ProHoloCard>
      </Section>
    </div>
  );
}
