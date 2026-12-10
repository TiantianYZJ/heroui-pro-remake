// HeroUI Pro 复刻 · Cell Color Picker（2026-12-05）
// Storybook：行 252×36 / 12 内距与圆角；20px 圆形色板；弹层 248×308 / padding 8·8·12 /
// 20 圆角；232×232 饱和度-亮度区（16 圆角）+ 20 高色相条。
// 独立重写：HSV 状态、区域/色相指针拖动、键盘色相、点击外部关闭。
import { useEffect, useMemo, useRef, useState, type CSSProperties } from "react";

function clamp(value: number, min = 0, max = 1): number {
  return Math.min(max, Math.max(min, value));
}

function hsvToHex(h: number, s: number, v: number): string {
  const c = v * s;
  const x = c * (1 - Math.abs(((h / 60) % 2) - 1));
  const m = v - c;
  let r = 0, g = 0, b = 0;
  if (h < 60) [r, g, b] = [c, x, 0];
  else if (h < 120) [r, g, b] = [x, c, 0];
  else if (h < 180) [r, g, b] = [0, c, x];
  else if (h < 240) [r, g, b] = [0, x, c];
  else if (h < 300) [r, g, b] = [x, 0, c];
  else [r, g, b] = [c, 0, x];
  const to = (n: number) => Math.round((n + m) * 255).toString(16).padStart(2, "0");
  return `#${to(r)}${to(g)}${to(b)}`;
}

function hexToHsv(hex: string): { h: number; s: number; v: number } | null {
  const raw = hex.trim().replace(/^#/, "");
  const full = raw.length === 3 ? raw.split("").map((c) => c + c).join("") : raw;
  if (!/^[0-9a-f]{6}$/i.test(full)) return null;
  const r = parseInt(full.slice(0, 2), 16) / 255;
  const g = parseInt(full.slice(2, 4), 16) / 255;
  const b = parseInt(full.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  const d = max - min;
  let h = 0;
  if (d !== 0) {
    if (max === r) h = 60 * (((g - b) / d) % 6);
    else if (max === g) h = 60 * ((b - r) / d + 2);
    else h = 60 * ((r - g) / d + 4);
  }
  if (h < 0) h += 360;
  return { h, s: max === 0 ? 0 : d / max, v: max };
}

export function ProCellColorPicker({
  label = "强调色",
  value,
  defaultValue = "#3B82F6",
  onChange,
  disabled = false,
}: {
  label?: string;
  value?: string;
  defaultValue?: string;
  onChange?: (hex: string) => void;
  disabled?: boolean;
}) {
  const initial = hexToHsv(value ?? defaultValue) ?? { h: 217, s: 0.76, v: 0.96 };
  const [hsv, setHsv] = useState(initial);
  const [open, setOpen] = useState(false);
  const rootRef = useRef<HTMLDivElement>(null);
  const areaRef = useRef<HTMLDivElement>(null);
  const hex = useMemo(() => hsvToHex(hsv.h, hsv.s || 0, hsv.v), [hsv]);

  useEffect(() => {
    if (value === undefined) return;
    if (value.toUpperCase() === hex.toUpperCase()) return;
    const parsed = hexToHsv(value);
    if (parsed !== null) setHsv(parsed);
  }, [value, hex]);

  useEffect(() => {
    if (!open) return;
    const onDown = (event: PointerEvent) => {
      if (!rootRef.current?.contains(event.target as Node)) setOpen(false);
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setOpen(false);
    };
    document.addEventListener("pointerdown", onDown);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("pointerdown", onDown);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function commit(next: { h: number; s: number; v: number }) {
    setHsv(next);
    onChange?.(hsvToHex(next.h, next.s || 0, next.v));
  }

  function updateArea(clientX: number, clientY: number) {
    const area = areaRef.current;
    if (area === null) return;
    const rect = area.getBoundingClientRect();
    commit({
      h: hsv.h,
      s: clamp((clientX - rect.left) / rect.width),
      v: 1 - clamp((clientY - rect.top) / rect.height),
    });
  }

  function updateHue(clientX: number, element: HTMLElement) {
    const rect = element.getBoundingClientRect();
    commit({ ...hsv, h: clamp((clientX - rect.left) / rect.width) * 360 });
  }

  return (
    <div className="pro-cell-color" ref={rootRef}>
      <button
        type="button"
        className="pro-cell pro-cell-color__trigger"
        aria-haspopup="dialog"
        aria-expanded={open}
        aria-label={`${label}，当前 ${hex.toUpperCase()}`}
        disabled={disabled}
        onClick={() => setOpen((v) => !v)}
      >
        <span className="pro-cell__label">{label}</span>
        <span className="pro-cell-color__value">{hex.toUpperCase()}</span>
        <span
          className="pro-cell-color__swatch"
          style={{ "--pro-cell-color-swatch": hex } as CSSProperties}
          aria-hidden="true"
        />
      </button>

      {open && (
        <div className="pro-cell-color__popover" role="dialog" aria-label={`${label} 颜色选择`}>
          <div
            className="pro-cell-color__area"
            ref={areaRef}
            style={{
              background: `linear-gradient(to top, #000, transparent), linear-gradient(to right, #fff, transparent), hsl(${hsv.h} 100% 50%)`,
            }}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              updateArea(event.clientX, event.clientY);
            }}
            onPointerMove={(event) => {
              if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                updateArea(event.clientX, event.clientY);
              }
            }}
          >
            <span
              className="pro-cell-color__area-thumb"
              style={{ left: `${(hsv.s || 0) * 100}%`, top: `${(1 - hsv.v) * 100}%`, background: hex }}
              aria-hidden="true"
            />
          </div>

          <div className="pro-cell-color__hue">
            <div className="pro-cell-color__hue-head">
              <span>色相</span>
              <output>{Math.round(hsv.h)}°</output>
            </div>
            <div
              className="pro-cell-color__hue-track"
              role="slider"
              tabIndex={0}
              aria-label="色相"
              aria-valuemin={0}
              aria-valuemax={360}
              aria-valuenow={Math.round(hsv.h)}
              onPointerDown={(event) => {
                event.currentTarget.setPointerCapture(event.pointerId);
                updateHue(event.clientX, event.currentTarget);
              }}
              onPointerMove={(event) => {
                if (event.currentTarget.hasPointerCapture(event.pointerId)) {
                  updateHue(event.clientX, event.currentTarget);
                }
              }}
              onKeyDown={(event) => {
                if (event.key === "ArrowLeft" || event.key === "ArrowDown") {
                  event.preventDefault();
                  commit({ ...hsv, h: Math.max(0, hsv.h - 1) });
                } else if (event.key === "ArrowRight" || event.key === "ArrowUp") {
                  event.preventDefault();
                  commit({ ...hsv, h: Math.min(360, hsv.h + 1) });
                }
              }}
            >
              <span
                className="pro-cell-color__hue-thumb"
                style={{ left: `${(hsv.h / 360) * 100}%`, background: `hsl(${hsv.h} 100% 50%)` }}
                aria-hidden="true"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
