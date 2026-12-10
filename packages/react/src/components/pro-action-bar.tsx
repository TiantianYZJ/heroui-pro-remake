// HeroUI Pro 复刻 · Action Bar（2026-12-06）
// Storybook：底中固定浮条 44 高 / padding 6·12 / 24 圆角 / 白色 + 三层阴影；
// 计数 chip 20 高，按钮 32 高 / 14·500 / 16 图标；Delete 危险软底。
// 2026-12-06 按用户要求补完整可见动画：整条 300ms 进出场 + 每个图标专属 hover/按下动效。
import { useEffect, useState } from "react";
import { Archive, ArrowDownToLine, Pencil, TrashBin, Xmark } from "@gravity-ui/icons";

export function ProActionBar({
  count,
  onClose,
  onEdit,
  onExport,
  onArchive,
  onDelete,
}: {
  count: number;
  onClose?: () => void;
  onEdit?: () => void;
  onExport?: () => void;
  onArchive?: () => void;
  onDelete?: () => void;
}) {
  const [mounted, setMounted] = useState(count > 0);
  const [closing, setClosing] = useState(false);

  useEffect(() => {
    if (count > 0) {
      setMounted(true);
      setClosing(false);
      return;
    }
    if (!mounted) return;
    setClosing(true);
    const timer = window.setTimeout(() => {
      setMounted(false);
      setClosing(false);
    }, 180);
    return () => window.clearTimeout(timer);
  }, [count, mounted]);

  if (!mounted) return null;

  return (
    <div className={`pro-action-bar${closing ? " pro-action-bar--closing" : ""}`} role="region" aria-label="批量操作">
      <div className="pro-action-bar__inner" role="toolbar" aria-label="操作">
        <span className="pro-action-bar__prefix">
          <span className="pro-action-bar__count">{count}</span>
        </span>
        <span className="pro-action-bar__separator" aria-hidden="true" />
        <div className="pro-action-bar__content">
          <button type="button" className="pro-action-bar__button" onClick={onEdit}>
            <span className="pro-action-bar__icon" data-icon="edit" aria-hidden="true"><Pencil width={16} height={16} /></span>
            <span className="pro-action-bar__label">编辑</span>
          </button>
          <button type="button" className="pro-action-bar__button" onClick={onExport}>
            <span className="pro-action-bar__icon" data-icon="export" aria-hidden="true"><ArrowDownToLine width={16} height={16} /></span>
            <span className="pro-action-bar__label">导出</span>
          </button>
          <button type="button" className="pro-action-bar__button" onClick={onArchive}>
            <span className="pro-action-bar__icon" data-icon="archive" aria-hidden="true"><Archive width={16} height={16} /></span>
            <span className="pro-action-bar__label">归档</span>
          </button>
          <span className="pro-action-bar__separator pro-action-bar__separator--short" aria-hidden="true" />
          <button type="button" className="pro-action-bar__button" data-tone="danger" onClick={onDelete}>
            <span className="pro-action-bar__icon" data-icon="delete" aria-hidden="true"><TrashBin width={16} height={16} /></span>
            <span className="pro-action-bar__label">删除</span>
          </button>
        </div>
        <span className="pro-action-bar__separator" aria-hidden="true" />
        <button type="button" className="pro-action-bar__close" aria-label="关闭操作条" onClick={onClose}>
          <Xmark width={16} height={16} />
        </button>
      </div>
    </div>
  );
}
