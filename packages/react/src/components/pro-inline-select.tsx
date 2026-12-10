// HeroUI Pro 复刻 · Inline Select（2026-12-06）
// Storybook：触发器 24 高 / padding 2·4 / radius 6 / 14 muted；
// 弹层 140 宽 / radius 22 / 阴影；列表 padding 6；选项 36 高 / padding 6·28·6·10 / radius 16，
// 选中项显示对勾，激活项双层 focus ring（2px bg + 4px primary）。
import { useEffect, useRef, useState } from "react";

function UpDownGlyph() {
  return (
    <svg width={16} height={16} viewBox="0 0 16 16" fill="none" aria-hidden="true" className="pro-inline-select__chev">
      <path
        clipRule="evenodd"
        d="M3.58 4.109a.75.75 0 0 0 1.061 1.06L8 1.811l3.354 3.353a.75.75 0 0 0 1.06-1.06L8.53.22a.75.75 0 0 0-1.06 0zm8.84 7.782a.75.75 0 1 0-1.061-1.06l-3.36 3.358-3.353-3.353a.75.75 0 1 0-1.06 1.06L7.47 15.78a.75.75 0 0 0 1.06 0z"
        fill="currentColor"
        fillRule="evenodd"
      />
    </svg>
  );
}

function CheckGlyph() {
  return (
    <svg width={16} height={16} viewBox="0 0 17 18" fill="none" aria-hidden="true" className="pro-inline-select__check">
      <polyline points="1 9 7 14 15 4" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

export interface ProInlineOption {
  value: string;
  label: string;
}

export function ProInlineSelect({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: string;
  options: ProInlineOption[];
  onChange?: (value: string) => void;
}) {
  const [open, setOpen] = useState(false);
  const [active, setActive] = useState(() => Math.max(0, options.findIndex((o) => o.value === value)));
  const rootRef = useRef<HTMLDivElement>(null);
  const current = options.find((o) => o.value === value);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    return () => document.removeEventListener("pointerdown", onDown);
  }, [open]);

  function choose(index: number) {
    const option = options[index];
    if (option === undefined) return;
    onChange?.(option.value);
    setActive(index);
    setOpen(false);
  }

  return (
    <div className="pro-inline-select" ref={rootRef}>
      <button
        type="button"
        className="pro-inline-select__trigger"
        aria-label={label}
        aria-haspopup="listbox"
        aria-expanded={open}
        onClick={() => {
          setActive(Math.max(0, options.findIndex((o) => o.value === value)));
          setOpen((v) => !v);
        }}
        onKeyDown={(event) => {
          if (event.key === "ArrowDown" || event.key === "ArrowUp") {
            event.preventDefault();
            if (!open) {
              setActive(Math.max(0, options.findIndex((o) => o.value === value)));
              setOpen(true);
              return;
            }
            setActive((i) => (event.key === "ArrowDown" ? Math.min(options.length - 1, i + 1) : Math.max(0, i - 1)));
          } else if (event.key === "Enter" || event.key === " ") {
            if (!open) return;
            event.preventDefault();
            choose(active);
          } else if (event.key === "Escape") {
            setOpen(false);
          }
        }}
      >
        <span className="pro-inline-select__value">{current?.label ?? value}</span>
        <UpDownGlyph />
      </button>

      {open && (
        <div className="pro-inline-select__popover">
          <div className="pro-inline-select__listbox" role="listbox" aria-label={label}>
            {options.map((option, index) => (
              <button
                key={option.value}
                type="button"
                role="option"
                aria-selected={option.value === value}
                className="pro-inline-select__option"
                data-active={index === active || undefined}
                data-selected={option.value === value || undefined}
                onPointerEnter={() => setActive(index)}
                onClick={() => choose(index)}
              >
                <span>{option.label}</span>
                {option.value === value && <CheckGlyph />}
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}