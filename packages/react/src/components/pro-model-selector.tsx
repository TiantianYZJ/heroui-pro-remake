// HeroUI Pro 复刻 · Model Selector（2026-12-06）
// Storybook 实测：触发器 36 高 / padding 0·6·0·8 / radius 24 / 14·500 / gap 6；
// 弹层 240 宽 / padding 6 / radius 16 / overlay 阴影；标题 12·16·500 muted；
// 行 36 高 / radius 10 / padding 0·28·0·8 / gap 10，悬停 or 焦点浅底，选中名称 500 + 对勾；
// 详情卡 192 宽 / padding 12 / radius 16 / gap 12，右侧偏移 8，滑入 150ms；
// Effort 四档 Low/Medium/High/Max，轨 16 高 / radius 6，Max 用主色填充 + 白光扫过。
import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";
import { ArrowUp, ChevronDown, CircleInfo, Microphone, Plus } from "@gravity-ui/icons";
import { Tooltip } from "@heroui/react";

const ANTHROPIC_PATH =
  "m50.228 170.321 50.357-28.257.843-2.463-.843-1.361h-2.462l-8.426-.518-28.775-.778-24.952-1.037-24.175-1.296-6.092-1.297L0 125.796l.583-3.759 5.12-3.434 7.324.648 16.202 1.101 24.304 1.685 17.629 1.037 26.118 2.722h4.148l.583-1.685-1.426-1.037-1.101-1.037-25.147-17.045-27.22-18.017-14.258-10.37-7.713-5.25-3.888-4.925-1.685-10.758 7-7.713 9.397.649 2.398.648 9.527 7.323 20.35 15.75L94.817 91.9l3.889 3.24 1.555-1.102.195-.777-1.75-2.917-14.453-26.118-15.425-26.572-6.87-11.018-1.814-6.61c-.648-2.723-1.102-4.991-1.102-7.778l7.972-10.823L71.42 0l10.63 1.426 4.472 3.888 6.61 15.101 10.694 23.786 16.591 32.34 4.861 9.592 2.592 8.879.973 2.722h1.685v-1.556l1.36-18.211 2.528-22.36 2.463-28.776.843-8.1 4.018-9.722 7.971-5.25 6.222 2.981 5.12 7.324-.713 4.73-3.046 19.768-5.962 30.98-3.889 20.739h2.268l2.593-2.593 10.499-13.934 17.628-22.036 7.778-8.749 9.073-9.657 5.833-4.601h11.018l8.1 12.055-3.628 12.443-11.342 14.388-9.398 12.184-13.48 18.147-8.426 14.518.778 1.166 2.01-.194 30.46-6.481 16.462-2.982 19.637-3.37 8.88 4.148.971 4.213-3.5 8.62-20.998 5.184-24.628 4.926-36.682 8.685-.454.324.519.648 16.526 1.555 7.065.389h17.304l32.21 2.398 8.426 5.574 5.055 6.805-.843 5.184-12.962 6.611-17.498-4.148-40.83-9.721-14-3.5h-1.944v1.167l11.666 11.406 21.387 19.314 26.767 24.887 1.36 6.157-3.434 4.86-3.63-.518-23.526-17.693-9.073-7.972-20.545-17.304h-1.36v1.814l4.73 6.935 25.017 37.59 1.296 11.536-1.814 3.76-6.481 2.268-7.13-1.297-14.647-20.544-15.1-23.138-12.185-20.739-1.49.843-7.194 77.448-3.37 3.953-7.778 2.981-6.48-4.925-3.436-7.972 3.435-15.749 4.148-20.544 3.37-16.333 3.046-20.285 1.815-6.74-.13-.454-1.49.194-15.295 20.999-23.267 31.433-18.406 19.702-4.407 1.75-7.648-3.954.713-7.064 4.277-6.286 25.47-32.405 15.36-20.092 9.917-11.6-.065-1.686h-.583L44.07 198.125l-12.055 1.555-5.185-4.86.648-7.972 2.463-2.593 20.35-13.999z";

