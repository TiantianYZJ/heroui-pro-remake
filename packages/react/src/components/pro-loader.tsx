// HeroUI Pro 复刻 · Loader（2026-12-05）
// 依据公开 Storybook 的渲染结果独立重写：
// - 根节点 inline-flex / gap 8 / 颜色 accent（oklch 0.6204 0.195 253.83 = --pro-primary）
// - 尺寸 sm 16 / md 20 / lg 24；8 字变体按 1.5:1 加宽（24×16 / 30×20 / 36×24）
// - 标签 14/20 muted；无标签时给 role=status 的屏幕阅读器兜底文案
// - 14 个变体的动画时长逐条对齐（见 pro-loader.css 注释）
import type { ReactNode } from "react";

import "../styles/pro.css";
import "./pro-loader.css";
import { ProLoaderIndicator, type ProLoaderVariant } from "./pro-loader-icons";

export type ProLoaderSize = "sm" | "md" | "lg";
export type ProLoaderColor = "accent" | "current" | "success" | "warning" | "danger";

const VARIANTS: ProLoaderVariant[] = [
  "ring",
  "classic",
  "dots",
  "pulse",
  "scan",
  "grid",
  "shuffle",
  "wave",
  "sparkle",
  "atom",
  "morph",
  "helix",
  "twist",
  "infinity",
];

/** 加载指示器。`label` 存在时显示 14px 说明文字，否则挂屏幕阅读器兜底文案。 */
export function ProLoader({
  variant = "ring",
  size = "md",
  color = "accent",
  label,
  shimmer = false,
  fallback = "Loading",
}: {
  variant?: ProLoaderVariant;
  size?: ProLoaderSize;
  color?: ProLoaderColor;
  label?: ReactNode;
  shimmer?: boolean;
  fallback?: string;
}) {
  return (
    <span
      className={`pro-loader pro-loader--${color}`}
      data-size={size}
      data-variant={variant}
      role="status"
    >
      <ProLoaderIndicator variant={variant} />
      {label === undefined ? (
        <span className="pro-loader__fallback">{fallback}</span>
      ) : (
        <span className="pro-loader__label">
          {shimmer ? (
            <span className="pro-loader-shimmer">
              <span className="pro-loader-shimmer__text">{label}</span>
              <span className="pro-loader-shimmer__highlight" aria-hidden="true">
                {label}
              </span>
            </span>
          ) : (
            label
          )}
        </span>
      )}
    </span>
  );
}

/** 官方 story 里「With Label」的十组文案与变体。 */
const LABELLED: Array<{ variant: ProLoaderVariant; label: string }> = [
  { variant: "classic", label: "Fetching results" },
  { variant: "scan", label: "Reading report.pdf" },
  { variant: "grid", label: "Running 3 of 5 steps" },
  { variant: "shuffle", label: "Organizing your notes" },
  { variant: "wave", label: "Listening" },
  { variant: "sparkle", label: "Brainstorming ideas" },
  { variant: "atom", label: "Reasoning through options" },
  { variant: "morph", label: "Drafting a plan" },
  { variant: "helix", label: "Planning next steps" },
  { variant: "twist", label: "Solving the equation" },
];

function Section({
  title,
  note,
  children,
}: {
  title: string;
  note: string;
  children: ReactNode;
}) {
  return (
    <section className="pro-section">
      <div className="pro-section__head">
        <h2>{title}</h2>
        <span>{note}</span>
      </div>
      <div className="pro-demo pro-demo--plain">{children}</div>
    </section>
  );
}

/** /pro/loader 页面：官方 4 个 story 各一块示例区。 */
export function ProLoaderPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">AI 组件</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Loader</h1>
        <p>
          等待时的加载指示：14 种变体走同一套尺寸（16 / 20 / 24）与 accent 色，动画全部是 CSS
          keyframes，只动 transform 与 opacity；没有文字时用 role=status 的口头兜底。
        </p>
      </header>

      <Section title="Default" note="14 种变体 · accent · lg 24px">
        <div className="pro-loader-gallery">
          {VARIANTS.map((variant) => (
            <div key={variant} className="pro-loader-gallery__cell">
              <ProLoader variant={variant} size="lg" />
              <code className="pro-loader-gallery__code">{variant}</code>
            </div>
          ))}
        </div>
      </Section>

      <Section title="Sizes" note="sm 16 · md 20 · lg 24">
        <div className="pro-loader-sizes">
          {(["sm", "md", "lg"] as const).map((size) => (
            <div key={size} className="pro-loader-sizes__item">
              <ProLoader variant="grid" size={size} />
              <code className="pro-loader-gallery__code">{size}</code>
            </div>
          ))}
        </div>
      </Section>

      <Section title="With Label" note="sm 图标 + 14px 文案 · 行距 12">
        <div className="pro-loader-list">
          {LABELLED.map((item) => (
            <ProLoader key={item.variant} variant={item.variant} size="sm" label={item.label} />
          ))}
        </div>
      </Section>

      <Section title="Composition" note="infinity · 文字微光 2.5s">
        <div className="pro-loader-compose">
          <ProLoader variant="infinity" size="sm" label="Thinking" shimmer />
        </div>
      </Section>
    </div>
  );
}
