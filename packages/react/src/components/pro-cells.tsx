// HeroUI Pro 复刻 · Cell 表单族（2026-12-05）
// Storybook 计算样式：行 252×36 / padding 0 12 / radius 12 / gap 12 / 白底软阴影；
// 标签 14·500，值 14·400 muted；Switch 轨道 40×20，滑块 22×16；Slider 填充左灰右白 + 2×16 分隔针。
// 独立重写：原生输入承载键盘/指针，视觉层只负责还原。
import { useEffect, useId, useRef, useState, type ReactNode } from "react";

function CheckGlyph() {
  return (
    <svg width={14} height={14} viewBox="0 0 17 18" fill="none" aria-hidden="true">
      <polyline points="1 9 7 14 15 4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function UpDownGlyph() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden="true" className="pro-cell-select__chev">
      <path
        clipRule="evenodd"
        d="M3.58 4.109a.75.75 0 0 0 1.061 1.06L8 1.811l3.354 3.353a.75.75 0 0 0 1.06-1.06L8.53.22a.75.75 0 0 0-1.06 0zm8.84 7.782a.75.75 0 1 0-1.061-1.06l-3.36 3.358-3.353-3.353a.75.75 0 1 0-1.06 1.06L7.47 15.78a.75.75 0 0 0 1.06 0z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

export interface ProCellOption {
  value: string;
  label: string;
}

/* ---------------- CellSelect ---------------- */

export function ProCellSelect({
  label,
  value,
  options,
  onChange,
  disabled = false,
}: {
  label: string;
  value: string;
  options: ProCellOption[];
  onChange?: (value: string) => void;
  disabled?: boolean;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => Math.max(0, options.findIndex((o) => o.value === value)));
  const rootRef = useRef<HTMLDivElement>(null);
  const menuId = useId();
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (e: PointerEvent) => {
      if (!rootRef.current?.contains(e.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function choose(index: number) {
    const next = options[index];
    if (next === undefined) return;
    onChange?.(next.value);
    setActive(index);
    setOpen(false);
  }

  return (
    <div className="pro-cell-select" ref={rootRef}>
      <button
        type="button"
        className="pro-cell pro-cell-select__trigger"
        aria-haspopup="listbox"
        aria-expanded={open}
        aria-controls={menuId}
        disabled={disabled}
        onClick={() => {
          setActive(Math.max(0, options.findIndex((o) => o.value === value)));
          setOpen((v) => !v);
        }}
        onKeyDown={(e) => {
          if (e.key === "ArrowDown" || e.key === "ArrowUp") {
            e.preventDefault();
            if (!open) {
              setActive(Math.max(0, options.findIndex((o) => o.value === value)));
              setOpen(true);
              return;
            }
            setActive((i) => (e.key === "ArrowDown" ? Math.min(options.length - 1, i + 1) : Math.max(0, i - 1)));
          } else if (e.key === "Enter" || e.key === " ") {
            if (!open) return;
            e.preventDefault();
            choose(active);
          } else if (e.key === "Escape") {
            setOpen(false);
          }
        }}
      >
        <span className="pro-cell__label">{label}</span>
        <span className="pro-cell-select__value">{current?.label ?? value}</span>
        <UpDownGlyph />
      </button>
      {open && (
        <div className="pro-cell-select__menu" id={menuId} role="listbox" aria-label={label}>
          {options.map((option, i) => (
            <button
              key={option.value}
              type="button"
              role="option"
              aria-selected={option.value === value}
              className="pro-cell-select__option"
              data-active={i === active || undefined}
              onPointerEnter={() => setActive(i)}
              onClick={() => choose(i)}
            >
              <span>{option.label}</span>
              {option.value === value && <CheckGlyph />}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

/* ---------------- CellSwitch ---------------- */

export function ProCellSwitch({
  label,
  checked,
  onChange,
  description,
  disabled = false,
}: {
  label: string;
  checked: boolean;
  onChange?: (checked: boolean) => void;
  description?: ReactNode;
  disabled?: boolean;
}) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      className="pro-cell pro-cell-switch"
      data-selected={checked || undefined}
      disabled={disabled}
      onClick={() => onChange?.(!checked)}
    >
      <span className="pro-cell__text">
        <span className="pro-cell__label">{label}</span>
        {description !== undefined && <span className="pro-cell__desc">{description}</span>}
      </span>
      <span className="pro-cell-switch__track" aria-hidden="true">
        <span className="pro-cell-switch__thumb" />
      </span>
    </button>
  );
}

/* ---------------- CellSlider ---------------- */

export function ProCellSlider({
  label,
  value,
  onChange,
  min = 0,
  max = 1,
  step = 0.01,
  format = (v: number) => v.toFixed(2),
  disabled = false,
}: {
  label: string;
  value: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  format?: (value: number) => string;
  disabled?: boolean;
}) {
  const pct = ((value - min) / (max - min)) * 100;
  return (
    <div className="pro-cell pro-cell-slider" data-disabled={disabled || undefined}>
      <span className="pro-cell-slider__fill" style={{ width: `${pct}%` }} aria-hidden="true" />
      <span className="pro-cell-slider__needle" style={{ left: `${pct}%` }} aria-hidden="true" />
      <span className="pro-cell__label pro-cell-slider__label">{label}</span>
      <span className="pro-cell-slider__output">{format(value)}</span>
      <input
        className="pro-cell-slider__input"
        type="range"
        aria-label={label}
        min={min}
        max={max}
        step={step}
        value={value}
        disabled={disabled}
        onChange={(e) => onChange?.(Number(e.currentTarget.value))}
      />
    </div>
  );
}
