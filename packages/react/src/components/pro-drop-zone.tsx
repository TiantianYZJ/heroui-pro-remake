// HeroUI Pro 复刻 · DropZone（2026-12-05）
// 官方实测（Storybook）：区域 420×202、纵向居中、gap 8、内距 32·24、1px 虚线 oklch(0.8263 0.0013 285.9)、圆角 16，悬停无变化；
// 图标 32 muted；标题 14·20·500；说明 12·16 muted；触发按钮 40 高 / 内距 0·16 / 圆角 24 / 发丝边，悬停底色 soft 60%；
// 文件列表 gap 8；条目内距 12 / gap 12 / 圆角 16 / 发丝边；32×40 文件图标 + 21×14 格式角标（8·8·700 白字）；
// 文件名 14·20·500；元信息 12·16 muted；进度条 8 高；移除钮 24×24 圆角 6 muted；失败条目红色描边 + 「Try again」胶囊。
// 区域本身官方没有悬停 / 按下反馈，这里按站内硬标准补了极轻的底色与按压缩放。
import { useCallback, useEffect, useRef, useState, type DragEvent, type ReactNode } from "react";
import { Button } from "@heroui/react";
import { AppTooltip } from "./AppTooltip";
import "../styles/pro.css";
import "./pro-drop-zone.css";

export type ProDropZoneFileStatus = "pending" | "uploading" | "complete" | "failed";

export interface ProDropZoneFile {
  id: string;
  name: string;
  size: number;
  /** 0–100 */
  progress: number;
  status: ProDropZoneFileStatus;
  error?: string;
  /** 图片缩略图地址（给了就用它替代文件格式图标）。 */
  thumbnailUrl?: string;
  /** 文件行下方附加内容（如元数据摘要）。 */
  meta?: ReactNode;
}

/** 文件行文案（默认英文，给 Pro 实验室看；站内使用传中文）。 */
export interface FileLabels {
  pending?: string;
  uploading?: string;
  complete?: string;
  failed?: string;
  retry?: string;
}

