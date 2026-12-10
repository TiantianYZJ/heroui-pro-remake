// HeroUI Pro 复刻 · Command（2026-12-04）
// Storybook 计算样式：dialog 512 宽 / 16 圆角 / 白底 / 软阴影；输入区 44 高；
// 列表 padding 6，组标题 12·500 muted，条目 36 高 / 8·12 / 14px；footer 12px。
// 独立重写：搜索过滤、↑↓/Enter/Esc、开合 150ms 微动效、组标题与图标。
import { useEffect, useMemo, useRef, useState, type KeyboardEvent as ReactKeyboardEvent, type ReactNode } from "react";

export interface ProCommandItem {
  id: string;
  label: string;
  group: string;
  icon?: ReactNode;
  shortcut?: string;
  onSelect?: () => void;
}

export function ProCommand({
  open,
  onOpenChange,
  items,
  headerLabel = "首页",
  placeholder = "输入命令或搜索…",
}: {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  items: ProCommandItem[];
  headerLabel?: string;
  placeholder?: string;
}) {
  const [query, setQuery] = useState("");
  const [active, setActive] = useState(0);
  const [closing, setClosing] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const filtered = useMemo(() => {
    const needle = query.trim().toLowerCase();
    if (needle === "") return items;
    return items.filter(
      (i) => i.label.toLowerCase().includes(needle) || i.group.toLowerCase().includes(needle),
    );
  }, [items, query]);

  const groups = useMemo(() => {
    const map = new Map<string, ProCommandItem[]>();
    for (const item of filtered) {
      const list = map.get(item.group) ?? [];
      list.push(item);
      map.set(item.group, list);
    }
    return [...map.entries()];
  }, [filtered]);

  useEffect(() => {
    if (!open) return;
    setQuery("");
    setActive(0);
    setClosing(false);
    const timer = window.setTimeout(() => inputRef.current?.focus(), 30);
    return () => window.clearTimeout(timer);
  }, [open]);

  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        e.preventDefault();
        close();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  });

  function close() {
    if (closing) return;
    setClosing(true);
    window.setTimeout(() => {
      onOpenChange(false);
      setClosing(false);
    }, 150);
  }

  function select(item: ProCommandItem) {
    item.onSelect?.();
    close();
  }

  function onInputKeyDown(e: ReactKeyboardEvent<HTMLInputElement>) {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setActive((i) => (filtered.length === 0 ? 0 : (i + 1) % filtered.length));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActive((i) => (filtered.length === 0 ? 0 : (i - 1 + filtered.length) % filtered.length));
    } else if (e.key === "Enter") {
      e.preventDefault();
      const item = filtered[active];
      if (item !== undefined) select(item);
    }
  }

  if (!open && !closing) return null;

  let index = -1;
  return (
    <div className={`pro-command${closing ? " pro-command--closing" : ""}`}>
      <div className="pro-command__backdrop" onClick={close} aria-hidden="true" />
      <section className="pro-command__dialog" role="dialog" aria-modal="true" aria-label="命令面板">
        <div className="pro-command__header">
          <span className="pro-command__chip">{headerLabel}</span>
        </div>
        <div className="pro-command__input-group">
          <svg viewBox="0 0 16 16" width="16" height="16" fill="none" aria-hidden="true">
            <path fill="currentColor" fillRule="evenodd" d="M11.5 7a4.5 4.5 0 1 1-9 0 4.5 4.5 0 0 1 9 0m-.82 4.74a6 6 0 1 1 1.06-1.06l2.79 2.79a.75.75 0 1 1-1.06 1.06z" clipRule="evenodd" />
          </svg>
          <input
            ref={inputRef}
            className="pro-command__input"
            value={query}
            onChange={(e) => {
              setQuery(e.target.value);
              setActive(0);
            }}
            onKeyDown={onInputKeyDown}
            placeholder={placeholder}
            aria-label="搜索命令"
            autoComplete="off"
            spellCheck={false}
            type="search"
          />
          <kbd className="pro-command__kbd">Esc</kbd>
        </div>
        <div className="pro-command__list" role="menu" aria-label="建议">
          {groups.length === 0 ? (
            <div className="pro-command__empty">没有找到命令。</div>
          ) : (
            groups.map(([group, groupItems]) => (
              <div key={group} className="pro-command__group" role="group" aria-label={group}>
                <div className="pro-command__group-heading">{group}</div>
                {groupItems.map((item) => {
                  index += 1;
                  const isActive = index === active;
                  return (
                    <button
                      key={item.id}
                      type="button"
                      role="menuitem"
                      className="pro-command__item"
                      data-active={isActive || undefined}
                      onMouseEnter={() => setActive(index)}
                      onClick={() => select(item)}
                    >
                      {item.icon}
                      <span className="pro-command__item-label">{item.label}</span>
                      {item.shortcut !== undefined && <span className="pro-command__shortcut">{item.shortcut}</span>}
                    </button>
                  );
                })}
              </div>
            ))
          )}
        </div>
        <div className="pro-command__footer">
          <span><kbd className="pro-command__kbd">↑</kbd><kbd className="pro-command__kbd">↓</kbd> 导航</span>
          <span><kbd className="pro-command__kbd">↵</kbd> 选择</span>
          <span><kbd className="pro-command__kbd">Esc</kbd> 关闭</span>
        </div>
      </section>
    </div>
  );
}