const OPENAI_PATH =
  "M22.282 9.821a5.985 5.985 0 0 0-.516-4.911 6.046 6.046 0 0 0-6.51-2.9A6.065 6.065 0 0 0 4.981 4.182a5.985 5.985 0 0 0-3.998 2.9 6.046 6.046 0 0 0 .743 7.096 5.98 5.98 0 0 0 .511 4.911 6.051 6.051 0 0 0 6.515 2.9A5.985 5.985 0 0 0 13.26 24a6.056 6.056 0 0 0 5.772-4.206 5.99 5.99 0 0 0 3.997-2.9 6.056 6.056 0 0 0-.747-7.073m-9.022 12.608a4.476 4.476 0 0 1-2.877-1.041l.142-.08 4.778-2.758a.795.795 0 0 0 .393-.682v-6.737l2.02 1.169a.07.07 0 0 1 .038.052v5.583a4.504 4.504 0 0 1-4.494 4.494M3.6 18.304a4.47 4.47 0 0 1-.535-3.014l.142.085 4.783 2.758a.77.77 0 0 0 .781 0l5.843-3.368v2.332a.08.08 0 0 1-.033.062L9.74 19.95a4.5 4.5 0 0 1-6.141-1.646M2.341 7.896a4.485 4.485 0 0 1 2.365-1.973V11.6a.766.766 0 0 0 .388.677l5.814 3.354-2.02 1.169a.08.08 0 0 1-.071 0l-4.83-2.787A4.504 4.504 0 0 1 2.34 7.872zm16.596 3.856-5.833-3.388L15.119 7.2a.08.08 0 0 1 .071 0l4.83 2.791a4.494 4.494 0 0 1-.676 8.104v-5.677a.79.79 0 0 0-.407-.667m2.011-3.023-.142-.085-4.773-2.782a.776.776 0 0 0-.786 0L9.409 9.23V6.897a.07.07 0 0 1 .028-.061l4.83-2.787a4.499 4.499 0 0 1 6.68 4.66zM8.307 12.863l-2.02-1.164a.08.08 0 0 1-.038-.056V6.074a4.499 4.499 0 0 1 7.376-3.453l-.142.08-4.778 2.758a.795.795 0 0 0-.393.682zm1.098-2.365 2.602-1.5 2.607 1.5v2.999l-2.598 1.5-2.607-1.5Z";

export type ProModelProvider = "Anthropic" | "OpenAI" | "Other";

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
  /** 左侧自定义图标节点（站内按模型自动匹配 / 管理员配置）；缺省用 provider 官方 logo。 */
  icon?: ReactNode;
  /** 该模型可用的思考档位（后端按模型配置）；缺省沿用外部传入的 effortLabels / 官方四档。 */
  effortLabels?: readonly string[];
  /** 该模型默认思考档位下标（由后台指定）。 */
  defaultEffort?: number;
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

const PROVIDERS: ProModelProvider[] = ["Anthropic", "OpenAI", "Other"];
const PROVIDER_TITLES: Record<ProModelProvider, string> = {
  Anthropic: "Anthropic",
  OpenAI: "OpenAI",
  Other: "站内模型",
};
const DEFAULT_EFFORT_LABELS = ["Low", "Medium", "High", "Max"] as const;
const DEFAULT_HINT_MAX = "Max uses your usage limit faster.";
const DEFAULT_HINT_ULTRA = "Ultra uses your limit fastest.";

// 官方 Effort Slider 的微光、星火与流动光效（2026-12-25 实测定点）：
// inner 层 10 粒（8 粒 4px 光点 + 2 粒 7px 星芒，白色，随 3.5px/s 速度漂移），
// outer 层 16 粒（11 粒 4px + 5 粒 9px 星芒，accent 衍生色，随 1.2px/s 漂移并上下浮动 2px）。
// 每粒随机 x/v/life/delay 固定生成，避免每次 re-render 跳位。
interface EffortSpark {
  x: number;
  v: number;
  life: number;
  delay: number;
  side?: 1 | -1;
  star: boolean;
}

function sparkRandom(seed: number): number {
  const x = Math.sin(seed * 91.17 + 13.73) * 43758.5453;
  return x - Math.floor(x);
}

function buildEffortSparks(
  count: number,
  seed: number,
  stars: Set<number>,
  lifeMin: number,
  lifeMax: number,
  withSide: boolean,
): EffortSpark[] {
  return Array.from({ length: count }, (_, i) => {
    const base = seed + i * 7;
    const life = lifeMin + sparkRandom(base + 1) * (lifeMax - lifeMin);
    const delay = life * sparkRandom(base + 2);
    const spark: EffortSpark = {
      x: 0.06 + sparkRandom(base + 3) * 0.88,
      v: sparkRandom(base + 4),
      life,
      delay,
      star: stars.has(i),
    };
    if (withSide) spark.side = sparkRandom(base + 5) < 0.5 ? -1 : 1;
    return spark;
  });
}

