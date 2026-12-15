// HeroUI Pro 复刻 · Number Stepper（2026-12-05）
// Storybook：组 92×36 / padding 2 / 胶囊灰底；左右 32×32 白色圆钮 + 软阴影；
// 中间值 24 宽 / 14·600；输入负责键盘，按钮 tabIndex -1。独立重写为受控数字框。
import { useEffect, useState, type ButtonHTMLAttributes, type Ref } from "react";
import { Tooltip } from "@heroui/react";
import { Minus, Plus } from "@gravity-ui/icons";

export function ProNumberStepper({
  value,
  onChange,
  min = -Infinity,
  max = Infinity,
  step = 1,
  label = "数量",
  disabled = false,
}: {
  value: number;
  onChange?: (value: number) => void;
  min?: number;
  max?: number;
  step?: number;
  label?: string;
  disabled?: boolean;
}) {
  const [draft, setDraft] = useState(String(value));

  useEffect(() => {
    setDraft(String(value));
  }, [value]);

  function commit(next: number) {
    const clamped = Math.min(max, Math.max(min, next));
    onChange?.(clamped);
    setDraft(String(clamped));
  }

  return (
    <div className="pro-number-stepper" data-disabled={disabled || undefined}>
      <div className="pro-number-stepper__group">
        <Tooltip delay={0} closeDelay={0}>
          <Tooltip.Trigger
            render={(props) => {
              const { ref, ...rest } = props;
              return (
                <button
                  {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
                  ref={ref as Ref<HTMLButtonElement>}
                  type="button"
                  className="pro-number-stepper__button"
                  tabIndex={-1}
                  aria-label={`降低 ${label}`}
                  disabled={disabled || value <= min}
                  onClick={() => commit(value - step)}
                >
                  <Minus width={16} height={16} />
                </button>
              );
            }}
          />
          <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
            {`降低 ${label}`}
          </Tooltip.Content>
        </Tooltip>
        <input
          className="pro-number-stepper__input"
          aria-label={label}
          inputMode="numeric"
          autoComplete="off"
          spellCheck={false}
          value={draft}
          disabled={disabled}
          onChange={(e) => {
            const next = e.currentTarget.value;
            setDraft(next);
            const parsed = Number(next);
            if (next.trim() !== "" && Number.isFinite(parsed)) commit(parsed);
          }}
          onBlur={() => setDraft(String(value))}
          onKeyDown={(e) => {
            if (e.key === "ArrowUp") {
              e.preventDefault();
              commit(value + step);
            } else if (e.key === "ArrowDown") {
              e.preventDefault();
              commit(value - step);
            }
          }}
        />
        <Tooltip delay={0} closeDelay={0}>
          <Tooltip.Trigger
            render={(props) => {
              const { ref, ...rest } = props;
              return (
                <button
                  {...(rest as ButtonHTMLAttributes<HTMLButtonElement>)}
                  ref={ref as Ref<HTMLButtonElement>}
                  type="button"
                  className="pro-number-stepper__button"
                  tabIndex={-1}
                  aria-label={`提高 ${label}`}
                  disabled={disabled || value >= max}
                  onClick={() => commit(value + step)}
                >
                  <Plus width={16} height={16} />
                </button>
              );
            }}
          />
          <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
            {`提高 ${label}`}
          </Tooltip.Content>
        </Tooltip>
      </div>
    </div>
  );
}
