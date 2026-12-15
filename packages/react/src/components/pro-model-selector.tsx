// HeroUI Pro 复刻 · Model Selector（2026-12-06）
// Storybook 实测：触发器 36 高 / padding 0·6·0·8 / radius 24 / 14·500 / gap 6；
// 弹层 240 宽 / padding 6 / radius 16 / overlay 阴影；标题 12·16·500 muted；
// 行 36 高 / radius 10 / padding 0·28·0·8 / gap 10，悬停 or 焦点浅底，选中名称 500 + 对勾；
// 详情卡 192 宽 / padding 12 / radius 16 / gap 12，右侧偏移 8，滑入 150ms；
// Effort 四档 Low/Medium/High/Max，轨 16 高 / radius 6，Max 用主色填充 + 白光扫过。
import { useEffect, useLayoutEffect, useRef, useState, type KeyboardEvent as ReactKeyboardEvent } from "react";
import { ArrowUp, ChevronDown, CircleInfo, Microphone, Plus } from "@gravity-ui/icons";
import { Tooltip } from "@heroui/react";

const ANTHROPIC_PATH =
  "m50.228 170.321 50.357-28.257.843-2.463-.843-1.361h-2.462l-8.426-.518-28.775-.778-24.952-1.037-24.175-1.296-6.092-1.297L0 125.796l.583-3.759 5.12-3.434 7.324.648 16.202 1.101 24.304 1.685 17.629 1.037 26.118 2.722h4.148l.583-1.685-1.426-1.037-1.101-1.037-25.147-17.045-27.22-18.017-14.258-10.37-7.713-5.25-3.888-4.925-1.685-10.758 7-7.713 9.397.649 2.398.648 9.527 7.323 20.35 15.75L94.817 91.9l3.889 3.24 1.555-1.102.195-.777-1.75-2.917-14.453-26.118-15.425-26.572-6.87-11.018-1.814-6.61c-.648-2.723-1.102-4.991-1.102-7.778l7.972-10.823L71.42 0l10.63 1.426 4.472 3.888 6.61 15.101 10.694 23.786 16.591 32.34 4.861 9.592 2.592 8.879.973 2.722h1.685v-1.556l1.36-18.211 2.528-22.36 2.463-28.776.843-8.1 4.018-9.722 7.971-5.25 6.222 2.981 5.12 7.324-.713 4.73-3.046 19.768-5.962 30.98-3.889 20.739h2.268l2.593-2.593 10.499-13.934 17.628-22.036 7.778-8.749 9.073-9.657 5.833-4.601h11.018l8.1 12.055-3.628 12.443-11.342 14.388-9.398 12.184-13.48 18.147-8.426 14.518.778 1.166 2.01-.194 30.46-6.481 16.462-2.982 19.637-3.37 8.88 4.148.971 4.213-3.5 8.62-20.998 5.184-24.628 4.926-36.682 8.685-.454.324.519.648 16.526 1.555 7.065.389h17.304l32.21 2.398 8.426 5.574 5.055 6.805-.843 5.184-12.962 6.611-17.498-4.148-40.83-9.721-14-3.5h-1.944v1.167l11.666 11.406 21.387 19.314 26.767 24.887 1.36 6.157-3.434 4.86-3.63-.518-23.526-17.693-9.073-7.972-20.545-17.304h-1.36v1.814l4.73 6.935 25.017 37.59 1.296 11.536-1.814 3.76-6.481 2.268-7.13-1.297-14.647-20.544-15.1-23.138-12.185-20.739-1.49.843-7.194 77.448-3.37 3.953-7.778 2.981-6.48-4.925-3.436-7.972 3.435-15.749 4.148-20.544 3.37-16.333 3.046-20.285 1.815-6.74-.13-.454-1.49.194-15.295 20.999-23.267 31.433-18.406 19.702-4.407 1.75-7.648-3.954.713-7.064 4.277-6.286 25.47-32.405 15.36-20.092 9.917-11.6-.065-1.686h-.583L44.07 198.125l-12.055 1.555-5.185-4.86.648-7.972 2.463-2.593 20.35-13.999z";