const INNER_SPARKS = buildEffortSparks(10, 11, new Set([3, 7]), 6.8, 9.0, false);
const OUTER_SPARKS = buildEffortSparks(16, 47, new Set([2, 5, 9, 12, 15]), 5.6, 8.4, true);

function sparkStyle(spark: EffortSpark): CSSProperties {
  const style: Record<string, string> = {
    "--_x": spark.x.toFixed(3),
    "--_v": spark.v.toFixed(3),
    "--_life": spark.life.toFixed(3),
    animationDuration: `${spark.life.toFixed(3)}s`,
    animationDelay: `${(-spark.delay).toFixed(3)}s`,
  };
  if (spark.side !== undefined) style["--_side"] = String(spark.side);
  return style as CSSProperties;
}

function ModelLogo({ provider }: { provider: ProModelProvider }) {
  if (provider === "OpenAI") {
    return (
      <svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
        <path d={OPENAI_PATH} />
      </svg>
    );
  }
  if (provider === "Other") {
    return (
      <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.8} aria-hidden="true">
        <path d="M12 3.5 14.1 9.9 20.5 12l-6.4 2.1L12 20.5 9.9 14.1 3.5 12l6.4-2.1L12 3.5Z" strokeLinejoin="round" />
      </svg>
    );
  }
  return (
    <svg viewBox="0 0 256 257" fill="#d97757" aria-hidden="true">
      <path d={ANTHROPIC_PATH} />
    </svg>
  );
}

function ModelIcon({ model, provider }: { model?: ProModelOption; provider?: ProModelProvider }) {
  if (model?.icon !== undefined) return <>{model.icon}</>;
  return <ModelLogo provider={provider ?? model?.provider ?? "Other"} />;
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
  /** 思考强度档位标签；缺省为官方四档 Low/Medium/High/Max，可传任意 ≥2 档（如中文五档）。 */
  effortLabels?: readonly string[];
  effortTitle?: string;
  effortHint?: string;
  effortMinLabel?: string;
  effortMaxLabel?: string;
  /** 以下为界面文案，缺省沿用官方英文；接入中文站点时由调用方覆盖。 */
  menuTitle?: string;
  selectLabel?: string;
  triggerAriaLabel?: string;
  listAriaLabel?: string;
  intelligenceLabel?: string;
  speedLabel?: string;
  contextLabel?: string;
  className?: string;
}

