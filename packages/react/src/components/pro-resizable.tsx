// HeroUI Pro 复刻 · Resizable（2026-12-05）
// 依据公开 Storybook 的 DOM 与计算样式独立重写：
// - 分组 1px 分隔手柄（aria-label "Resize handle"，role=separator），面板按百分比 flex 分配
// - 手柄 hover 转 separator-secondary、按下转 accent 15%，过渡 background-color .12s ease
// - 四种手柄形态 line / drag（13×20 拖拽块）/ pill（6×32 胶囊）/ handle（透明手柄 + 胶囊）
// - 三级分隔线色 primary / secondary / tertiary；可嵌套；方向键步进 5%
import {
  Fragment,
  useId,
  useRef,
  useState,
  type CSSProperties,
  type KeyboardEvent,
  type PointerEvent as ReactPointerEvent,
  type ReactNode,
} from "react";
import { Button } from "@heroui/react";
import "../styles/pro.css";
import "./pro-resizable.css";

export type ProResizableOrientation = "horizontal" | "vertical";
export type ProResizableHandleType = "line" | "drag" | "pill" | "handle";
export type ProResizableHandleVariant = "primary" | "secondary" | "tertiary";

export interface ProResizablePanelSpec {
  /** 面板 id（aria-controls / data-testid 使用）。 */
  id?: string;
  /** flex-grow 百分比，同一组内合计 100。 */
  size: number;
  /** 拖拽/键盘可调整的最小、最大百分比。 */
  min?: number;
  max?: number;
  content: ReactNode;
}

/** 面板内容：官方 story 的居中标签块（p-4 = sm / p-6 = md）。 */
export function ProResizablePane({
  children,
  tone,
  pad = "md",
}: {
  children: ReactNode;
  tone?: "surface" | "surface-secondary";
  pad?: "sm" | "md";
}) {
  const toneClass = tone === undefined ? "" : ` pro-resizable-pane--${tone}`;
  return (
    <div className={`pro-resizable-pane pro-resizable-pane--pad-${pad}${toneClass}`}>
      <span className="pro-resizable-pane-label">{children}</span>
    </div>
  );
}

const roundPercent = (value: number): number => Math.round(value * 1000) / 1000;
const trimPercent = (value: number): string => String(roundPercent(value));

