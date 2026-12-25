// HeroUI Pro 复刻 · Prompt Input（2026-12-06 按官方 Storybook 实测校准）
// Storybook 实测（iframe.html + 计算样式）：
// - 外壳宽 100% / max 640 / radius 16 / 无边框 / overflow hidden；内容纵向排、gap 4
// - textarea min-height 56 / padding 16·16·10（有附件时上 4）/ 14·20，margin-bottom 56
// - 工具栏绝对定位 left/right/bottom 12 / 高 40 / gap 8；附件钮与发送钮 40×40 / radius 24
// - 附件条 padding 12·12·4 / gap 8；图片 = 64×64 预览块，文档 = 76×64 图标 + 删除钮（不显示名称）
// - 紧凑（无附件）：grid 40·1fr·40 / radius 24 / min-height 48 / 按钮 32
// - 紧凑 + 有附件：官方切成堆叠卡片（flex 纵向）——圆角 24→16、min-height 48→112 过渡 .2s；
//   附件条在上、textarea min-height 72 / margin-bottom 48 / padding 4·12·8、工具栏 32 贴底 12
import { useEffect, useLayoutEffect, useRef, useState, type ChangeEvent, type KeyboardEvent } from "react";
import { Paperclip } from "@gravity-ui/icons";
import { ArrowUp } from "lucide-react";
import { Tooltip } from "@heroui/react";
import { ProChatAttachment } from "./pro-chat-attachment";
import { ProModelSelector, PRO_MODELS, type ProModelOption } from "./pro-model-selector";

function formatSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function fileKey(file: File, index: number): string {
  return `${file.name}-${file.lastModified}-${index}`;
}

export type ProPromptStatus = "ready" | "submitted" | "streaming";

export interface ProPromptInputProps {
  variant?: "primary" | "secondary";
  layout?: "stacked" | "compact";
  className?: string;
  model?: string;
  onModelChange?: (value: string) => void;
  models?: ProModelOption[];
  showModelSelector?: boolean;
  showAttachments?: boolean;
  effort?: number;
  onEffortChange?: (value: number) => void;
  effortLabels?: readonly string[];
  effortTitle?: string;
  effortHint?: string;
  effortMinLabel?: string;
  effortMaxLabel?: string;
  /** 模型选择器文案覆盖（缺省英文官方文案；站内传中文）。 */
  menuTitle?: string;
  selectLabel?: string;
  triggerAriaLabel?: string;
  listAriaLabel?: string;
  intelligenceLabel?: string;
  speedLabel?: string;
  contextLabel?: string;
  /** 受控状态（如接入真实请求时由外部驱动）；缺省使用内置演示状态机。 */
  status?: ProPromptStatus;
  onStop?: () => void;
  placeholder?: string;
  footer?: string | null;
  maxHeight?: number;
  disabled?: boolean;
  onSend?: (value: string) => void;
  sendLabel?: string;
  stopLabel?: string;
  attachLabel?: string;
}