export function ProModelSelector({
  value,
  onChange,
  models = PRO_MODELS,
  effort: effortProp,
  defaultEffort = 3,
  onEffortChange,
  effortLabels,
  effortTitle = "Effort",
  effortHint,
  effortMinLabel = "Faster",
  effortMaxLabel = "Smarter",
  menuTitle = "Models",
  selectLabel = "Select model",
  triggerAriaLabel = "Model",
  listAriaLabel = "Models",
  intelligenceLabel = "Intelligence",
  speedLabel = "Speed",
  contextLabel = "context window",
  className,
}: ProModelSelectorProps) {
  const current = models.find((model) => model.value === value) ?? models[0];
  const modelEffortLabels =
    current?.effortLabels !== undefined && current.effortLabels.length >= 2
      ? current.effortLabels
      : effortLabels;
  const effortLevels =
    modelEffortLabels !== undefined && modelEffortLabels.length >= 2 ? modelEffortLabels : DEFAULT_EFFORT_LABELS;
  const maxEffort = effortLevels.length - 1;
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [internalEffort, setInternalEffort] = useState(Math.min(defaultEffort, maxEffort));
  const effort = Math.max(0, Math.min(maxEffort, effortProp ?? internalEffort));
  const [highlighted, setHighlighted] = useState(value);
  // 官方真实交互：鼠标点开时不预先高亮行/显示详情卡；悬停或键盘聚焦某行后才高亮并滑出详情卡。
  const [activeRow, setActiveRow] = useState<string | null>(null);
  const [keyboardNav, setKeyboardNav] = useState(false);
  const [dragging, setDragging] = useState(false);
  const [detailY, setDetailY] = useState(8);
  const [placement, setPlacement] = useState<"top" | "bottom">("top");
  const rootRef = useRef<HTMLDivElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const popoverRef = useRef<HTMLDivElement>(null);
  const detailRef = useRef<HTMLDivElement>(null);
  const itemRefs = useRef(new Map<string, HTMLButtonElement>());
  const closeTimer = useRef<number | null>(null);
  const pointerOpenRef = useRef(true);
  const suppressFocusRef = useRef(false);

  const grouped = PROVIDERS.map((provider) => ({
    provider,
    models: models.filter((model) => model.provider === provider),
  })).filter((group) => group.models.length > 0);

  function openMenu(keyboard = false) {
    if (closeTimer.current !== null) {
      window.clearTimeout(closeTimer.current);
      closeTimer.current = null;
    }
    setClosing(false);
    setOpen(true);
    setHighlighted(value);
    setActiveRow(keyboard ? value : null);
    setKeyboardNav(keyboard);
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
    const clamped = Math.max(0, Math.min(maxEffort, next));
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
      suppressFocusRef.current = true;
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
    // 官方：详情卡跟随选中项，纵向位置 = 项相对弹层顶 - 5px nudge，并夹在弹层可视范围内。
    // 用 rect 计算并除以入场动画 scale，避免弹层 scale(0.95) 时算偏。
    const popRect = pop.getBoundingClientRect();
    const itemRect = item.getBoundingClientRect();
    const scale = pop.offsetHeight > 0 ? popRect.height / pop.offsetHeight : 1;
    const next = (itemRect.top - popRect.top) / (scale > 0 ? scale : 1) - 5;
    // 官方详情卡允许探出弹层（只受视口边界约束）：按视口高度夹取，避免只剩 2 个模型时被弹层底边顶回。
    const detailScreenH = cardHeight * scale;
    const maxScreenTop = window.innerHeight - detailScreenH - 8;
    const detailScreenTop = Math.max(8, Math.min(popRect.top + next * scale, maxScreenTop));
    setDetailY((detailScreenTop - popRect.top) / (scale > 0 ? scale : 1));
  }, [open, highlighted]);

  const detail = models.find((model) => model.value === highlighted) ?? current;
  const ratio = maxEffort > 0 ? effort / maxEffort : 0;
  // 官方五档语义：最高档 = ultra（主色轨道 + 流光 + 光晕 + 内/外星火），次高档 = max（主色轨道 + 流光 + 高亮按钮）；
  // 四档及以下时最高档按 max 处理（对应官方 story 的 Low/Medium/High/Max）。
  const tone: "max" | "ultra" | null =
    effort === maxEffort
      ? effortLevels.length >= 5
        ? "ultra"
        : "max"
      : effortLevels.length >= 5 && effort === maxEffort - 1
        ? "max"
        : null;
  const hintMax = effortHint ?? DEFAULT_HINT_MAX;
  const hintUltra = effortHint ?? DEFAULT_HINT_ULTRA;

  // 强度文案切换动画（2026-12-25）：先非线性高斯模糊旧字 → 旧字上移/下移退场、新字从反方向滑入 → 非线性解除模糊。
  // 文字位移严格限制在值窗口（overflow hidden）内；升档：旧字上移、新字从下进；降档：旧字下移、新字从上进。
  const levelsKey = effortLevels.join("\u0001");
  const [valueSwap, setValueSwap] = useState<{ from: string; to: string; dir: "up" | "down"; seq: number } | null>(null);
  const prevEffortRef = useRef(effort);
  useEffect(() => {
    const prev = prevEffortRef.current;
    if (prev === effort) return;
    prevEffortRef.current = effort;
    setValueSwap({
      from: effortLevels[prev] ?? "",
      to: effortLevels[effort] ?? "",
      dir: effort > prev ? "up" : "down",
      seq: Date.now(),
    });
    const timer = window.setTimeout(() => setValueSwap(null), 520);
    return () => window.clearTimeout(timer);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [effort, levelsKey]);

  function moveFocus(event: ReactKeyboardEvent, index: number) {
    if (event.key !== "ArrowDown" && event.key !== "ArrowUp") return;
    event.preventDefault();
    const flat = grouped.flatMap((group) => group.models);
    const nextIndex = event.key === "ArrowDown" ? Math.min(flat.length - 1, index + 1) : Math.max(0, index - 1);
    const next = flat[nextIndex];
    if (!next) return;
    setHighlighted(next.value);
    setActiveRow(next.value);
    setKeyboardNav(true);
    itemRefs.current.get(next.value)?.focus();
  }

  return (
    <div className={`pro-model-selector${open ? " is-open" : ""}${closing ? " is-closing" : ""}${className ? ` ${className}` : ""}`} ref={rootRef}>
      <button
        ref={triggerRef}
        type="button"
        className="pro-model-selector__trigger"
        aria-label={`${triggerAriaLabel}, ${current?.name ?? ""}`}
        aria-haspopup="listbox"
        aria-expanded={open}
        onPointerDown={() => {
          pointerOpenRef.current = true;
          setKeyboardNav(false);
        }}
        onClick={(event) => {
          // 键盘 Enter/Space 触发 click 时 detail=0（按键盘模态处理）；鼠标点开不预高亮。
          pointerOpenRef.current = event.detail > 0;
          if (open) closeMenu();
          else openMenu(!pointerOpenRef.current);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            pointerOpenRef.current = false;
            setKeyboardNav(true);
            if (!open) openMenu(true);
          }
        }}
      >
        <span className="pro-model-selector__trigger-icon">
          <ModelIcon model={current} />
        </span>
        <span className="pro-model-selector__trigger-name">{current?.shortName ?? selectLabel}</span>
        <ChevronDown width={16} height={16} className="pro-model-selector__trigger-indicator" aria-hidden="true" />
      </button>

      {open && (
        <div className="pro-model-selector__popover" ref={popoverRef} data-placement={placement} data-exiting={closing || undefined}>
          <div className="pro-model-selector__title">{menuTitle}</div>
          <div
            className="pro-model-selector__list"
            role="listbox"
            aria-label={listAriaLabel}
            onMouseLeave={() => setActiveRow(null)}
          >
            {grouped.map((group) => (
              <div key={group.provider} className="pro-model-selector__group" role="group" aria-label={group.provider}>
                <div className="pro-model-selector__group-title">{PROVIDER_TITLES[group.provider] ?? group.provider}</div>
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
                      data-highlighted={model.value === activeRow || undefined}
                      data-focus-visible={keyboardNav && model.value === activeRow ? "true" : undefined}
                      ref={(node) => {
                        if (node) itemRefs.current.set(model.value, node);
                        else itemRefs.current.delete(model.value);
                      }}
                      onPointerEnter={() => {
                        setHighlighted(model.value);
                        setActiveRow(model.value);
                        setKeyboardNav(false);
                      }}
                      onFocus={() => {
                        if (suppressFocusRef.current) {
                          suppressFocusRef.current = false;
                          return;
                        }
                        setHighlighted(model.value);
                        setActiveRow(model.value);
                      }}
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
                        <ModelIcon model={model} />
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

          <div
            className="pro-model-selector__effort"
            data-tone={tone ?? undefined}
            data-effort={effort}
            style={{ "--model-selector-ratio": ratio } as CSSProperties}
          >
            <div className="pro-model-selector__effort-header">
              <span className="pro-model-selector__effort-label">{effortTitle}</span>
              <output className="pro-model-selector__effort-value" aria-live="polite">
                {valueSwap !== null ? (
                  <span className="pro-model-selector__effort-value-window">
                    <span
                      key={`from-${valueSwap.seq}`}
                      className="pro-model-selector__effort-value-text is-old"
                      data-dir={valueSwap.dir}
                      aria-hidden="true"
                    >
                      {valueSwap.from}
                    </span>
                    <span
                      key={`to-${valueSwap.seq}`}
                      className="pro-model-selector__effort-value-text is-new"
                      data-dir={valueSwap.dir}
                    >
                      {valueSwap.to}
                    </span>
                  </span>
                ) : (
                  <span className="pro-model-selector__effort-value-window">
                    <span className="pro-model-selector__effort-value-text is-static">{effortLevels[effort]}</span>
                  </span>
                )}
              </output>
            </div>
            <div className="pro-model-selector__effort-body">
              <div className="pro-model-selector__effort-track">
                <div className="pro-model-selector__effort-glow" aria-hidden="true" />
                <div className="pro-model-selector__effort-rail">
                  <div className="pro-model-selector__effort-fill">
                    <span className="pro-model-selector__effort-sheen" aria-hidden="true" />
                  </div>
                  <div className="pro-model-selector__effort-sparks" data-layer="inner" aria-hidden="true">
                    {INNER_SPARKS.map((spark, i) => (
                      <span
                        key={i}
                        className="pro-model-selector__effort-spark"
                        data-star={spark.star || undefined}
                        style={sparkStyle(spark)}
                      />
                    ))}
                  </div>
                  <div className="pro-model-selector__effort-ticks" aria-hidden="true">
                    {Array.from({ length: maxEffort + 1 }, (_, tick) => (
                      <span
                        key={tick}
                        className="pro-model-selector__effort-tick"
                        data-filled={effort >= tick || undefined}
                        style={{ left: `calc(${(tick / maxEffort) * 100}% - 1px)` }}
                      />
                    ))}
                  </div>
                  <span
                    className="pro-model-selector__effort-thumb"
                    data-dragging={dragging || undefined}
                    style={{ left: `calc(100% * ${ratio})` }}
                    aria-hidden="true"
                  />
                </div>
                <div className="pro-model-selector__effort-sparks" data-layer="outer" aria-hidden="true">
                  {OUTER_SPARKS.map((spark, i) => (
                    <span
                      key={i}
                      className="pro-model-selector__effort-spark"
                      data-star={spark.star || undefined}
                      style={sparkStyle(spark)}
                    />
                  ))}
                </div>
                <input
                  className="pro-model-selector__effort-input"
                  type="range"
                  min={0}
                  max={maxEffort}
                  step={1}
                  value={effort}
                  aria-label={effortTitle}
                  aria-valuetext={`${effortLevels[effort]}${tone !== null ? `. ${tone === "ultra" ? hintUltra : hintMax}` : ""}`}
                  onChange={(event) => updateEffort(Number(event.target.value))}
                  onPointerDown={() => setDragging(true)}
                  onPointerUp={() => setDragging(false)}
                  onPointerCancel={() => setDragging(false)}
                  onBlur={() => setDragging(false)}
                />
              </div>
              <div className="pro-model-selector__effort-ends" aria-hidden="true">
                <span>{effortMinLabel}</span>
                <span>{effortMaxLabel}</span>
              </div>
            </div>
            <div className="pro-model-selector__effort-hint" data-empty={tone === null || undefined}>
              <div className="pro-model-selector__effort-hint-content">
                <div className="pro-model-selector__effort-hint-body">
                  <CircleInfo width={14} height={14} className="pro-model-selector__effort-hint-icon" aria-hidden="true" />
                  <span className="pro-model-selector__effort-hint-stack">
                    <span className="pro-model-selector__effort-hint-text" data-active={tone === "max" || undefined}>
                      {hintMax}
                    </span>
                    <span className="pro-model-selector__effort-hint-text" data-active={tone === "ultra" || undefined}>
                      {hintUltra}
                    </span>
                  </span>
                </div>
              </div>
            </div>
          </div>

          <div
            className="pro-model-selector__detail"
            ref={detailRef}
            data-visible={(!closing && activeRow !== null) || undefined}
            style={{ transform: `translateY(${detailY}px)` }}
          >
            <div className="pro-model-selector__detail-body" key={detail.value}>
              <div className="pro-model-selector__detail-header">
                <div className="pro-model-selector__detail-title">
                  <span className="pro-model-selector__detail-icon">
                    <ModelIcon model={detail} />
                  </span>
                  <span className="pro-model-selector__detail-name">{detail.name}</span>
                </div>
                <p className="pro-model-selector__detail-description">
                  {detail.description.trim() !== "" ? detail.description : detail.value}
                </p>
              </div>
              <div className="pro-model-selector__detail-ratings">
                <div className="pro-model-selector__detail-rating">
                  <span>{intelligenceLabel}</span>
                  <Dots count={detail.intelligence} />
                </div>
                <div className="pro-model-selector__detail-rating">
                  <span>{speedLabel}</span>
                  <Dots count={detail.speed} />
                </div>
                {detail.context.trim() !== "" && detail.context.trim() !== "—" && (
                  <p className="pro-model-selector__detail-context">
                    <strong>{detail.context}</strong> {contextLabel}
                  </p>
                )}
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