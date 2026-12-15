// HeroUI Pro 复刻 · EmojiPicker（2026-12-05）
// 官方实测（Storybook）：触发器 27.5×28、字号 20、aria-haspopup=listbox；浮层 280×320、圆角 16、白底；
// 内容内距 8、gap 6；搜索行 40 高（右侧 24×24 肤色选择，圆角 6）；网格 6 列、条目 36×36 圆角 8、字号 24·36、悬停 soft 底；
// 底部页签栏 41 高、内距 6·4、gap 8、12·16，10 个分类（最近 / 表情 / 人物 / 动物 / 食物 / 活动 / 出行 / 物品 / 符号 / 旗帜）。
// 官方基于 React Aria Select；这里独立实现同样的几何与交互（搜索、分类、肤色、方向键、Esc / 外部点击关闭）。
import { useEffect, useMemo, useRef, useState, type ButtonHTMLAttributes, type KeyboardEvent, type ReactNode, type Ref } from "react";
import { Tooltip } from "@heroui/react";
import { Search } from "lucide-react";
import "../styles/pro.css";
import "./pro-emoji-picker.css";
import { DenseTooltip } from "./DenseTooltip";
import { EMOJI_DATASET } from "./emoji-data";

export interface ProEmojiEntry {
  /** 表情符号（基字，不带肤色修饰符） */
  e: string;
  /** 搜索用的英文名 */
  n: string;
  /** 额外搜索关键词（官方面板用 emoji-mart 的 keywords） */
  k?: string;
}

export interface ProEmojiCategory {
  key: string;
  label: string;
  icon: string;
  emojis: ProEmojiEntry[];
}

export interface ProEmojiPickerProps {
  value?: string;
  defaultValue?: string;
  onChange?: (emoji: string) => void;
  size?: "sm" | "md" | "lg";
  categories?: ProEmojiCategory[];
  /** 行内：面板常驻、不用弹出 */
  inline?: boolean;
  placeholder?: string;
}

const TONES = ["", "\u{1F3FB}", "\u{1F3FC}", "\u{1F3FD}", "\u{1F3FE}", "\u{1F3FF}"];
const TONE_HANDS = ["✋", "✋🏻", "✋🏼", "✋🏽", "✋🏾", "✋🏿"];
/** 已有肤色修饰符（把「最近用过」里存过的带色表情还原成基字）。 */
const TONE_RE = /[\u{1F3FB}-\u{1F3FF}]/gu;
const baseOf = (e: string): string => e.replace(TONE_RE, "");
/** 只认「单个可加肤色的基字（可带 VS16）」——ZWJ 序列 / 组合表情不能直接拼修饰符（会渲染成方块）。 */
const canTone = (e: string): boolean => /^\p{Emoji_Modifier_Base}\uFE0F?$/u.test(baseOf(e));
/** 按当前肤色渲染：基字 + 修饰符（去掉 VS16，官方序列不带它）。 */
const withTone = (e: string, t: number): string => {
  const base = baseOf(e);
  if (t === 0 || !canTone(base)) return base;
  return `${base.replace(/\uFE0F$/, "")}${TONES[t]}`;
};

/** 完整数据集（1870 项，官方 1923 项里除掉了 component 组）：生成文件见 emoji-data.ts。 */
export const DEFAULT_EMOJI_CATEGORIES: ProEmojiCategory[] = [
  { key: "recent", label: "Recently used", icon: "🕐", emojis: [] },
  ...EMOJI_DATASET,
];