export function ProPromptInput({
  variant = "primary",
  layout = "stacked",
  className,
  model,
  onModelChange,
  models = PRO_MODELS,
  showModelSelector = true,
  showAttachments = true,
  effort,
  onEffortChange,
  effortLabels,
  effortTitle,
  effortHint,
  effortMinLabel,
  effortMaxLabel,
  menuTitle,
  selectLabel,
  triggerAriaLabel,
  listAriaLabel,
  intelligenceLabel,
  speedLabel,
  contextLabel,
  status: statusProp,
  onStop,
  placeholder = "What do you want to know?",
  footer = "AI can make mistakes. Check important info.",
  maxHeight = 240,
  disabled = false,
  onSend,
  sendLabel = "Send message",
  stopLabel = "Stop",
  attachLabel = "Attach file",
}: ProPromptInputProps) {
  const [value, setValue] = useState("");
  const [files, setFiles] = useState<File[]>([]);
  const [internalStatus, setInternalStatus] = useState<ProPromptStatus>("ready");
  const status = statusProp ?? internalStatus;
  const [internalModel, setInternalModel] = useState(
    models.some((item) => item.value === "claude-opus-5-5") ? "claude-opus-5-5" : models[0]?.value ?? "",
  );
  const modelValue = model ?? internalModel;
  const taRef = useRef<HTMLTextAreaElement>(null);
  const fileRef = useRef<HTMLInputElement>(null);
  const timerRef = useRef<number | null>(null);
  const compact = layout === "compact";
  const hasDraft = value.trim().length > 0;
  const stopMode = status !== "ready" && !hasDraft;

  useLayoutEffect(() => {
    const el = taRef.current;
    if (!el || compact) return;
    el.style.height = "auto";
    const next = Math.min(Math.max(el.scrollHeight, 56), maxHeight);
    el.style.height = `${next}px`;
  }, [value, compact, maxHeight, files.length]);

  useEffect(() => {
    return () => {
      if (timerRef.current !== null) window.clearTimeout(timerRef.current);
    };
  }, []);

  // 图片附件用本地对象 URL 做真实预览；文件列表变化或卸载时撤销旧 URL
  const [previews, setPreviews] = useState<Record<string, string>>({});
  useEffect(() => {
    const created: Record<string, string> = {};
    files.forEach((file, index) => {
      if (file.type.startsWith("image/")) created[fileKey(file, index)] = URL.createObjectURL(file);
    });
    setPreviews(created);
    return () => {
      for (const url of Object.values(created)) URL.revokeObjectURL(url);
    };
  }, [files]);

  function sendDraft() {
    const text = value.trim();
    if (text.length === 0) return;
    // 生成中直接发送新 prompt：交给上层中断上一轮并按选中分支开启新轮次（空输入时按钮才是停止）。
    onSend?.(text);
    setValue("");
    setFiles([]);
    if (status === "ready" && statusProp === undefined) {
      setInternalStatus("submitted");
      timerRef.current = window.setTimeout(() => {
        setInternalStatus("streaming");
        timerRef.current = null;
      }, 600);
    }
  }

  function submit() {
    if (disabled) return;
    if (status !== "ready" && value.trim().length === 0) {
      if (statusProp === undefined) {
        if (timerRef.current !== null) window.clearTimeout(timerRef.current);
        setInternalStatus("ready");
      }
      onStop?.();
      return;
    }
    sendDraft();
  }

  function onKeyDown(event: KeyboardEvent<HTMLTextAreaElement>) {
    if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) {
      event.preventDefault();
      // 空输入时按 Enter 不触发停止；有草稿时（即使正在生成）发送并打断上一轮。
      if (value.trim().length === 0) return;
      sendDraft();
    }
  }

  function addFiles(event: ChangeEvent<HTMLInputElement>) {
    const picked = [...(event.target.files ?? [])].slice(0, 4);
    if (picked.length > 0) setFiles((list) => [...list, ...picked].slice(0, 4));
    event.target.value = "";
  }

  return (
    <div
      className={`pro-prompt-input pro-prompt-input--${layout} pro-prompt-input--${variant}${className ? ` ${className}` : ""}`}
      data-status={status}
      data-disabled={disabled || undefined}
    >
      <div
        className="pro-prompt-input__shell"
        data-has-attachments={files.length > 0 || undefined}
        onMouseDown={(event) => {
          if ((event.target as HTMLElement).closest("button, input, textarea, a")) return;
          taRef.current?.focus();
        }}
      >
        {files.length > 0 && (
          <div className="pro-prompt-input__attachments">
            {files.map((file, index) => {
              const key = fileKey(file, index);
              const preview = previews[key];
              return (
                <ProChatAttachment
                  key={key}
                  name={file.name}
                  size={formatSize(file.size)}
                  variant={preview === undefined ? "file" : "media"}
                  src={preview}
                  compact
                  onRemove={() => setFiles((list) => list.filter((_, i) => i !== index))}
                />
              );
            })}
          </div>
        )}
        <div className="pro-prompt-input__content">
          <textarea
            ref={taRef}
            className="pro-prompt-input__textarea"
            rows={1}
            value={value}
            placeholder={placeholder}
            disabled={disabled}
            aria-label={placeholder}
            onChange={(event) => setValue(event.target.value)}
            onKeyDown={onKeyDown}
          />
        </div>
        <div className="pro-prompt-input__toolbar">
          <div className="pro-prompt-input__toolbar-start">
            {showAttachments && (
              <>
                <input ref={fileRef} type="file" multiple hidden onChange={addFiles} />
                <Tooltip delay={0} closeDelay={0}>
                  <Tooltip.Trigger>
                    <button
                      type="button"
                      className="pro-prompt-input__action"
                      aria-label={attachLabel}
                      disabled={disabled}
                      onClick={() => fileRef.current?.click()}
                    >
                      <Paperclip width={16} height={16} aria-hidden="true" />
                    </button>
                  </Tooltip.Trigger>
                  <Tooltip.Content placement="top" offset={6} className="pro-tooltip">
                    {attachLabel}
                  </Tooltip.Content>
                </Tooltip>
              </>
            )}
          </div>
          <div className="pro-prompt-input__toolbar-end">
            {showModelSelector && !compact && (
              <ProModelSelector
                value={modelValue}
                models={models}
                effort={effort}
                onEffortChange={onEffortChange}
                effortLabels={effortLabels}
                effortTitle={effortTitle}
                effortHint={effortHint}
                effortMinLabel={effortMinLabel}
                effortMaxLabel={effortMaxLabel}
                menuTitle={menuTitle}
                selectLabel={selectLabel}
                triggerAriaLabel={triggerAriaLabel}
                listAriaLabel={listAriaLabel}
                intelligenceLabel={intelligenceLabel}
                speedLabel={speedLabel}
                contextLabel={contextLabel}
                onChange={(next) => {
                  if (model === undefined) setInternalModel(next);
                  onModelChange?.(next);
                }}
              />
            )}
            <button
              type="button"
              className="pro-prompt-input__send"
              data-state={stopMode ? status : "ready"}
              data-mode={stopMode ? "stop" : "send"}
              aria-label={stopMode ? stopLabel : sendLabel}
              disabled={disabled || (status === "ready" && !hasDraft)}
              onClick={submit}
            >
              {!stopMode ? (
                <ArrowUp size={16} strokeWidth={2.25} aria-hidden="true" />
              ) : status === "submitted" ? (
                <span className="pro-prompt-input__spinner" aria-hidden="true" />
              ) : (
                <span className="pro-prompt-input__stop" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>
      </div>
      {footer !== null && <p className="pro-prompt-input__footer">{footer}</p>}
    </div>
  );
}