const OPENAI_PATH =
  "M22.282 9.821a5.985 5.985 0 0 0-.516-4.911 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.182a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.096 5.98 5.98 0 0 0 .511 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073m-9.022 12.608a4.476 4.476 0 0 1-2.877-1.041l.142-.08 4.778-2.758a.795.795 0 0 0 .393-.682v-6.737l2.02 1.169a.07.07 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494M3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.758a.77.77 0 0 0 .781 0l5.843-3.368v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.141-1.646M2.341 7.896a4.485 4.485 0 0 1 2.365-1.973V11.6a.766.766 0 0 0 .388.677l5.814 3.354-2.02 1.169a.08.08 0 0 1-.071 0l-4.83-2.787A4.504 4.504 0 0 1 2.34 7.872zm16.596 3.856-5.833-3.388L15.119 7.2a.08.08 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.104v-5.677a.79.79 0 0 0-.407-.667m2.011-3.023-.142-.085-4.773-2.782a.776.776 0 0 0-.786 0L9.409 9.23V6.897a.07.07 0 0 1 .028-.061l4.83-2.787a4.499 4.499 0 0 1 6.68 4.66zM8.307 12.863l-2.02-1.164a.08.08 0 0 1-.038-.056V6.074a4.499 4.499 0 0 1 7.376-3.453l-.142.08-4.778 2.758a.795.795 0 0 0-.393.682zm1.098-2.365 2.602-1.5 2.607 1.5v2.999l-2.598 1.5-2.607-1.5Z";

export type ProModelProvider = "Anthropic" | "OpenAI";

export interface ProModelOption {
  value: string;
  name: string;
  shortName: string;
  provider: ProModelProvider;
  description: string;
  intelligence: number;
  speed: number;
  context: string;
  tag?: string;
}

export const PRO_MODELS: ProModelOption[] = [
  {
    value: "claude-fable-5-2",
    name: "Claude Fable 5.2",
    shortName: "Fable 5.2",
    provider: "Anthropic",
    description: "New. For demanding reasoning and long-horizon agentic work.",
    intelligence: 5,
    speed: 2,
    context: "100万",
    tag: "New",
  },
  {
    value: "claude-opus-5-5",
    name: "Claude Opus 5.5",
    shortName: "Opus 5.5",
    provider: "Anthropic",
    description: "Frontier intelligence for complex coding and agents.",
    intelligence: 5,
    speed: 3,
    context: "100万",
  },
  {
    value: "claude-sonnet-5-5",
    name: "Claude Sonnet 5.5",
    shortName: "Sonnet 5.5",
    provider: "Anthropic",
    description: "Balanced speed and intelligence for everyday work.",
    intelligence: 4,
    speed: 4,
    context: "100万",
  },
  {
    value: "claude-haiku-5-5",
    name: "Claude Haiku 5.5",
    shortName: "Haiku 5.5",
    provider: "Anthropic",
    description: "The fastest model for quick answers.",
    intelligence: 3,
    speed: 5,
    context: "50万",
  },
  {
    value: "gpt-6-1-sol",
    name: "GPT-6.1 Sol",
    shortName: "GPT-6.1 Sol",
    provider: "OpenAI",
    description: "Near-Astra performance for complex work at a lower cost.",
    intelligence: 4,
    speed: 3,
    context: "105万",
  },
];

const PROVIDERS: ProModelProvider[] = ["Anthropic", "OpenAI"];
const EFFORT_LABELS = ["Low", "Medium", "High", "Max"] as const;
const EFFORT_HINT = "Max uses your usage limit faster.";

function ModelLogo({ provider }: { provider: ProModelProvider }) {
  if (provider === "OpenAI") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={OPENAI_PATH} />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 256 257" fill="#d97757" aria-hidden="true">
      <path d={ANTHROPIC_PATH} />
    </svg>
  );
}