export interface ProDropZoneProps {
  label?: string;
  description?: string;
  triggerLabel?: string;
  accept?: string;
  multiple?: boolean;
  /** 单文件大小上限（字节），超出记为失败 */
  maxSize?: number;
  disabled?: boolean;
  icon?: ReactNode;
  /** 自定义触发器，替换默认的胶囊按钮 */
  trigger?: ReactNode;
  files?: ProDropZoneFile[];
  onFilesChange?: (files: ProDropZoneFile[]) => void;
  /** 选中/拖入原始 File 列表（真实上传用；本组件不做网络请求）。 */
  onFilesSelected?: (files: File[]) => void;
  /** 文件行文案（可选）。 */
  labels?: FileLabels;
  /** 点击缩略图（灯箱预览）。 */
  onPreview?: (id: string) => void;
  /** 某一行是否显示移除按钮（缺省全显示）。 */
  canRemove?: (file: ProDropZoneFile) => boolean;
  /** 移除前的闸：返回 false 则本次不删除（可用于二次确认）。 */
  beforeRemove?: (id: string) => boolean;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
  compact?: boolean;
  width?: number;
  /** 选中文件后模拟上传进度（演示用） */
  simulateUpload?: boolean;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${Math.round(bytes / 1024)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function formatOf(name: string): string {
  const ext = name.includes(".") ? name.split(".").pop() ?? "" : "";
  return ext.toLowerCase();
}

function UploadIcon() {
  return (
    <svg viewBox="0 0 16 16" width={32} height={32} fill="none" aria-hidden="true">
      <path d="M4.6 12.4a3 3 0 0 1-.5-5.96A4.5 4.5 0 0 1 12.6 5.5a3.45 3.45 0 0 1-.5 6.9" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
      <path d="M8 11.2V6.6M8 6.6 5.9 8.7M8 6.6l2.1 2.1" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FileIcon({ format }: { format: string }) {
  return (
    <span className="pro-drop-zone__file-icon" aria-hidden="true">
      <svg viewBox="0 0 32 40" width={32} height={40} fill="none">
        <path d="M6 1.5h13.5l8 8V36a2.5 2.5 0 0 1-2.5 2.5H6A2.5 2.5 0 0 1 3.5 36V4A2.5 2.5 0 0 1 6 1.5Z" stroke="currentColor" strokeWidth={1.2} />
        <path d="M19.5 1.5V7a2.5 2.5 0 0 0 2.5 2.5h5.5" stroke="currentColor" strokeWidth={1.2} />
      </svg>
      <span className="pro-drop-zone__file-badge" data-format={format}>
        {format.slice(0, 4).toUpperCase()}
      </span>
    </span>
  );
}

function TrashIcon() {
  return (
    <svg viewBox="0 0 16 16" width={16} height={16} fill="none" aria-hidden="true">
      <path d="M3 4.5h10M6.4 4.5V3h3.2v1.5M4.4 4.5l.6 8.2h5.9l.7-8.2M6.7 7v3.6M9.3 7v3.6" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function FileRow({
  file,
  compact,
  labels,
  canRemove,
  onPreview,
  onRemove,
  onRetry,
}: {
  file: ProDropZoneFile;
  compact: boolean;
  labels?: FileLabels;
  canRemove?: (file: ProDropZoneFile) => boolean;
  onPreview?: (id: string) => void;
  onRemove?: (id: string) => void;
  onRetry?: (id: string) => void;
}) {
  const format = formatOf(file.name);
  return (
    <div className="pro-drop-zone__file-item" data-status={file.status}>
      {file.thumbnailUrl !== undefined ? (
        <AppTooltip content="预览图片" triggerStyle={{ flex: "none" }}>
          <button
            type="button"
            className="pro-drop-zone__thumb"
            aria-label={`预览 ${file.name}`}
            onClick={() => onPreview?.(file.id)}
          >
            <img src={file.thumbnailUrl} alt="" />
          </button>
        </AppTooltip>
      ) : (
        <FileIcon format={format} />
      )}
      <div className="pro-drop-zone__file-info">
        <span className="pro-drop-zone__file-name">{file.name}</span>
        <span className="pro-drop-zone__file-meta">
          {formatBytes(file.size)}
          <span className="pro-drop-zone__file-sep" aria-hidden="true">
            |
          </span>
          {file.status === "complete" ? (
            <span className="pro-drop-zone__file-status" data-status="complete">
              <svg viewBox="0 0 12 12" width={12} height={12} fill="none" aria-hidden="true">
                <circle cx="6" cy="6" r="5" fill="currentColor" />
                <path d="M3.8 6.2 5.4 7.8 8.3 4.6" stroke="#fff" strokeWidth={1.3} strokeLinecap="round" strokeLinejoin="round" />
              </svg>
              {labels?.complete ?? "Complete"}
            </span>
          ) : null}
          {file.status === "pending" ? (
            <span className="pro-drop-zone__file-status">{labels?.pending ?? "Ready"}</span>
          ) : null}
          {file.status === "uploading" ? (
            <span className="pro-drop-zone__file-status">{labels?.uploading ?? "Uploading..."}</span>
          ) : null}
          {file.status === "failed" ? (
            <span className="pro-drop-zone__file-status" data-status="failed">
              <svg viewBox="0 0 12 12" width={12} height={12} fill="none" aria-hidden="true">
                <circle cx="6" cy="6" r="5" fill="currentColor" />
                <path d="M4.2 4.2 7.8 7.8M7.8 4.2 4.2 7.8" stroke="#fff" strokeWidth={1.3} strokeLinecap="round" />
              </svg>
              {file.error ?? labels?.failed ?? "Failed"}
            </span>
          ) : null}
        </span>
        {!compact && (file.status === "uploading" || file.status === "complete") ? (
          <span className="pro-drop-zone__progress" role="progressbar" aria-valuenow={file.progress} aria-valuemin={0} aria-valuemax={100} aria-label={`${file.name} 上传进度`}>
            <span className="pro-drop-zone__progress-fill" style={{ width: `${file.progress}%` }} />
          </span>
        ) : null}
        {file.meta !== undefined && <div className="pro-drop-zone__file-extra">{file.meta}</div>}
        {file.status === "failed" && onRetry ? (
          <button type="button" className="pro-drop-zone__retry" onClick={() => onRetry(file.id)}>
            {labels?.retry ?? "Try again"}
          </button>
        ) : null}
      </div>
      {canRemove === undefined || canRemove(file) ? (
        <AppTooltip content="移除文件" triggerStyle={{ flex: "none" }}>
          <button
            type="button"
            className="pro-drop-zone__file-remove"
            aria-label={`移除 ${file.name}`}
            onClick={() => onRemove?.(file.id)}
          >
            <TrashIcon />
          </button>
        </AppTooltip>
      ) : null}
    </div>
  );
}

export function ProDropZone({
  label = "Drag files here or click to browse",
  description = "Supports JPEG, PNG, PDF, and MP4 up to 50 MB.",
  triggerLabel = "Select File",
  accept,
  multiple = false,
  maxSize,
  disabled = false,
  icon,
  trigger,
  files,
  onFilesChange,
  onFilesSelected,
  labels,
  onPreview,
  canRemove,
  beforeRemove,
  onRemove,
  onRetry,
  compact = false,
  width = 420,
  simulateUpload = true,
}: ProDropZoneProps) {
  const input = useRef<HTMLInputElement>(null);
  const [dragging, setDragging] = useState(false);
  const [inner, setInner] = useState<ProDropZoneFile[]>([]);
  const timers = useRef(new Map<string, ReturnType<typeof setInterval>>());
  const list = files ?? inner;
  /** 最新列表：上传进度定时器始终基于它，避免受控 / 非受控下读到旧值 */
  const listRef = useRef<ProDropZoneFile[]>(list);
  listRef.current = list;

  useEffect(() => {
    const map = timers.current;
    return () => map.forEach((timer) => clearInterval(timer));
  }, []);

  const commit = useCallback(
    (next: ProDropZoneFile[]) => {
      listRef.current = next;
      setInner(next);
      onFilesChange?.(next);
    },
    [onFilesChange],
  );

  const runUpload = useCallback(
    (id: string) => {
      if (!simulateUpload) return;
      const timer = setInterval(() => {
        const next = listRef.current.map((file) => {
          if (file.id !== id || file.status !== "uploading") return file;
          const progress = Math.min(100, file.progress + 12);
          return { ...file, progress, status: progress >= 100 ? ("complete" as const) : file.status };
        });
        commit(next);
        if (!next.some((file) => file.id === id && file.status === "uploading")) {
          clearInterval(timer);
          timers.current.delete(id);
        }
      }, 160);
      timers.current.set(id, timer);
    },
    [commit, simulateUpload],
  );

  const acceptFiles = (incoming: FileList | null) => {
    if (!incoming || disabled) return;
    const picked = Array.from(incoming).slice(0, multiple ? incoming.length : 1);
    const added: ProDropZoneFile[] = picked.map((file, index) => {
      const tooBig = maxSize !== undefined && file.size > maxSize;
      return {
        id: `${file.name}-${file.size}-${Date.now()}-${index}`,
        name: file.name,
        size: file.size,
        progress: 0,
        status: tooBig ? "failed" : "uploading",
        error: tooBig ? `Exceeds ${formatBytes(maxSize)}` : undefined,
      };
    });
    onFilesSelected?.(picked);
    const next = [...list, ...added];
    commit(next);
    added.forEach((file) => {
      if (file.status === "uploading") runUpload(file.id);
    });
  };

  const remove = (id: string) => {
    if (beforeRemove !== undefined && !beforeRemove(id)) return;
    const timer = timers.current.get(id);
    if (timer) clearInterval(timer);
    timers.current.delete(id);
    commit(list.filter((file) => file.id !== id));
    onRemove?.(id);
  };

  const retry = (id: string) => {
    const next = list.map((file) => (file.id === id ? { ...file, status: "uploading" as const, progress: 0, error: undefined } : file));
    commit(next);
    runUpload(id);
    onRetry?.(id);
  };

  const onDrop = (event: DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setDragging(false);
    acceptFiles(event.dataTransfer.files);
  };

  return (
    <div className="pro-drop-zone" style={{ width }}>
      <div
        className="pro-drop-zone__area"
        role="button"
        tabIndex={disabled ? -1 : 0}
        aria-label="放置区域"
        aria-disabled={disabled || undefined}
        data-dragging={dragging ? "true" : undefined}
        data-disabled={disabled ? "true" : undefined}
        onClick={() => {
          if (!disabled) input.current?.click();
        }}
        onKeyDown={(event) => {
          if (disabled) return;
          if (event.key === "Enter" || event.key === " ") {
            event.preventDefault();
            input.current?.click();
          }
        }}
        onDragOver={(event) => {
          event.preventDefault();
          if (!disabled) setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDrop={onDrop}
      >
        <span className="pro-drop-zone__icon">{icon ?? <UploadIcon />}</span>
        <span className="pro-drop-zone__label">{label}</span>
        <span className="pro-drop-zone__description">{description}</span>
        {trigger ?? (
          <button
            type="button"
            className="pro-drop-zone__trigger"
            tabIndex={-1}
            disabled={disabled}
            onClick={(event) => {
              event.stopPropagation();
              input.current?.click();
            }}
          >
            {triggerLabel}
          </button>
        )}
        <input
          ref={input}
          className="pro-drop-zone__input"
          type="file"
          accept={accept}
          multiple={multiple}
          disabled={disabled}
          tabIndex={-1}
          aria-hidden="true"
          onChange={(event) => {
            acceptFiles(event.currentTarget.files);
            event.currentTarget.value = "";
          }}
        />
      </div>
      {list.length > 0 ? (
        <div className="pro-drop-zone__file-list" data-compact={compact ? "true" : undefined}>
          {list.map((file) => (
            <FileRow
              key={file.id}
              file={file}
              compact={compact}
              labels={labels}
              canRemove={canRemove}
              onPreview={onPreview}
              onRemove={remove}
              onRetry={retry}
            />
          ))}
        </div>
      ) : null}
    </div>
  );
}

// ---------------------------------------------------------------- 示例
const SEEDED: ProDropZoneFile[] = [
  { id: "f1", name: "Annual report 2025.pdf", size: 2.2 * 1024 * 1024, progress: 100, status: "complete" },
  { id: "f2", name: "Hero banner.png", size: 480 * 1024, progress: 68, status: "uploading" },
  { id: "f3", name: "Onboarding flow.mp4", size: 8 * 1024 * 1024, progress: 0, status: "failed" },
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

function SeededDemo({ compact = false, files = SEEDED }: { compact?: boolean; files?: ProDropZoneFile[] }) {
  const [list, setList] = useState<ProDropZoneFile[]>(files);
  return (
    <ProDropZone
      label="Upload project assets"
      description="Documents, images, or videos up to 10 MB each."
      triggerLabel="Add Files"
      width={480}
      multiple
      compact={compact}
      files={list}
      onFilesChange={setList}
      onRetry={(id) => setList((prev) => prev.map((file) => (file.id === id ? { ...file, status: "uploading", progress: 0, error: undefined } : file)))}
    />
  );
}

/** /pro/drop-zone 页面。 */
export function ProDropZonePage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">表单</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Drop Zone</h1>
        <p>虚线拖放区：拖入或点击选文件，下方列出上传进度、状态与移除 / 重试操作。</p>
      </header>

      <Section title="默认" note="官方 Default · 420 宽">
        <ProDropZone />
      </Section>

      <Section title="带文件列表" note="官方 With File List · 完成 / 上传中 / 失败">
        <SeededDemo />
      </Section>

      <Section title="仅图片" note="官方 Image Only · accept=image/*">
        <ProDropZone label="Drop images here" description="PNG, JPG, or WebP up to 5 MB." triggerLabel="Browse images" accept="image/*" />
      </Section>

      <Section title="大小限制" note="官方 Max Size Limit · 超出 2 MB 记为失败">
        <ProDropZone label="Upload a document" description="PDF or DOCX up to 2 MB." triggerLabel="Choose document" accept=".pdf,.doc,.docx" maxSize={2 * 1024 * 1024} />
      </Section>

      <Section title="禁用" note="官方 Disabled">
        <ProDropZone disabled />
      </Section>

      <Section title="多文件" note="官方 Multiple Files · 一次选多个">
        <ProDropZone label="Drop files here" description="Select as many files as you need." triggerLabel="Add Files" multiple width={480} />
      </Section>

      <Section title="紧凑文件列表" note="官方 Compact File List">
        <SeededDemo compact />
      </Section>

      <Section title="自定义图标" note="官方 Custom Icon">
        <ProDropZone
          label="Upload a video"
          description="MP4 or MOV up to 200 MB."
          triggerLabel="Choose video"
          icon={
            <svg viewBox="0 0 16 16" width={32} height={32} fill="none" aria-hidden="true">
              <rect x="1.8" y="3.5" width="9" height="9" rx="1.6" stroke="currentColor" strokeWidth={1.2} />
              <path d="M10.8 6.6 14.2 4.8v6.4l-3.4-1.8" stroke="currentColor" strokeWidth={1.2} strokeLinecap="round" strokeLinejoin="round" />
            </svg>
          }
        />
      </Section>

      <Section title="自定义触发器" note="官方 Custom Triggers">
        <ProDropZone
          label="Import your data"
          description="CSV or JSON up to 20 MB."
          trigger={
            <Button variant="primary" size="md">
              Browse files
            </Button>
          }
        />
      </Section>
    </div>
  );
}
