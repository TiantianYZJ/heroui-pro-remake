// HeroUI Pro 复刻 · ChainOfThought（2026-12-05 按官方 Storybook 实测重写）
// 实测来源：story pro-components-ai-chainofthought--default / --status
// - 刷新钮：HeroUI Button icon-only sm ghost，右上角，32×32（窄屏 36），pill 24，tooltip
// - 触发器：min-height 32 / padding 0 8 / margin-left -8 / gap 8 / radius 10 / 14·500 muted；
//   hover 背景 soft 60% + 前景色，过渡 background-color/color .15s cubic-bezier(.23,1,.32,1)
// - 面板：高度过渡 .2s cubic-bezier(.25,.46,.45,.94)，透明度 .2s cubic-bezier(0,0,.2,1)
// - 步骤：图标列 20 宽，行 gap 12；非末行正文 padding-bottom 16；连接线 1px
//   完成/失败实线 26%，进行中/未开始/已中断虚线 45%；标题 14/20，描述 12/16
// - 流式：九宫格 loader（0.64s 周期、每格延迟 120ms）+ 2.5s 微光；正文逐字输出
import { useEffect, useId, useState, type CSSProperties, type ReactNode } from "react";
import { ArrowRotateRight } from "@gravity-ui/icons";
import { Button, Tooltip } from "@heroui/react";
import "../styles/pro.css";
import "./pro-chain-of-thought.css";

export type ProChainOfThoughtStatus = "streaming" | "complete" | "stopped" | "error";
export type ProChainOfThoughtStepStatus = "complete" | "error" | "active" | "interrupted" | "pending";

export interface ProChainOfThoughtStep {
  title: ReactNode;
  description?: ReactNode;
  status: ProChainOfThoughtStepStatus;
}

const STEP_STATUS_TEXT: Record<ProChainOfThoughtStepStatus, string | null> = {
  complete: "Completed",
  error: "Failed",
  active: "In progress",
  pending: "Not started",
  interrupted: null,
};

/** 九宫格流式 loader：3×3 方格，按到左上角的距离错开 120ms。 */
const GRID_CELLS: Array<{ x: number; y: number; ring: number; opacity: number }> = [
  { x: 0, y: 0, ring: 0, opacity: 1 },
  { x: 6, y: 0, ring: 1, opacity: 0.85 },
  { x: 12, y: 0, ring: 2, opacity: 0.55 },
  { x: 0, y: 6, ring: 1, opacity: 0.85 },
  { x: 6, y: 6, ring: 2, opacity: 0.55 },
  { x: 12, y: 6, ring: 3, opacity: 0.3 },
  { x: 0, y: 12, ring: 2, opacity: 0.55 },
  { x: 6, y: 12, ring: 3, opacity: 0.3 },
  { x: 12, y: 12, ring: 4, opacity: 0.15 },
];

function GridLoader() {
  return (
    <span className="pro-chain-of-thought-loader" role="status" aria-hidden="true">
      <svg viewBox="0 0 16 16" width={16} height={16} aria-hidden="true">
        <g fill="currentColor">
          {GRID_CELLS.map((cell, index) => (
            <rect
              key={index}
              className="pro-chain-of-thought-loader-cell"
              x={cell.x}
              y={cell.y}
              width={4}
              height={4}
              opacity={cell.opacity}
              style={{ "--pro-cot-delay": `${-640 + cell.ring * 120}ms` } as CSSProperties}
            />
          ))}
        </g>
      </svg>
      <span className="pro-chain-of-thought-sr">Loading</span>
    </span>
  );
}

function RingLoader() {
  return (
    <span className="pro-chain-of-thought-ring" role="status" aria-hidden="true">
      <svg viewBox="0 0 24 24" aria-hidden="true">
        <g fill="none" stroke="currentColor" strokeWidth={2.5}>
          <circle className="pro-chain-of-thought-ring-track" cx="12" cy="12" r="10" />
          <path
            className="pro-chain-of-thought-ring-arc"
            d="M22 12A10 10 0 0 1 11.71 22"
            strokeLinecap="round"
          />
        </g>
      </svg>
      <span className="pro-chain-of-thought-sr">Loading</span>
    </span>
  );
}

function Shimmer({ children }: { children: ReactNode }) {
  const textId = useId();
  return (
    <span className="pro-chain-of-thought-shimmer" role="status">
      <span className="pro-chain-of-thought-shimmer-text" id={textId}>
        {children}
      </span>
      <span
        className="pro-chain-of-thought-shimmer-highlight"
        aria-hidden="true"
        inert
        style={{ "--pro-cot-mask": `-moz-element(#${textId})` } as CSSProperties}
      >
        {children}
      </span>
    </span>
  );
}

