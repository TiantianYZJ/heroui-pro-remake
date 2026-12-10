// HeroUI Pro 复刻 · Hover Card（2026-12-06）
// Storybook 实测：内容卡 radius 16 / padding 16 / overlay 底 + overlay 阴影 / max-width 384；
// 默认在触发器上方 8px；150ms 进入（opacity 0、scale .97、向触发器方向 4px），100ms 退出；
// 触发器悬停/聚焦打开，内容卡可继续悬停；可选箭头。
import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type ReactNode,
} from "react";
import { createPortal } from "react-dom";

type Placement = "top" | "bottom" | "left" | "right";

export function ProHoverCard({
  trigger,
  children,
  placement = "top",
  arrow = false,
  delay = 500,
  closeDelay = 100,
  label = "Hover card",
}: {
  trigger: ReactNode;
  children: ReactNode;
  placement?: Placement;
  arrow?: boolean;
  delay?: number;
  closeDelay?: number;
  label?: string;
}) {
  const triggerRef = useRef<HTMLSpanElement>(null);
  const contentRef = useRef<HTMLDivElement>(null);
  const openTimer = useRef<number | null>(null);
  const closeTimer = useRef<number | null>(null);
  const [open, setOpen] = useState(false);
  const [closing, setClosing] = useState(false);
  const [host, setHost] = useState<HTMLElement | null>(null);
  const [coords, setCoords] = useState({ top: 0, left: 0 });
  const [resolvedPlacement, setResolvedPlacement] = useState<Placement>(placement);

  function clearTimers() {
    if (openTimer.current !== null) window.clearTimeout(openTimer.current);
    if (closeTimer.current !== null) window.clearTimeout(closeTimer.current);
    openTimer.current = null;
    closeTimer.current = null;
  }

  function openNow() {
    clearTimers();
    setHost(triggerRef.current?.closest(".pro-lab") as HTMLElement | null ?? document.body);
    setClosing(false);
    setOpen(true);
  }

  function scheduleOpen() {
    clearTimers();
    openTimer.current = window.setTimeout(() => {
      openNow();
      openTimer.current = null;
    }, delay);
  }

  function scheduleClose() {
    clearTimers();
    if (!open) return;
    closeTimer.current = window.setTimeout(() => {
      setClosing(true);
      closeTimer.current = window.setTimeout(() => {
        setOpen(false);
        setClosing(false);
        closeTimer.current = null;
      }, 100);
    }, closeDelay);
  }

  useLayoutEffect(() => {
    if (!open) return;
    const triggerEl = triggerRef.current;
    const contentEl = contentRef.current;
    if (!triggerEl || !contentEl) return;
    const t = triggerEl.getBoundingClientRect();
    const width = contentEl.offsetWidth;
    const height = contentEl.offsetHeight;
    const gap = 8;
    const margin = 8;
    let next: Placement = placement;
    if (placement === "top" && t.top - height - gap < margin) next = "bottom";
    if (placement === "bottom" && t.bottom + height + gap > window.innerHeight - margin) next = "top";
    if (placement === "left" && t.left - width - gap < margin) next = "right";
    if (placement === "right" && t.right + width + gap > window.innerWidth - margin) next = "left";
    let top = 0;
    let left = 0;
    if (next === "top") {
      top = t.top - height - gap;
      left = t.left + t.width / 2 - width / 2;
    } else if (next === "bottom") {
      top = t.bottom + gap;
      left = t.left + t.width / 2 - width / 2;
    } else if (next === "left") {
      top = t.top + t.height / 2 - height / 2;
      left = t.left - width - gap;
    } else {
      top = t.top + t.height / 2 - height / 2;
      left = t.right + gap;
    }
    setResolvedPlacement(next);
    setCoords({
      top: Math.max(margin, Math.min(top, window.innerHeight - height - margin)),
      left: Math.max(margin, Math.min(left, window.innerWidth - width - margin)),
    });
  }, [open, placement]);

  useEffect(() => {
    if (!open) return;
    const update = () => {
      const triggerEl = triggerRef.current;
      const contentEl = contentRef.current;
      if (!triggerEl || !contentEl) return;
      const t = triggerEl.getBoundingClientRect();
      const width = contentEl.offsetWidth;
      const height = contentEl.offsetHeight;
      let next = resolvedPlacement;
      if (next === "top" && t.top - height - 8 < 8) next = "bottom";
      if (next === "bottom" && t.bottom + height + 8 > window.innerHeight - 8) next = "top";
      setResolvedPlacement(next);
      if (next === "top" || next === "bottom") {
        setCoords({
          top: next === "top" ? t.top - height - 8 : t.bottom + 8,
          left: Math.max(8, Math.min(t.left + t.width / 2 - width / 2, window.innerWidth - width - 8)),
        });
      }
    };
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") scheduleClose();
    };
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);
    document.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
      document.removeEventListener("keydown", onKey);
    };
  }, [open, resolvedPlacement]);

  useEffect(() => clearTimers, []);

  return (
    <>
      <span
        ref={triggerRef}
        className="pro-hover-card__trigger"
        onPointerEnter={scheduleOpen}
        onPointerLeave={scheduleClose}
        onFocus={openNow}
        onBlur={scheduleClose}
      >
        {trigger}
      </span>
      {open && host !== null && createPortal(
        <div
          ref={contentRef}
          className="pro-hover-card"
          role="dialog"
          aria-label={label}
          data-placement={resolvedPlacement}
          data-exiting={closing || undefined}
          style={{ top: coords.top, left: coords.left }}
          onPointerEnter={clearTimers}
          onPointerLeave={scheduleClose}
        >
          {children}
          {arrow && <span className="pro-hover-card__arrow" aria-hidden="true" />}
        </div>,
        host,
      )}
    </>
  );
}

/** 官方默认卡里的资料布局：32 头像 + 名称/用户名 + 简介 + 关注数据。 */
export function ProHoverProfile({
  name,
  handle,
  bio,
  stats,
  avatar = "H",
}: {
  name: string;
  handle: string;
  bio: ReactNode;
  stats: Array<{ label: string; value: string }>;
  avatar?: string;
}) {
  return (
    <div className="pro-hover-profile">
      <div className="pro-hover-profile__head">
        <span className="pro-hover-profile__avatar">{avatar}</span>
        <span className="pro-hover-profile__identity">
          <span className="pro-hover-profile__name">{name}</span>
          <span className="pro-hover-profile__handle">{handle}</span>
        </span>
      </div>
      <p className="pro-hover-profile__bio">{bio}</p>
      <div className="pro-hover-profile__stats">
        {stats.map((stat) => (
          <span key={stat.label} className="pro-hover-profile__stat">
            <strong>{stat.value}</strong>
            <span>{stat.label}</span>
          </span>
        ))}
      </div>
    </div>
  );
}