// HeroUI Pro 复刻 · List View（2026-12-05）
// Storybook：根 448 宽 / padding 4 / radius 20 / surface-secondary；
// 行 62.67 高 / padding 12·16 / gap 12 / 白底；首尾行 16 圆角；选择方块 16。
import type { ReactNode } from "react";
import { File } from "@gravity-ui/icons";

export interface ProListItem {
  id: string;
  title: string;
  description?: string;
  icon?: ReactNode;
}

export function ProListView({
  items,
  label = "文件列表",
  selectable = false,
  selected = [],
  onSelectionChange,
}: {
  items: ProListItem[];
  label?: string;
  selectable?: boolean;
  selected?: string[];
  onSelectionChange?: (selected: string[]) => void;
}) {
  function toggle(id: string) {
    if (!selectable) return;
    const set = new Set(selected);
    if (set.has(id)) set.delete(id);
    else set.add(id);
    onSelectionChange?.([...set]);
  }

  return (
    <div className="pro-list-view" role="grid" aria-label={label} aria-multiselectable={selectable || undefined}>
      {items.map((item) => {
        const isSelected = selected.includes(item.id);
        return (
          <div
            key={item.id}
            role="row"
            aria-selected={selectable ? isSelected : undefined}
            tabIndex={selectable ? 0 : undefined}
            className="pro-list-view__item"
            data-selected={isSelected || undefined}
            data-selectable={selectable || undefined}
            onClick={() => toggle(item.id)}
            onKeyDown={(event) => {
              if (!selectable) return;
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                toggle(item.id);
              }
            }}
          >
            {selectable && (
              <span className="pro-list-view__checkbox" aria-hidden="true">
                <svg className="pro-list-view__check" viewBox="0 0 17 18" fill="none">
                  <polyline
                    points="1 9 7 14 15 4"
                    stroke="currentColor"
                    strokeWidth={2}
                    strokeLinecap="round"
                    strokeLinejoin="round"
                  />
                </svg>
              </span>
            )}
            <span className="pro-list-view__icon" aria-hidden="true">{item.icon ?? <File width={16} height={16} />}</span>
            <span className="pro-list-view__text">
              <span className="pro-list-view__title">{item.title}</span>
              {item.description !== undefined && <span className="pro-list-view__desc">{item.description}</span>}
            </span>
          </div>
        );
      })}
    </div>
  );
}