function CheckGlyph() {
  return (
    <svg width={10} height={10} viewBox="0 0 17 18" fill="none" aria-hidden="true">
      <polyline points="1 9 7 14 15 4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function Dots({ count }: { count: number }) {
  return (
    <span className="pro-model-selector__dots" aria-label={`${count} of 5`}>
      {[1, 2, 3, 4, 5].map((n) => (
        <span key={n} className="pro-model-selector__dot" data-filled={n <= count || undefined} />
      ))}
    </span>
  );
}

export interface ProModelSelectorProps {
  value: string;
  onChange?: (value: string) => void;
  models?: ProModelOption[];
  effort?: number;
  defaultEffort?: number;
  onEffortChange?: (value: number) => void;
  className?: string;
}

export function ProModelSelector({
  value,
  onChange,
  models = PRO_MODELS,
  effort: effortProp,
  defaultEffort = 3,
  onEffortChange,
  className,
}: ProModelSelectorProps) {
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [internalEffort, setInternalEffort] = useState(defaultEffort);
  const effort = Math.max(0, Math.min(3, effortProp ?? internalEffort));
  const current = models.find((model) => model.value === value) ?? models[0];
  const [highlighted, setHighlighted] = useState(value);
  const [detailY, setDetailY] = useState(8);
  const [placement, setPlacement] = useState<"top" | "bottom">("top");
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const closeTimer = useRef<number | null>(null);

  const grouped = PROVIDERS.map((provider) => ({
    provider,
    models: models.filter((model) => model.provider === provider),
  })).filter((group) => group.models.length > 0);

  function openMenu() {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setClosing(false);
    setOpen(true);
    setHighlighted(value);
    const rect = triggerRef.current?.getBoundingClientRect();
    if (rect) {
      const above = rect.top;
      const below = window.innerHeight - rect.bottom;
      setPlacement(above < 420 && below > above ? "bottom" : "top");
    }
  }

  function closeMenu() {
    if (!open) return;
    setClosing(true);
    closeTimer.current = window.setTimeout(() => {
      const inside = popoverRef.current?.contains(document.activeElement) ?? false;
      setOpen(false);
      setClosing(false);
      closeTimer.current = null;
      if (inside) triggerRef.current?.focus({ preventScroll: true });
    }, 100);
  }

  function choose(next: string) {
    onChange?.(next);
    setHighlighted(next);
    closeMenu();
  }

  function updateEffort(next: number) {
    const clamped = Math.max(0, Math.min(3, next));
    if (effortProp === undefined) setInternalEffort(clamped);
    onEffortChange?.(clamped);
  }

  useEffect(() => {
    return () => {
      if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) closeMenu();
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const id = window.requestAnimationFrame(() => {
      itemRefs.current.get(value)?.focus({ preventScroll: true });
    });
    return () => window.cancelAnimationFrame(id);
  }, [open, value]);

  useLayoutEffect(() => {
    if (!open) return;
    const pop = popoverRef.current;
    const item = itemRefs.current.get(highlighted);
    const card = detailRef.current;
    if (!pop || !item) return;
    const cardHeight = card?.offsetHeight ?? 173;
    const next = item.offsetTop - 5;
    setDetailY(Math.max(8, Math.min(next, pop.offsetHeight - cardHeight - 8)));
  }, [open, highlighted]);

  const detail = models.find((model) => model.value === highlighted) ?? current;
  const fillPercent = (effort / 3) * 100;
  const maxTone = effort === 3;

  function moveFocus(event: ReactKeyboardEvent, index: number) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const flat = grouped.flatMap((group) => group.models);
    const nextIndex = event.key === "ArrowDown" ? Math.min(flat.length - 1, index + 1) : Math.max(0, index - 1);
    const next = flat[nextIndex];
    if (!next) return;
    setHighlighted(next.value);
    itemRefs.current.get(next.value)?.focus();
  }

  return (
    <div className={`pro-model-selector${open ? " is-open" : ""}${closing ? " is-closing" : ""}${className ? ` ${className}` : ""}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="pro-model-selector__trigger"
        aria-label={`Model, ${current?.name ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => (open ? closeMenu() : openMenu())}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) openMenu();
          }
        }}
      >
        <span className="pro-model-selector__trigger-icon">
          <ModelLogo provider={current?.provider ?? "Anthropic"} />
        </span>
        <span className="pro-model-selector__trigger-name">{current?.shortName ?? "Select model"}</span>
        <ChevronDown width={16} height={16} className="pro-model-selector__trigger-indicator" aria-hidden="true" />
      </button>

      {open && (
        <div className="pro-model-selector__popover" ref={popoverRef} data-placement={placement} data-exiting={closing || undefined}>
          <div className="pro-model-selector__title">Models</div>
          <div
            className="pro-model-selector__list"
            role="listbox"
            aria-label="Models"
            onMouseLeave={() => setHighlighted(value)}
          >
            {grouped.map((group) => (
              <div key={group.provider} className="pro-model-selector__group" role="group" aria-label={group.provider}>
                <div className="pro-model-selector__group-title">{group.provider}</div>
                {group.models.map((model) => {
                  const flatIndex = models.findIndex((item) => item.value === model.value);
                  return (
                    <button
                      key={model.value}
                      type="button"
                      role="option"
                      aria-selected={model.value === value}
                      className="pro-model-selector__item"
                      data-selected={model.value === value || undefined}
                      data-highlighted={model.value === highlighted || undefined}
                      ref={(node) => {
                        if (node) itemRefs.current.set(model.value, node);
                        else itemRefs.current.delete(model.value);
                      }}
                      onPointerEnter={() => setHighlighted(model.value)}
                      onFocus={() => setHighlighted(model.value)}
                      onClick={() => choose(model.value)}
                      onKeyDown={(event) => {
                        if (event.key === "Escape") {
                          event.preventDefault();
                          closeMenu();
                          return;
                        }
                        moveFocus(event, flatIndex);
                      }}
                    >
                      <span className="pro-model-selector__item-icon">
                        <ModelLogo provider={model.provider} />
                      </span>
                      <span className="pro-model-selector__item-name">{model.name}</span>
                      {model.tag && <span className="pro-model-selector__chip">{model.tag}</span>}
                      {model.value === value && (
                        <span className="pro-model-selector__indicator">
                          <CheckGlyph />
                        </span>
                      )}
                    </button>
                  );
                })}
              </div>
            ))}
          </div>

          <div className="pro-model-selector__effort" data-tone={maxTone ? "max" : undefined}>
            <div className="pro-model-selector__effort-header">
              <span className="pro-model-selector__effort-label">Effort</span>
              <output className="pro-model-selector__effort-value">{EFFORT_LABELS[effort]}</output>
            </div>
            <div className="pro-model-selector__effort-body">
              <div className="pro-model-selector__effort-track">
                <div
                  className="pro-model-selector__effort-fill"
                  style={{ width: effort === 0 ? 0 : `calc((100% - 14px) * ${effort / 3} + 7px)` }}
                >
                  {maxTone && <span className="pro-model-selector__effort-sheen" aria-hidden="true" />}
                </div>
                <div className="pro-model-selector__effort-ticks" aria-hidden="true">
                  {[0, 1, 2, 3].map((tick) => (
                    <span
                      key={tick}
                      className="pro-model-selector__effort-tick"
                      data-filled={effort >= tick || undefined}
                      style={{ left: `calc(${(tick / 3) * 100}% - ${tick === 0 ? 0 : tick === 3 ? 2 : 1}px)` }}
                    />
                  ))}
                </div>
                <span
                  className="pro-model-selector__effort-thumb"
                  style={{ left: `calc(7px + (100% - 14px) * ${effort / 3})` }}
                  aria-hidden="true"
                />
                <input
                  className="pro-model-selector__effort-input"
                  type="range"
                  min={0}
                  max={3}
                  step={1}
                  value={effort}
                  aria-label="Effort"
                  aria-valuetext={`${EFFORT_LABELS[effort]}${maxTone ? ". Max uses your usage limit faster." : ""}`}
                  onChange={(event) => updateEffort(Number(event.target.value))}
                />
              </div>
              <div className="pro-model-selector__effort-ends" aria-hidden="true">
                <span>Faster</span>
                <span>Smarter</span>
              </div>
            </div>
            <div className="pro-model-selector__effort-hint" data-empty={!maxTone || undefined}>
              <div className="pro-model-selector__effort-hint-content">
                <div className="pro-model-selector__effort-hint-body">
                  <CircleInfo width={14} height={14} className="pro-model-selector__effort-hint-icon" aria-hidden="true" />
                  <span>{EFFORT_HINT}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pro-model-selector__detail" ref={detailRef} data-visible={!closing || undefined} style={{ transform: `translateY(${detailY}px)` }}>
            <div className="pro-model-selector__detail-body" key={detail.value}>
              <div className="pro-model-selector__detail-header">
                <div className="pro-model-selector__detail-title">
                  <span className="pro-model-selector__detail-icon">
                    <ModelLogo provider={detail.provider} />
                  </span>
                  <span className="pro-model-selector__detail-name">{detail.name}</span>
                </div>
                <p className="pro-model-selector__detail-description">{detail.description}</p>
              </div>
              <div className="pro-model-selector__detail-ratings">
                <div className="pro-model-selector__detail-rating">
                  <span>Intelligence</span>
                  <Dots count={detail.intelligence} />
                </div>
                <div className="pro-model-selector__detail-rating">
                  <span>Speed</span>
                  <Dots count={detail.speed} />
                </div>
                <p className="pro-model-selector__detail-context">
                  <strong>{detail.context}</strong> context window
                </p>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

/** 演示用输入框外壳：让 Model Selector 出现在真实 composer 的工具栏里。 */
export function ProModelComposer({
  value,
  onChange,
  effort,
  onEffortChange,
}: {
  value: string;
  onChange: (value: string) => void;
  effort?: number;
  onEffortChange?: (value: number) => void;
}) {
  return (
    <div className="pro-model-demo">
      <div className="pro-model-demo__shell">
        <div className="pro-model-demo__placeholder">描述你想让 PEYT 完成的任务…</div>
        <div className="pro-model-demo__bar">
          <Tooltip delay={0} closeDelay={0}>
            <Tooltip.Trigger>
              <button type="button" className="pro-model-demo__icon" aria-label="添加附件">
                <Plus width={16} height={16} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
              添加附件
            </Tooltip.Content>
          </Tooltip>
          <span className="pro-model-demo__spacer" />
          <ProModelSelector value={value} onChange={onChange} effort={effort} onEffortChange={onEffortChange} />
          <Tooltip delay={0} closeDelay={0}>
            <Tooltip.Trigger>
              <button type="button" className="pro-model-demo__icon" aria-label="语音输入">
                <Microphone width={16} height={16} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
              语音输入
            </Tooltip.Content>
          </Tooltip>
          <Tooltip delay={0} closeDelay={0}>
            <Tooltip.Trigger>
              <button type="button" className="pro-model-demo__send" aria-label="发送">
                <ArrowUp width={16} height={16} />
              </button>
            </Tooltip.Trigger>
            <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
              发送
            </Tooltip.Content>
          </Tooltip>
        </div>
      </div>
    </div>
  );
}