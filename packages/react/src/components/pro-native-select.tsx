// HeroUI Pro 复刻 · Native Select（2026-12-06）
// Storybook：36 高 / padding 8·32·8·12 / radius 12 / 14 muted / 白色软阴影；
// 右侧 16 chevron；原生 select 保留系统弹层。独立重写：受控 value、hover/focus 态。
import type { ReactNode } from "react";

export interface ProNativeOption {
  value: string;
  label: string;
}

export function ProNativeSelect({
  value,
  options,
  onChange,
  placeholder = "Select status",
  label = "选择状态",
}: {
  value: string;
  options: ProNativeOption[];
  onChange?: (value: string) => void;
  placeholder?: string;
  label?: string;
}): ReactNode {
  return (
    <div className="pro-native-select">
      <select
        className="pro-native-select__select"
        aria-label={label}
        value={value}
        onChange={(event) => onChange?.(event.currentTarget.value)}
      >
        <option value="">{placeholder}</option>
        {options.map((option) => (
          <option key={option.value} value={option.value}>{option.label}</option>
        ))}
      </select>
      <span className="pro-native-select__indicator" aria-hidden="true">
        <svg width={16} height={16} viewBox="0 0 24 24" fill="none">
          <path d="m6 9 6 6 6-6" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round" />
        </svg>
      </span>
    </div>
  );
}