export function ProResizable({
  orientation = "horizontal",
  panels,
  handleType = "line",
  handleVariant = "primary",
  indicator = false,
  sizes: controlledSizes,
  onSizesChange,
  className,
}: {
  orientation?: ProResizableOrientation;
  panels: ProResizablePanelSpec[];
  handleType?: ProResizableHandleType;
  handleVariant?: ProResizableHandleVariant;
  /** line 形态额外显示胶囊指示器（With Indicator）。 */
  indicator?: boolean;
  sizes?: number[];
  onSizesChange?: (sizes: number[]) => void;
  className?: string;
}) {
  const isHorizontal = orientation === "horizontal";
  const reactId = useId();
  const groupRef = useRef<HTMLDivElement>(null);
  const dragRef = useRef<{
    index: number;
    start: number;
    base: number[];
    total: number;
    pointerId: number;
  } | null>(null);
  const [internalSizes, setInternalSizes] = useState<number[]>(() => panels.map((panel) => panel.size));
  const [activeHandle, setActiveHandle] = useState<number | null>(null);
  const [hoverHandle, setHoverHandle] = useState<number | null>(null);
  const sizes = controlledSizes ?? internalSizes;

  const commitSizes = (next: number[]) => {
    if (controlledSizes === undefined) setInternalSizes(next);
    onSizesChange?.(next);
  };

  /** 手柄只改相邻两块：保持两者合计不变，并按各自 min/max 夹取。 */
  const clampPair = (index: number, base: number[], requested: number): number[] => {
    const current = panels[index];
    const neighbor = panels[index + 1];
    if (neighbor === undefined) return base;
    const sum = base[index] + base[index + 1];
    const lower = Math.max(current.min ?? 0, sum - (neighbor.max ?? 100));
    const upper = Math.min(current.max ?? 100, sum - (neighbor.min ?? 0));
    const value = Math.min(upper, Math.max(lower, requested));
    const next = [...base];
    next[index] = value;
    next[index + 1] = sum - value;
    return next;
  };

  const startDrag = (index: number, event: ReactPointerEvent<HTMLDivElement>) => {
    const group = groupRef.current;
    if (group === null) return;
    event.preventDefault();
    const rect = group.getBoundingClientRect();
    const total = isHorizontal ? rect.width : rect.height;
    if (total <= 0) return;
    dragRef.current = {
      index,
      start: isHorizontal ? event.clientX : event.clientY,
      base: [...sizes],
      total,
      pointerId: event.pointerId,
    };
    setActiveHandle(index);
    event.currentTarget.setPointerCapture(event.pointerId);
  };

  const moveDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag === null || drag.pointerId !== event.pointerId) return;
    const position = isHorizontal ? event.clientX : event.clientY;
    const delta = ((position - drag.start) / drag.total) * 100;
    commitSizes(clampPair(drag.index, drag.base, drag.base[drag.index] + delta));
  };

  const stopDrag = (event: ReactPointerEvent<HTMLDivElement>) => {
    const drag = dragRef.current;
    if (drag === null) return;
    dragRef.current = null;
    setActiveHandle(null);
    if (event.currentTarget.hasPointerCapture(drag.pointerId)) {
      event.currentTarget.releasePointerCapture(drag.pointerId);
    }
  };

  const resizeByKeyboard = (index: number, event: KeyboardEvent<HTMLDivElement>) => {
    const step = isHorizontal
      ? event.key === "ArrowRight"
        ? 5
        : event.key === "ArrowLeft"
          ? -5
          : 0
      : event.key === "ArrowDown"
        ? 5
        : event.key === "ArrowUp"
          ? -5
          : 0;
    if (step === 0) return;
    event.preventDefault();
    commitSizes(clampPair(index, sizes, sizes[index] + step));
  };

  const showPill =
    handleType === "pill" || handleType === "handle" || (handleType === "line" && indicator);

  return (
    <div
      ref={groupRef}
      className={`pro-resizable pro-resizable--${orientation}${className === undefined ? "" : ` ${className}`}`}
      data-slot="resizable"
    >
      {panels.map((panel, index) => {
        const panelId = panel.id ?? `${reactId}-panel-${index}`;
        const handleClass = `pro-resizable-handle pro-resizable-handle--${isHorizontal ? "horizontal" : "vertical"} pro-resizable-handle--${handleType} pro-resizable-handle--${handleVariant}`;
        const separatorState =
          activeHandle === index ? "active" : hoverHandle === index ? "hover" : "inactive";
        return (
          <Fragment key={panelId}>
            <div
              className="pro-resizable-panel-slot"
              style={{ flex: `${trimPercent(sizes[index])} 1 0px` }}
              data-panel="true"
              data-testid={panel.id}
            >
              <div className="pro-resizable-panel" id={panelId}>
                {panel.content}
              </div>
            </div>
            {index < panels.length - 1 && (
              <div
                role="separator"
                tabIndex={0}
                aria-label="Resize handle"
                aria-orientation={isHorizontal ? "vertical" : "horizontal"}
                aria-controls={panelId}
                aria-valuemin={roundPercent(panel.min ?? 0)}
                aria-valuemax={roundPercent(panel.max ?? 100)}
                aria-valuenow={roundPercent(sizes[index])}
                className={handleClass}
                data-slot="resizable-handle"
                data-type={handleType}
                data-variant={handleVariant}
                data-separator={separatorState}
                onPointerDown={(event) => startDrag(index, event)}
                onPointerMove={moveDrag}
                onPointerUp={stopDrag}
                onPointerCancel={stopDrag}
                onPointerEnter={() => setHoverHandle(index)}
                onPointerLeave={() => setHoverHandle(null)}
                onKeyDown={(event) => resizeByKeyboard(index, event)}
              >
                {handleType === "drag" && (
                  <span
                    className="pro-resizable-handle-indicator pro-resizable-handle-indicator--drag"
                    aria-hidden="true"
                  >
                    <svg
                      className="pro-resizable-handle-indicator-icon"
                      viewBox="0 0 16 16"
                      fill="currentColor"
                      aria-hidden="true"
                    >
                      <circle cx="5.5" cy="4" r="1.5" />
                      <circle cx="10.5" cy="4" r="1.5" />
                      <circle cx="5.5" cy="8" r="1.5" />
                      <circle cx="10.5" cy="8" r="1.5" />
                      <circle cx="5.5" cy="12" r="1.5" />
                      <circle cx="10.5" cy="12" r="1.5" />
                    </svg>
                  </span>
                )}
                {showPill && (
                  <span
                    className="pro-resizable-handle-indicator pro-resizable-handle-indicator--pill"
                    aria-hidden="true"
                  />
                )}
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}

/** 官方 story 的外框：1px 描边、12px 圆角、背景色底、固定高度。 */
function Stage({
  height,
  tone,
  children,
}: {
  height: number;
  tone?: "surface" | "surface-secondary";
  children: ReactNode;
}) {
  const toneClass = tone === undefined ? "" : ` pro-resizable-stage--${tone}`;
  return (
    <div className={`pro-resizable-stage${toneClass}`} style={{ height } as CSSProperties}>
      {children}
    </div>
  );
}

function StageLabel({ children }: { children: ReactNode }) {
  return <span className="pro-resizable-stack-label">{children}</span>;
}

const leftLabel = (
  <ProResizablePane tone="surface" pad="sm">
    Left
  </ProResizablePane>
);
const rightLabel = (
  <ProResizablePane pad="sm">
    Right
  </ProResizablePane>
);

function TypesShowcase() {
  const types: { key: ProResizableHandleType; label: string }[] = [
    { key: "line", label: "line" },
    { key: "drag", label: "drag" },
    { key: "pill", label: "pill" },
    { key: "handle", label: "handle" },
  ];
  return (
    <div className="pro-resizable-stack">
      {types.map((type) => (
        <div className="pro-resizable-stack-item" key={type.key}>
          <StageLabel>{type.label}</StageLabel>
          <Stage height={200}>
            <ProResizable
              handleType={type.key}
              panels={[
                { size: 50, min: 20, max: 80, content: leftLabel },
                { size: 50, min: 20, max: 80, content: rightLabel },
              ]}
            />
          </Stage>
        </div>
      ))}
    </div>
  );
}

function VariantsShowcase() {
  const variants: {
    label: string;
    variant: ProResizableHandleVariant;
    stage?: "surface" | "surface-secondary";
  }[] = [
    { label: "primary — background", variant: "primary" },
    { label: "secondary — surface", variant: "secondary", stage: "surface" },
    { label: "tertiary — surface secondary", variant: "tertiary", stage: "surface-secondary" },
  ];
  return (
    <div className="pro-resizable-stack">
      {variants.map((item) => (
        <div className="pro-resizable-stack-item" key={item.variant}>
          <StageLabel>{item.label}</StageLabel>
          <Stage height={180} tone={item.stage}>
            <ProResizable
              handleVariant={item.variant}
              panels={[
                {
                  size: 50,
                  content: (
                    <ProResizablePane pad="sm">
                      Left
                    </ProResizablePane>
                  ),
                },
                {
                  size: 50,
                  content: (
                    <ProResizablePane pad="sm">
                      Right
                    </ProResizablePane>
                  ),
                },
              ]}
            />
          </Stage>
        </div>
      ))}
    </div>
  );
}

function NestedShowcase() {
  return (
    <Stage height={500}>
      <ProResizable
        panels={[
          {
            size: 25,
            min: 15,
            content: (
              <ProResizablePane tone="surface" pad="md">
                Sidebar
              </ProResizablePane>
            ),
          },
          {
            size: 75,
            content: (
              <ProResizable
                orientation="vertical"
                panels={[
                  {
                    size: 65,
                    min: 20,
                    max: 85,
                    content: (
                      <ProResizablePane pad="md">
                        Editor
                      </ProResizablePane>
                    ),
                  },
                  {
                    size: 35,
                    min: 20,
                    max: 85,
                    content: (
                      <ProResizablePane tone="surface-secondary" pad="md">
                        Terminal
                      </ProResizablePane>
                    ),
                  },
                ]}
              />
            ),
          },
        ]}
      />
    </Stage>
  );
}

function CollapseShowcase() {
  const [collapsed, setCollapsed] = useState(false);
  const sizes = collapsed ? [0, 100] : [25, 75];
  return (
    <div className="pro-resizable-chrome">
      <div className="pro-resizable-chrome-row">
        <Button size="sm" variant="secondary" onPress={() => setCollapsed((value) => !value)}>
          {collapsed ? "Expand sidebar" : "Collapse sidebar"}
        </Button>
      </div>
      <Stage height={400}>
        <ProResizable
          sizes={sizes}
          onSizesChange={(next) => {
            if (next[0] === 0) setCollapsed(true);
          }}
          panels={[
            {
              id: "sidebar",
              size: 25,
              min: 0,
              content: (
                <ProResizablePane tone="surface" pad="sm">
                  Sidebar
                </ProResizablePane>
              ),
            },
            {
              id: "main",
              size: 75,
              min: 0,
              content: (
                <ProResizablePane pad="sm">
                  Main content
                </ProResizablePane>
              ),
            },
          ]}
        />
      </Stage>
    </div>
  );
}

/** /pro/resizable 页面。 */
export function ProResizablePage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">表单</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>Resizable</h1>
        <p>
          可调整面板：1px 分隔手柄把容器切成两块，拖动或方向键（每次 5%）调整占比；支持横向/纵向、
          line / drag / pill / handle 四种手柄、三级分隔线色、嵌套与折叠。
        </p>
      </header>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>默认</h2>
          <span>Default</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <Stage height={400}>
            <ProResizable
              panels={[
                {
                  size: 27.907,
                  min: 21.705,
                  max: 40.31,
                  content: (
                    <ProResizablePane pad="md">
                      Sidebar
                    </ProResizablePane>
                  ),
                },
                {
                  size: 72.093,
                  content: (
                    <ProResizablePane pad="md">
                      Main content
                    </ProResizablePane>
                  ),
                },
              ]}
            />
          </Stage>
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>纵向</h2>
          <span>Vertical</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <Stage height={400}>
            <ProResizable
              orientation="vertical"
              panels={[
                {
                  size: 60,
                  min: 20,
                  max: 80,
                  content: (
                    <ProResizablePane pad="md">
                      Top
                    </ProResizablePane>
                  ),
                },
                {
                  size: 40,
                  content: (
                    <ProResizablePane pad="md">
                      Bottom
                    </ProResizablePane>
                  ),
                },
              ]}
            />
          </Stage>
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>手柄类型</h2>
          <span>Types</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <TypesShowcase />
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>分隔线色</h2>
          <span>Variants</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <VariantsShowcase />
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>嵌套</h2>
          <span>Nested</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <NestedShowcase />
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>可折叠</h2>
          <span>With Collapse</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <CollapseShowcase />
        </div>
      </section>

      <section className="pro-section">
        <div className="pro-section__head">
          <h2>拖拽指示器</h2>
          <span>With Indicator</span>
        </div>
        <div className="pro-demo pro-demo--plain">
          <Stage height={400}>
            <ProResizable
              indicator
              panels={[
                {
                  size: 40,
                  min: 15,
                  content: (
                    <ProResizablePane tone="surface" pad="sm">
                      Left
                    </ProResizablePane>
                  ),
                },
                {
                  size: 60,
                  content: (
                    <ProResizablePane pad="sm">
                      Right
                    </ProResizablePane>
                  ),
                },
              ]}
            />
          </Stage>
        </div>
      </section>
    </div>
  );
}