function Chevron() {
  return (
    <svg
      className="pro-chain-of-thought-indicator"
      width={16}
      height={16}
      viewBox="0 0 16 16"
      fill="none"
      role="presentation"
      aria-hidden="true"
    >
      <path
        clipRule="evenodd"
        d="M2.97 5.47a.75.75 0 0 1 1.06 0L8 9.44l3.97-3.97a.75.75 0 1 1 1.06 1.06l-4.5 4.5a.75.75 0 0 1-1.06 0l-4.5-4.5a.75.75 0 0 1 0-1.06"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

/** 逐字输出：官方从约 30 字起步，此后约 70 字/秒，1.6s 左右输出完 123 字。 */
function useTypewriter(text: string, enabled: boolean) {
  const [count, setCount] = useState(enabled ? 0 : text.length);

  useEffect(() => {
    if (!enabled) {
      setCount(text.length);
      return;
    }
    let raf = 0;
    const start = performance.now();
    const tick = (now: number) => {
      const elapsed = now - start;
      const next = Math.min(text.length, 30 + Math.floor(Math.max(0, elapsed - 120) / 14));
      setCount(next);
      if (next < text.length) raf = requestAnimationFrame(tick);
    };
    raf = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(raf);
  }, [text, enabled]);

  return text.slice(0, count);
}

function StepMark({ status }: { status: ProChainOfThoughtStepStatus }) {
  return (
    <span className="pro-chain-of-thought-step-mark">
      <span className="pro-chain-of-thought-step-glyph pro-chain-of-thought-step-glyph--none" />
      <span className="pro-chain-of-thought-step-glyph pro-chain-of-thought-step-glyph--complete">
        <svg className="pro-chain-of-thought-step-check" viewBox="0 0 10 10" fill="none" aria-hidden="true">
          <path d="M2.5 5.25l1.75 1.75 3.25-3.75" stroke="currentColor" />
        </svg>
      </span>
      <span className="pro-chain-of-thought-step-glyph pro-chain-of-thought-step-glyph--active">
        <RingLoader />
      </span>
      <span className="pro-chain-of-thought-step-glyph pro-chain-of-thought-step-glyph--error">
        <svg className="pro-chain-of-thought-step-cross" viewBox="0 0 10 10" fill="none" aria-hidden="true">
          <path d="M3 3l4 4m0-4l-4 4" stroke="currentColor" />
        </svg>
      </span>
      <span className="pro-chain-of-thought-step-glyph pro-chain-of-thought-step-glyph--interrupted" />
      <svg
        className="pro-chain-of-thought-step-glyph pro-chain-of-thought-step-glyph--pending"
        viewBox="0 0 18 18"
        fill="none"
        aria-hidden="true"
      >
        <circle cx="9" cy="9" r="6.25" pathLength={20} stroke="currentColor" />
      </svg>
      <span className="pro-chain-of-thought-sr">{STEP_STATUS_TEXT[status] ?? ""}</span>
    </span>
  );
}

export function ProChainOfThought({
  status = "complete",
  steps,
  text,
  duration,
  label,
  defaultOpen = true,
  streamingText = false,
}: {
  status?: ProChainOfThoughtStatus;
  steps?: ProChainOfThoughtStep[];
  text?: string;
  duration?: string;
  label?: ReactNode;
  defaultOpen?: boolean;
  /** 文本按官方节奏逐字出现（Default story）。 */
  streamingText?: boolean;
}) {
  const [open, setOpen] = useState(defaultOpen);
  const triggerId = useId();
  const contentId = useId();
  const streaming = status === "streaming";
  const shownText = useTypewriter(text ?? "", streamingText && streaming);
  const hasSteps = (steps?.length ?? 0) > 0;

  let labelNode: ReactNode = label;
  if (labelNode === undefined) {
    if (status === "streaming") {
      labelNode = <Shimmer>Thinking</Shimmer>;
    } else if (status === "stopped") {
      labelNode = (
        <>
          Stopped after{" "}
          <span className="pro-chain-of-thought-duration">{duration ?? "5s"}</span>
        </>
      );
    } else if (status === "error") {
      labelNode = "Couldn't finish thinking";
    } else {
      labelNode = (
        <>
          Thought for <span className="pro-chain-of-thought-duration">{duration ?? "5s"}</span>
        </>
      );
    }
  }

  return (
    <div
      className="pro-chain-of-thought-disclosure"
      data-status={status}
      data-streaming={streaming || undefined}
      data-expanded={open}
    >
      <h3 className="pro-chain-of-thought-heading">
        <button
          id={triggerId}
          type="button"
          className="pro-chain-of-thought-trigger"
          aria-expanded={open}
          aria-controls={contentId}
          data-react-aria-pressable="true"
          onClick={() => setOpen((value) => !value)}
        >
          {streaming && <GridLoader />}
          <span
            className="pro-chain-of-thought-label"
            data-status={status}
            data-streaming={streaming || undefined}
          >
            {labelNode}
          </span>
          <Chevron />
        </button>
      </h3>
      <div
        id={contentId}
        className="pro-chain-of-thought-content"
        role="group"
        aria-labelledby={triggerId}
        aria-hidden={!open}
        data-expanded={open}
      >
        <div className="pro-chain-of-thought-body">
          <div className="pro-chain-of-thought-body-inner">
            <div className="pro-chain-of-thought-reasoning" aria-busy={streaming || undefined}>
              {hasSteps ? (
                <ol className="pro-chain-of-thought-steps" role="list" data-status={status}>
                  {steps?.map((step, index) => (
                    <li
                      key={index}
                      className="pro-chain-of-thought-step"
                      data-status={step.status}
                      aria-current={step.status === "active" ? "step" : undefined}
                    >
                      <span className="pro-chain-of-thought-step-indicator" aria-hidden="true">
                        <StepMark status={step.status} />
                      </span>
                      <div className="pro-chain-of-thought-step-body">
                        <div className="pro-chain-of-thought-step-title">{step.title}</div>
                        {step.description !== undefined && (
                          <div className="pro-chain-of-thought-step-description">
                            {step.description}
                          </div>
                        )}
                      </div>
                    </li>
                  ))}
                </ol>
              ) : (
                <div className="pro-chain-of-thought-text">{shownText}</div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

const DEFAULT_TEXT =
  "The user wants a login page. I will check the layout and the existing form components first, then build the page with them.";

const STREAMING_STEPS: ProChainOfThoughtStep[] = [
  { status: "complete", title: "Read app/signup/actions.ts" },
  {
    status: "error",
    title: "Ran the type check",
    description: "signup-form.tsx: 1 type error",
  },
  { status: "active", title: "Fixing the type error" },
  { status: "pending", title: "Run the signup tests" },
];

const STOPPED_STEPS: ProChainOfThoughtStep[] = [
  { status: "complete", title: "Read app/signup/actions.ts" },
  {
    status: "error",
    title: "Ran the type check",
    description: "signup-form.tsx: 1 type error",
  },
  { status: "interrupted", title: "Fixing the type error" },
];

/** Default story：右上角刷新按钮 + 流式思维过程。 */
function ProChainOfThoughtStreamDemo() {
  const [run, setRun] = useState(0);
  return (
    <div className="pro-chain-of-thought">
      <div className="pro-chain-of-thought-actions">
        <Tooltip delay={0} closeDelay={0}>
          <Tooltip.Trigger>
            <Button
              isIconOnly
              size="sm"
              variant="ghost"
              aria-label="Refresh preview"
              onPress={() => setRun((value) => value + 1)}
            >
              <ArrowRotateRight width={16} height={16} aria-hidden="true" />
            </Button>
          </Tooltip.Trigger>
          <Tooltip.Content className="pro-tooltip">Refresh preview</Tooltip.Content>
        </Tooltip>
      </div>
      <div className="pro-chain-of-thought-shell">
        <ProChainOfThought
          key={run}
          status="streaming"
          text={DEFAULT_TEXT}
          streamingText
          defaultOpen
        />
      </div>
    </div>
  );
}

/** Status story：流式中各步骤状态 + 已停止（含已中断步骤）。 */
function ProChainOfThoughtStatusDemo() {
  return (
    <div className="pro-chain-of-thought">
      <div className="pro-chain-of-thought-stack">
        <ProChainOfThought status="streaming" steps={STREAMING_STEPS} defaultOpen />
        <ProChainOfThought status="stopped" duration="5s" steps={STOPPED_STEPS} defaultOpen />
      </div>
    </div>
  );
}

/** /pro/chain-of-thought 页面。 */
export function ProChainOfThoughtPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">AI 组件</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>ChainOfThought</h1>
        <p>
          思维链：可折叠的推理过程，流式时用九宫格 loader 与微光标签，正文按官方节奏逐字出现；
          步骤按完成、失败、进行中、已中断、未开始显示不同标记，右上角刷新按钮可重播流式文本。
        </p>
      </header>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>默认</h2>
          <span>流式文本 + 刷新重播</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <ProChainOfThoughtStreamDemo />
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>状态</h2>
          <span>完成 / 失败 / 进行中 / 已中断 / 未开始</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <ProChainOfThoughtStatusDemo />
        </div>
      </section>
    </div>
  );
}
