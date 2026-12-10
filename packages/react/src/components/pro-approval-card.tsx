// HeroUI Pro 复刻 · Approval Card（2026-12-06）
// Storybook：卡 400×264 / padding 8 / gap 4 / radius 24；header 36（title 16·600 + 24 关闭）；
// 选项 52 高 / padding 6·8 / 16 单选圆；footer 48，分页点 + 1/3 + 跳过/继续。
import { useState } from "react";
import { Xmark } from "@gravity-ui/icons";

export interface ProApprovalOption {
  value: string;
  label: string;
  description?: string;
  /** 选中后出现的自填输入框占位符（如“其他”） */
  inputPlaceholder?: string;
}

export interface ProApprovalStep {
  id: string;
  title: string;
  options: ProApprovalOption[];
}

export function ProApprovalCard({
  steps,
  onDismiss,
  onSubmit,
}: {
  steps: ProApprovalStep[];
  onDismiss?: () => void;
  onSubmit?: (answers: Record<string, string>) => void;
}) {
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<string, string>>({});
  const [texts, setTexts] = useState<Record<string, string>>({});
  const step = steps[index];
  const selected = answers[step.id];
  const isLast = index === steps.length - 1;

  function goNext() {
    if (isLast) {
      const payload = { ...answers };
      for (const [stepId, value] of Object.entries(texts)) payload[`${stepId}.text`] = value;
      onSubmit?.(payload);
      return;
    }
    setIndex((v) => Math.min(steps.length - 1, v + 1));
  }

  return (
    <div className="pro-approval" role="group" aria-labelledby="pro-approval-title">
      <div className="pro-approval__header">
        <h3 key={step.id} id="pro-approval-title" className="pro-approval__title">{step.title}</h3>
        <button type="button" className="pro-approval__dismiss" aria-label="关闭审批卡" onClick={onDismiss}>
          <Xmark width={16} height={16} />
        </button>
      </div>

      <div className="pro-approval__content" key={step.id}>
        <div className="pro-approval__options" role="radiogroup" aria-labelledby="pro-approval-title">
          {step.options.map((option) => {
            const active = selected === option.value;
            return (
              <div key={option.value} className="pro-approval__option" data-selected={active || undefined}>
                <label className="pro-approval__option-main">
                  <input
                    type="radio"
                    name={step.id}
                    value={option.value}
                    checked={active}
                    onChange={() => setAnswers((prev) => ({ ...prev, [step.id]: option.value }))}
                  />
                  <span className="pro-approval__radio" aria-hidden="true">
                    <span className="pro-approval__radio-dot" />
                  </span>
                  <span className="pro-approval__text">
                    <span className="pro-approval__label">{option.label}</span>
                    {option.description !== undefined && <span className="pro-approval__desc">{option.description}</span>}
                  </span>
                </label>
                {active && option.inputPlaceholder !== undefined && (
                  <input
                    className="pro-approval__input"
                    aria-label={`${option.label}补充说明`}
                    placeholder={option.inputPlaceholder}
                    value={texts[step.id] ?? ""}
                    onChange={(event) => setTexts((prev) => ({ ...prev, [step.id]: event.currentTarget.value }))}
                    autoFocus
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>

      <div className="pro-approval__footer">
        <div className="pro-approval__steps" role="tablist" aria-label="问题进度">
          {steps.map((item, i) => (
            <button
              key={item.id}
              type="button"
              role="tab"
              aria-selected={i === index}
              aria-label={`第 ${i + 1} 个问题${answers[item.id] !== undefined ? "，已回答" : "，未回答"}`}
              className="pro-approval__step"
              data-current={i === index || undefined}
              data-answered={answers[item.id] !== undefined || undefined}
              onClick={() => setIndex(i)}
            />
          ))}
        </div>
        <span className="pro-approval__counter"><strong>{index + 1}</strong><span>/{steps.length}</span></span>
        <div className="pro-approval__actions">
          <button type="button" className="pro-approval__skip" onClick={goNext}>跳过</button>
          <button type="button" className="pro-approval__continue" disabled={selected === undefined} onClick={goNext}>
            {isLast ? "提交" : "继续"}
          </button>
        </div>
      </div>
    </div>
  );
}