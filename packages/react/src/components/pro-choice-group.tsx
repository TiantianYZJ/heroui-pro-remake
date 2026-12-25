// HeroUI Pro 复刻 · Checkbox / Radio Button Group（2026-12-05）
// Storybook：组 360 宽 / 标题 14·500 + 说明 12 muted / 间距 12；
// 选项卡 padding 16·20 / radius 16 / 白底 / 选中 2px 内描边；复选 16×16 方块，单选 16 圆点；
// 指示器绝对定位在右上 16/12；卡片本身无 hover/缩放，动效只在指示器（勾线绘制 / 白点缩放）。
import type { ReactNode } from "react";

function CheckGlyph(): ReactNode {
  return (
    <svg viewBox="0 0 17 18" fill="none" aria-hidden="true">
      <polyline
        points="1 9 7 14 15 4"
        stroke="currentColor"
        strokeWidth={2}
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export interface ProChoiceItem {
  value: string;
  label: string;
  description?: string;
  meta?: string;
}

export function ProChoiceGroup({
  type = "checkbox",
  label,
  required = false,
  description,
  items,
  value,
  onChange,
}: {
  type?: "checkbox" | "radio";
  label: string;
  required?: boolean;
  description?: string;
  items: ProChoiceItem[];
  value: string[] | string;
  onChange?: (value: string[] | string) => void;
}) {
  const selectedValues = Array.isArray(value) ? value : [value];

  function toggle(item: ProChoiceItem) {
    if (type === "radio") {
      onChange?.(item.value);
      return;
    }
    const set = new Set(selectedValues);
    if (set.has(item.value)) set.delete(item.value);
    else set.add(item.value);
    onChange?.([...set]);
  }

  return (
    <div className="pro-choice" data-type={type} role={type === "radio" ? "radiogroup" : "group"} aria-label={label}>
      <div className="pro-choice__head">
        <span className="pro-choice__label">
          {label}
          {required ? (
            <span className="pro-choice__req" aria-hidden="true">
              {" "}
              *
            </span>
          ) : null}
        </span>
        {description !== undefined && <span className="pro-choice__description">{description}</span>}
      </div>
      <div className="pro-choice__items">
        {items.map((item) => {
          const selected = selectedValues.includes(item.value);
          const [metaValue, ...metaRest] = item.meta?.split("/") ?? [];
          return (
            <label key={item.value} className="pro-choice__item" data-selected={selected || undefined}>
              <input
                type={type}
                name={label}
                value={item.value}
                checked={selected}
                onChange={() => toggle(item)}
              />
              <span className="pro-choice__indicator" aria-hidden="true">
                {type === "checkbox" ? <CheckGlyph /> : <span className="pro-choice__dot" />}
              </span>
              <span className="pro-choice__content">
                <span className="pro-choice__title">{item.label}</span>
                {item.description !== undefined && <span className="pro-choice__desc">{item.description}</span>}
                {item.meta !== undefined && (
                  <span className="pro-choice__meta">
                    {metaValue}
                    {metaRest.length > 0 && <span className="pro-choice__meta-suffix">/{metaRest.join("/")}</span>}
                  </span>
                )}
              </span>
            </label>
          );
        })}
      </div>
    </div>
  );
}