export function ProEmojiPicker({ value, defaultValue = "😀", onChange, size = "md", categories = DEFAULT_EMOJI_CATEGORIES, inline = false, placeholder = "Search emoji..." }: ProEmojiPickerProps) {
  const root = useRef<HTMLDivElement>(null);
  const grid = useRef<HTMLDivElement>(null);
  const [open, setOpen] = useState(inline);
  const [inner, setInner] = useState(defaultValue);
  const [query, setQuery] = useState("");
  const [tab, setTab] = useState(() => categories.find((category) => category.key !== "recent")?.key ?? categories[0]?.key ?? "");
  const [tone, setTone] = useState(0);
  // 肤色选择行：点搜索行右侧的手势按钮展开（官方是一行 6 个手势，不是点一下轮换）
  const [toneOpen, setToneOpen] = useState(false);
  const [recent, setRecent] = useState<ProEmojiEntry[]>([{ e: "😀", n: "grinning" }, { e: "👍", n: "thumbs up" }, { e: "🎉", n: "party" }, { e: "❤️", n: "heart" }]);

  const current = value ?? inner;
  const all = useMemo(() => categories.map((category) => (category.key === "recent" ? { ...category, emojis: recent } : category)), [categories, recent]);
  const searching = query.trim() !== "";
  const results = useMemo(() => {
    if (!searching) return null;
    const needle = query.trim().toLowerCase();
    return all.flatMap((category) =>
      category.emojis.filter(
        (entry) =>
          entry.n.includes(needle) ||
          (entry.k ?? "").includes(needle) ||
          category.label.toLowerCase().includes(needle),
      ),
    );
  }, [all, query, searching]);
  const shown = results ?? all.find((category) => category.key === tab)?.emojis ?? [];

  useEffect(() => {
    if (inline || !open) return;
    const onDown = (event: PointerEvent) => {
      if (!root.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: globalThis.KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    window.addEventListener("pointerdown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("pointerdown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [open, inline]);

  const pick = (entry: ProEmojiEntry) => {
    const emoji = withTone(entry.e, tone);
    setInner(emoji);
    onChange?.(emoji);
    // 「最近」存基字，渲染时再按当前肤色上色（否则会出现「基字 + 两个修饰符」→ 方块）
    const base = baseOf(emoji);
    setRecent((prev) => [{ e: base, n: entry.n }, ...prev.filter((item) => item.e !== base)].slice(0, 12));
    if (!inline) setOpen(false);
  };

  const onGridKeyDown = (event: KeyboardEvent<HTMLDivElement>) => {
    const nodes = [...(grid.current?.querySelectorAll<HTMLButtonElement>(".pro-emoji-picker__item") ?? [])];
    const index = nodes.indexOf(document.activeElement as HTMLButtonElement);
    if (index < 0) return;
    const step = event.key === "ArrowRight" ? 1 : event.key === "ArrowLeft" ? -1 : event.key === "ArrowDown" ? 6 : event.key === "ArrowUp" ? -6 : 0;
    if (step === 0) return;
    event.preventDefault();
    nodes[Math.min(nodes.length - 1, Math.max(0, index + step))]?.focus();
  };

  const panel = (
    <div className="pro-emoji-picker__popover" data-inline={inline ? "true" : undefined} role="dialog" aria-label="表情选择">
      <div className="pro-emoji-picker__content">
        <div className="pro-emoji-picker__search">
          <span className="pro-emoji-picker__search-icon" aria-hidden="true">
            <Search size={16} />
          </span>
          <input className="pro-emoji-picker__input" type="text" value={query} placeholder={placeholder} aria-label="搜索表情" onChange={(event) => setQuery(event.currentTarget.value)} />
          <button
            type="button"
            className="pro-emoji-picker__skin"
            aria-label={`肤色 ${tone + 1}/6`}
            aria-expanded={toneOpen}
            onClick={() => setToneOpen((prev) => !prev)}
          >
            {TONE_HANDS[tone]}
          </button>
        </div>
        {toneOpen ? (
          <div className="pro-emoji-picker__tones" role="radiogroup" aria-label="肤色">
            {TONE_HANDS.map((hand, i) => (
              <button
                key={hand}
                type="button"
                role="radio"
                aria-checked={i === tone}
                aria-label={`肤色 ${i + 1}`}
                className="pro-emoji-picker__tone"
                onClick={() => {
                  setTone(i);
                  setToneOpen(false);
                }}
              >
                {hand}
              </button>
            ))}
          </div>
        ) : null}
        <DenseTooltip
          as="div"
          style={{ display: "flex", flex: "1 1 auto", flexDirection: "column", minHeight: 0 }}
          contentOf={(cell) => cell.dataset.tipKey ?? null}
        >
          <div ref={grid} className="pro-emoji-picker__grid" role="listbox" aria-label="表情" onKeyDown={onGridKeyDown}>
            {shown.length === 0 ? <span className="pro-emoji-picker__empty">没有匹配的表情</span> : null}
            {shown.map((entry) => (
              <button key={`${entry.e}-${entry.n}`} type="button" role="option" className="pro-emoji-picker__item" aria-selected={baseOf(entry.e) === baseOf(current)} aria-label={entry.n} data-tip-key={entry.n} onClick={() => pick(entry)}>
                {withTone(entry.e, tone)}
              </button>
            ))}
          </div>
        </DenseTooltip>
      </div>
      <div className="pro-emoji-picker__footer" role="tablist" aria-label="表情分类">
        {all.map((category) => (
          <Tooltip key={category.key} delay={0} closeDelay={0}>
            <Tooltip.Trigger
              render={(props) => {
                const { ref, ...rest } = props;
                return (
                  <button
                    {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
                    ref={ref as Ref<HTMLButtonElement>}
                    type="button"
                    role="tab"
                    className="pro-emoji-picker__tab"
                    aria-selected={!searching && category.key === tab}
                    aria-label={category.label}
                    onClick={() => { setQuery(""); setTab(category.key); }}
                  >
                    {category.icon}
                  </button>
                );
              }}
            />
            <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
              {category.label}
            </Tooltip.Content>
          </Tooltip>
        ))}
      </div>
    </div>
  );

  return (
    <div ref={root} className={`pro-emoji-picker pro-emoji-picker--${size}`} data-slot="emoji-picker">
      {inline ? null : (
        <button type="button" className="pro-emoji-picker__trigger" data-slot="emoji-picker-trigger" aria-label="Emoji" aria-haspopup="listbox" aria-expanded={open} onClick={() => setOpen((prev) => !prev)}>
          <span className="pro-emoji-picker__value" data-slot="emoji-picker-value">
            {current}
          </span>
        </button>
      )}
      {open ? panel : null}
    </div>
  );
}

// ---------------------------------------------------------------- 示例
const CUSTOM: ProEmojiCategory[] = [
  { key: "reactions", label: "Reactions", icon: "👍", emojis: [{ e: "👍", n: "thumbs up" }, { e: "❤️", n: "heart" }, { e: "🎉", n: "party" }, { e: "😂", n: "joy" }, { e: "😮", n: "surprised" }, { e: "😢", n: "cry" }] },
  { key: "status", label: "Status", icon: "🟢", emojis: [{ e: "🟢", n: "green circle" }, { e: "🟡", n: "yellow circle" }, { e: "🔴", n: "red circle" }, { e: "⚪", n: "white circle" }, { e: "⚫", n: "black circle" }, { e: "🔵", n: "blue circle" }] },
  { key: "recent", label: "Recently used", icon: "🕐", emojis: [] },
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

function PickerDemo({ size = "md" }: { size?: "sm" | "md" | "lg" }) {
  const [value, setValue] = useState("😀");
  return (
    <div className="pro-emoji-picker-demo__row">
      <ProEmojiPicker size={size} value={value} onChange={setValue} />
      <span className="pro-emoji-picker-demo__state">当前：{value}</span>
    </div>
  );
}

/** /pro/emoji-picker 页面。 */
export function ProEmojiPickerPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">浮层</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Emoji Picker</h1>
        <p>点触发器弹出 280×350 的表情面板：搜索、分类页签、一行 6 档肤色，方向键可在网格里移动。</p>
      </header>

      <Section title="默认" note="官方 Default · 280×350 面板">
        <PickerDemo />
      </Section>
      <Section title="尺寸" note="官方 Sizes · sm / md / lg">
        <div className="pro-emoji-picker-demo__sizes">
          <PickerDemo size="sm" />
          <PickerDemo size="md" />
          <PickerDemo size="lg" />
        </div>
      </Section>
      <Section title="行内" note="官方 Inline · 面板常驻">
        <ProEmojiPicker inline />
      </Section>
      <Section title="自定义分类" note="官方 Custom Categories">
        <ProEmojiPicker inline categories={CUSTOM} defaultValue="👍" />
      </Section>
    </div>
  );
}
