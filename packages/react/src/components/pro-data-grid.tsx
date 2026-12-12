// HeroUI Pro 复刻 · DataGrid（2026-12-05）
// 依据公开 Storybook 的 DOM / 计算样式独立重写，不复制 Pro 源码与样式表：
// - 表格骨架用基础版 HeroUI Table（.table-root / .table__scroll-container / .table__resizable-container）
// - primary 变体：灰底表座 radius 20（min(32px, --radius*2.5)）+ 白色行卡；表头 36 高、12·500 muted
// - 行内动作：tertiary / ghost 图标按钮 32×32、radius 24；按压 scale(0.98)，transform 0.25s
// - 官方 14 个 story 各占一个示例区；官方这些 story 里没有 tooltip，图标按钮统一给 aria-label
import "../styles/pro.css";
import "./pro-data-grid.css";

import {
  Button,
  Checkbox,
  Chip,
  Dropdown,
  Link,
  Pagination,
  ProgressCircle,
  SearchField,
  Separator,
  Spinner,
  Switch,
  Table,
  buttonVariants,
} from "@heroui/react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import type { ReactNode } from "react";
import {
  ArrowUpDown,
  Calendar,
  ChevronDown,
  ChevronRight,
  Columns3,
  FileText,
  Folder,
  Funnel,
  GripVertical,
  Link2,
  Minus,
  Pencil,
  Plus,
  SlidersHorizontal,
  X,
} from "lucide-react";

import {
  BULK_ICONS,
  COMPANIES,
  EMPLOYEES,
  FEATURES,
  FILES,
  INVOICES,
  MEMBERS,
  PAYMENTS,
  PAYMENT_TONE,
  PRIORITY_TONE,
  PRODUCTS,
  SERVERS,
  SMALL_INVOICES,
  TASKS,
  TASK_STATUS_TONE,
  USERS,
  GridAvatar,
  GridChip,
  GridCopyButton,
  GridFlag,
  GridRating,
  GridRowMenu,
  GridSparkline,
  GridStatusIcon,
  GridThumb,
  ROW_MENU_ITEMS,
  formatMoney,
  formatNumber,
} from "./pro-data-grid-parts";
import type { ChipTone, CompanyRow, FeatureRow, FileNode, MemberRow, Payment } from "./pro-data-grid-parts";

/* -------------------------------------------------------------------------------------------------
 * 页面骨架
 * -----------------------------------------------------------------------------------------------*/

function Section({
  title,
  note,
  children,
  plain = false,
}: {
  title: string;
  note?: string;
  children: ReactNode;
  plain?: boolean;
}) {
  return (
    <section className="pro-section">
      <div className="pro-section__head">
        <h2>{title}</h2>
        {note !== undefined && <span>{note}</span>}
      </div>
      <div className={plain ? "pro-demo pro-demo--plain" : "pro-demo"}>{children}</div>
    </section>
  );
}

/** 示例外壳：固定宽度上限 + 纵向间距，宽高都限制在示例框内。 */
function GridFrame({
  width,
  gap = 12,
  children,
  className,
}: {
  width?: number;
  gap?: number;
  children: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={className === undefined ? "pro-data-grid" : `pro-data-grid ${className}`}
      style={width === undefined ? { gap } : { gap, maxWidth: width }}
    >
      {children}
    </div>
  );
}

function GridTitle({ children, size = "lg" }: { children: ReactNode; size?: "lg" | "sm" }) {
  return (
    <h3 className={size === "lg" ? "pro-data-grid__title" : "pro-data-grid__title pro-data-grid__title--sm"}>{children}</h3>
  );
}

function GridNote({ children }: { children: ReactNode }) {
  return <p className="pro-data-grid__note">{children}</p>;
}

function GridSearch({
  value,
  onChange,
  width,
  placeholder = "Search...",
  label = "Search",
}: {
  value: string;
  onChange: (next: string) => void;
  width?: number;
  placeholder?: string;
  label?: string;
}) {
  return (
    <SearchField
      className="pro-data-grid__search"
      style={width === undefined ? undefined : { width }}
      value={value}
      onChange={onChange}
      aria-label={label}
    >
      <SearchField.Group>
        <SearchField.SearchIcon aria-hidden="true" />
        <SearchField.Input placeholder={placeholder} />
        <SearchField.ClearButton aria-label="Clear search" />
      </SearchField.Group>
    </SearchField>
  );
}

function GridToolbarButton({ icon, children }: { icon: ReactNode; children: ReactNode }) {
  return (
    <Button variant="secondary" size="sm" className="pro-data-grid__toolbar-btn">
      {icon}
      {children}
    </Button>
  );
}

/** 选择框：slot="selection" 由 RAC 注入选中态（官方 DOM 同款）。 */
function SelectionBox({ variant, label }: { variant: "primary" | "secondary"; label: string }) {
  return (
    <Checkbox slot="selection" variant={variant} aria-label={label}>
      <Checkbox.Content>
        <Checkbox.Control>
          <Checkbox.Indicator />
        </Checkbox.Control>
      </Checkbox.Content>
    </Checkbox>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 1 · Default（列宽可拖拽 + 固定末列 + 排序 + 行选择）
 * -----------------------------------------------------------------------------------------------*/

interface PaymentColumn {
  id: string;
  label: string;
  width: number;
  min: number;
  sortable: boolean;
  align?: "end";
}

const PAYMENT_COLUMNS: PaymentColumn[] = [
  { id: "customer", label: "Customer", width: 240, min: 160, sortable: true },
  { id: "id", label: "Transaction ID", width: 130, min: 110, sortable: false },
  { id: "status", label: "Status", width: 120, min: 100, sortable: true },
  { id: "amount", label: "Amount", width: 110, min: 90, sortable: true, align: "end" },
  { id: "fee", label: "Fee", width: 90, min: 80, sortable: true, align: "end" },
  { id: "net", label: "Net", width: 110, min: 90, sortable: true, align: "end" },
  { id: "method", label: "Payment Method", width: 170, min: 130, sortable: false },
  { id: "region", label: "Region", width: 130, min: 110, sortable: true },
  { id: "description", label: "Description", width: 240, min: 160, sortable: false },
  { id: "date", label: "Date", width: 120, min: 100, sortable: true },
];

function paymentValue(row: Payment, id: string): string | number {
  switch (id) {
    case "customer":
      return row.customer;
    case "id":
      return row.id;
    case "status":
      return row.status;
    case "amount":
      return row.amount;
    case "fee":
      return row.fee;
    case "net":
      return row.amount - row.fee;
    case "method":
      return row.method;
    case "region":
      return row.region;
    case "description":
      return row.description;
    default:
      return row.date;
  }
}

function PaymentsGrid({ sticky = false }: { sticky?: boolean }) {
  const [sort, setSort] = useState<{ column: string; direction: "ascending" | "descending" }>({
    column: "customer",
    direction: "ascending",
  });
  const rows = useMemo(() => {
    const copy = [...PAYMENTS];
    copy.sort((a, b) => {
      const av = paymentValue(a, sort.column);
      const bv = paymentValue(b, sort.column);
      const result = typeof av === "number" && typeof bv === "number" ? av - bv : String(av).localeCompare(String(bv));
      return sort.direction === "ascending" ? result : -result;
    });
    return copy;
  }, [sort]);

  return (
    <Table
      variant="primary"
      className="pro-data-grid__root"
      data-pinned-end-detached=""
      data-sticky-header={sticky ? "true" : undefined}
    >
      <Table.ScrollContainer>
        <Table.ResizableContainer
          className={sticky ? "pro-data-grid__resizable pro-data-grid__resizable--sticky" : "pro-data-grid__resizable"}
        >
          <Table.Content
            aria-label="Payments"
            selectionMode="multiple"
            sortDescriptor={sort}
            onSortChange={(descriptor) => {
              if (descriptor.column === undefined) return;
              setSort({
                column: String(descriptor.column),
                direction: descriptor.direction === "descending" ? "descending" : "ascending",
              });
            }}
          >
            <Table.Header>
              <Table.Column width={40} minWidth={40} maxWidth={40} className="pro-data-grid__col--selection">
                <SelectionBox variant="primary" label="Select all payments" />
                <Table.ColumnResizer />
              </Table.Column>
              {PAYMENT_COLUMNS.map((column) => (
                <Table.Column
                  key={column.id}
                  id={column.id}
                  isRowHeader={column.id === "customer"}
                  allowsSorting={column.sortable}
                  width={column.width}
                  minWidth={column.min}
                  className={column.align === "end" ? "pro-data-grid__col--end" : undefined}
                >
                  {({ sortDirection }) => (
                    <>
                      {column.sortable ? (
                        <Table.SortableColumnHeader sortDirection={sortDirection}>{column.label}</Table.SortableColumnHeader>
                      ) : (
                        column.label
                      )}
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
              ))}
              <Table.Column
                id="actions"
                width={75}
                minWidth={75}
                maxWidth={75}
                className="pro-data-grid__col--end pro-data-grid__pinned-end"
                data-pinned="end"
                data-pinned-edge="true"
              >
                <span className="pro-data-grid__sr-only">Actions</span>
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {rows.map((row) => (
                <Table.Row key={row.id} id={row.id} className="pro-data-grid__row">
                  <Table.Cell className="pro-data-grid__cell--selection">
                    <SelectionBox variant="secondary" label={`Select ${row.customer}`} />
                  </Table.Cell>
                  <Table.Cell>
                    <span className="pro-data-grid__stack">
                      <span className="pro-data-grid__primary">{row.customer}</span>
                      <span className="pro-data-grid__secondary">{row.email}</span>
                    </span>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__mono">{row.id}</Table.Cell>
                  <Table.Cell>
                    <GridChip tone={PAYMENT_TONE[row.status]}>{row.status}</GridChip>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__strong">{formatMoney(row.amount)}</Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__muted">{formatMoney(row.fee)}</Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__strong">{formatMoney(row.amount - row.fee)}</Table.Cell>
                  <Table.Cell>{row.method}</Table.Cell>
                  <Table.Cell>{row.region}</Table.Cell>
                  <Table.Cell className="pro-data-grid__muted">{row.description}</Table.Cell>
                  <Table.Cell>{row.date}</Table.Cell>
                  <Table.Cell
                    className="pro-data-grid__cell--end pro-data-grid__pinned-end"
                    data-pinned="end"
                    data-pinned-edge="true"
                  >
                    <GridRowMenu label="Row actions" items={ROW_MENU_ITEMS} />
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ResizableContainer>
      </Table.ScrollContainer>
    </Table>
  );
}

function DefaultStory() {
  return (
    <GridFrame width={1024}>
      <PaymentsGrid />
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 2 · Simple（secondary 变体：表头独立圆角卡）
 * -----------------------------------------------------------------------------------------------*/

function SimpleStory() {
  return (
    <GridFrame width={896} gap={16}>
      <div className="pro-data-grid__head">
        <div className="pro-data-grid__head-text">
          <GridTitle>Users</GridTitle>
          <GridNote>A list of all the users in your account including their name, title, email and role.</GridNote>
        </div>
        <Button variant="secondary" size="sm">
          Add user
        </Button>
      </div>
      <Table variant="secondary" className="pro-data-grid__root">
        <Table.ScrollContainer>
          <Table.Content aria-label="Users" className="pro-data-grid__content--fixed" style={{ minWidth: 896 }}>
            <Table.Header>
              <Table.Column id="name" isRowHeader style={{ width: 184 }}>
                Name
              </Table.Column>
              <Table.Column id="title" style={{ width: 218 }}>
                Title
              </Table.Column>
              <Table.Column id="email" style={{ width: 302 }}>
                Email
              </Table.Column>
              <Table.Column id="role" style={{ width: 115 }}>
                Role
              </Table.Column>
              <Table.Column id="actions" className="pro-data-grid__col--end" style={{ width: 77 }}>
                <span className="pro-data-grid__sr-only">Actions</span>
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {USERS.map((user) => (
                <Table.Row key={user.id} id={user.id} className="pro-data-grid__row">
                  <Table.Cell className="pro-data-grid__strong">{user.name}</Table.Cell>
                  <Table.Cell>{user.title}</Table.Cell>
                  <Table.Cell>{user.email}</Table.Cell>
                  <Table.Cell>{user.role}</Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end">
                    <Link
                      href="#edit"
                      className="pro-data-grid__link"
                      onClick={(event) => {
                        event.preventDefault();
                      }}
                    >
                      Edit
                    </Link>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 3 · Drag And Drop Reorder（手柄拖拽 + 键盘移动）
 * -----------------------------------------------------------------------------------------------*/

function DragStory() {
  const [rows, setRows] = useState(TASKS);
  const [dragIndex, setDragIndex] = useState<number | null>(null);
  const [overIndex, setOverIndex] = useState<number | null>(null);
  // 落点线：在目标行上半 → 插到它前面；下半 → 插到它后面（与官方「拖到两行之间」一致）
  const [dropPos, setDropPos] = useState<"before" | "after" | null>(null);
  const [settled, setSettled] = useState<number | null>(null);
  const [grabbed, setGrabbed] = useState<number | null>(null);
  const dragRef = useRef<number | null>(null);
  const overRef = useRef<number | null>(null);
  const dropPosRef = useRef<"before" | "after" | null>(null);

  const move = useCallback((from: number, to: number) => {
    setRows((current) => {
      if (to < 0 || to >= current.length || from === to) return current;
      const next = [...current];
      const [item] = next.splice(from, 1);
      next.splice(to, 0, item);
      return next;
    });
    // 落位后给被移动的行一个短暂的「落定」反馈（官方同样在 drop 后有一次轻微的位移/底色过渡）
    setSettled(to);
    window.setTimeout(() => setSettled((current) => (current === to ? null : current)), 340);
  }, []);

  // 指针拖拽：RAC 的 Row 不接受 draggable / onDrag*，所以用指针事件 + elementFromPoint 定位落点。
  // 监听在 pointerdown 里同步挂上（不等 effect），否则快速拖动会丢事件。
  const startDrag = useCallback(
    (index: number) => {
      dragRef.current = index;
      overRef.current = index;
      dropPosRef.current = "before";
      setDragIndex(index);
      setOverIndex(index);
      setDropPos("before");
      const onMove = (event: PointerEvent) => {
        const target = document.elementFromPoint(event.clientX, event.clientY);
        const row = target?.closest("tr");
        const handle = row?.querySelector<HTMLElement>("[data-drag-index]");
        const next = handle === null || handle === undefined ? null : Number(handle.dataset.dragIndex);
        const pos: "before" | "after" | null =
          next === null || row == null
            ? null
            : event.clientY < row.getBoundingClientRect().top + row.getBoundingClientRect().height / 2
              ? "before"
              : "after";
        overRef.current = next;
        dropPosRef.current = pos;
        setOverIndex(next);
        setDropPos(pos);
      };
      const onUp = () => {
        window.removeEventListener("pointermove", onMove);
        window.removeEventListener("pointerup", onUp);
        window.removeEventListener("pointercancel", onUp);
        const from = dragRef.current;
        const over = overRef.current;
        if (from !== null && over !== null && from !== over) {
          let to = over + (dropPosRef.current === "after" ? 1 : 0);
          if (from < to) to -= 1;
          move(from, to);
        }
        dragRef.current = null;
        overRef.current = null;
        dropPosRef.current = null;
        setDragIndex(null);
        setOverIndex(null);
        setDropPos(null);
      };
      window.addEventListener("pointermove", onMove);
      window.addEventListener("pointerup", onUp);
      window.addEventListener("pointercancel", onUp);
    },
    [move],
  );

  return (
    <GridFrame width={768}>
      <GridNote>Drag rows to reorder. Use keyboard (Enter to grab, arrows to move, Enter to drop).</GridNote>
      <Table variant="primary" className="pro-data-grid__root">
        <Table.ScrollContainer>
          <Table.Content aria-label="Tasks" className="pro-data-grid__content--fixed" style={{ minWidth: 760 }}>
            <Table.Header>
              <Table.Column id="handle" style={{ width: 32 }} className="pro-data-grid__col--handle">
                <span className="pro-data-grid__sr-only">Reorder</span>
              </Table.Column>
              <Table.Column id="title" isRowHeader>
                Task
              </Table.Column>
              <Table.Column id="priority" style={{ width: 139 }}>
                Priority
              </Table.Column>
              <Table.Column id="assignee" style={{ width: 125 }}>
                Assignee
              </Table.Column>
              <Table.Column id="status" style={{ width: 163 }}>
                Status
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {rows.map((task, index) => (
                <Table.Row
                  key={task.id}
                  id={task.id}
                  className={[
                    "pro-data-grid__row",
                    dragIndex === index ? "pro-data-grid__row--dragging" : "",
                    overIndex === index && dragIndex !== index
                      ? dropPos === "after"
                        ? "pro-data-grid__row--drop-after"
                        : "pro-data-grid__row--drop-before"
                      : "",
                    settled === index ? "pro-data-grid__row--settled" : "",
                    grabbed === index ? "pro-data-grid__row--grabbed" : "",
                  ]
                    .filter(Boolean)
                    .join(" ")}
                >
                  <Table.Cell className="pro-data-grid__cell--handle">
                    <button
                      type="button"
                      className="pro-data-grid__drag-handle"
                      data-drag-index={index}
                      aria-label={`Drag ${task.title}`}
                      onPointerDown={(event) => {
                        event.preventDefault();
                        startDrag(index);
                      }}
                      onKeyDown={(event) => {
                        if (event.key === "Enter" || event.key === " ") {
                          event.preventDefault();
                          setGrabbed((current) => (current === index ? null : index));
                        } else if (event.key === "ArrowUp" && grabbed !== null) {
                          event.preventDefault();
                          move(grabbed, grabbed - 1);
                          setGrabbed(grabbed - 1);
                        } else if (event.key === "ArrowDown" && grabbed !== null) {
                          event.preventDefault();
                          move(grabbed, grabbed + 1);
                          setGrabbed(grabbed + 1);
                        } else if (event.key === "Escape") {
                          setGrabbed(null);
                        }
                      }}
                    >
                      <GripVertical size={16} aria-hidden="true" />
                    </button>
                  </Table.Cell>
                  <Table.Cell>{task.title}</Table.Cell>
                  <Table.Cell>
                    <GridChip tone={PRIORITY_TONE[task.priority]}>{task.priority}</GridChip>
                  </Table.Cell>
                  <Table.Cell>{task.assignee}</Table.Cell>
                  <Table.Cell>
                    <GridChip tone={TASK_STATUS_TONE[task.status]}>{task.status}</GridChip>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 4 · With Charts（环形进度 + 迷你面积图 + 工具栏）
 * -----------------------------------------------------------------------------------------------*/

function ChartsStory() {
  const [query, setQuery] = useState("");
  const rows = SERVERS.filter((server) =>
    query.trim() === ""
      ? true
      : `${server.clusterId} ${server.region} ${server.status}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <GridFrame width={1024} gap={16}>
      <div className="pro-data-grid__toolbar">
        <div className="pro-data-grid__toolbar-title">
          <GridTitle>Servers</GridTitle>
          <Chip size="sm" variant="soft" className="pro-data-grid__count">
            <Chip.Label>{rows.length}</Chip.Label>
          </Chip>
        </div>
        <div className="pro-data-grid__toolbar-actions">
          <GridToolbarButton icon={<Funnel size={16} aria-hidden="true" />}>Filter</GridToolbarButton>
          <GridToolbarButton icon={<SlidersHorizontal size={16} aria-hidden="true" />}>Sort</GridToolbarButton>
          <GridToolbarButton icon={<Columns3 size={16} aria-hidden="true" />}>Columns</GridToolbarButton>
          <GridSearch value={query} onChange={setQuery} width={216} label="Search servers" />
        </div>
      </div>
      <Table variant="primary" className="pro-data-grid__root">
        <Table.ScrollContainer>
          <Table.Content
            aria-label="Servers"
            selectionMode="multiple"
            className="pro-data-grid__content--fixed"
            style={{ minWidth: 1016 }}
          >
            <Table.Header>
              <Table.Column id="selection" style={{ width: 40 }} className="pro-data-grid__col--selection">
                <SelectionBox variant="primary" label="Select all servers" />
              </Table.Column>
              <Table.Column id="clusterId" isRowHeader allowsSorting style={{ width: 174 }}>
                {({ sortDirection }) => (
                  <Table.SortableColumnHeader sortDirection={sortDirection}>Cluster ID</Table.SortableColumnHeader>
                )}
              </Table.Column>
              <Table.Column id="instances" style={{ width: 108 }} className="pro-data-grid__col--center">
                Instances
              </Table.Column>
              <Table.Column id="status" style={{ width: 123 }}>
                Status
              </Table.Column>
              <Table.Column id="region" style={{ width: 167 }}>
                Region
              </Table.Column>
              <Table.Column id="capacity" style={{ width: 137 }}>
                Capacity
              </Table.Column>
              <Table.Column id="cost" style={{ width: 107 }} className="pro-data-grid__col--end">
                Cost
              </Table.Column>
              <Table.Column id="requests" style={{ width: 160 }}>
                Requests
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {rows.map((server) => (
                <Table.Row key={server.id} id={server.id} className="pro-data-grid__row">
                  <Table.Cell className="pro-data-grid__cell--selection">
                    <SelectionBox variant="secondary" label={`Select ${server.clusterId}`} />
                  </Table.Cell>
                  <Table.Cell>
                    <span className="pro-data-grid__inline">
                      <span className="pro-data-grid__strong pro-data-grid__tabular">{server.clusterId}</span>
                      <GridCopyButton value={server.clusterId} label="Copy cluster ID" />
                    </span>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--center">{server.instances}</Table.Cell>
                  <Table.Cell>
                    <GridChip tone={server.status === "Active" ? "success" : "default"}>{server.status}</GridChip>
                  </Table.Cell>
                  <Table.Cell>{server.region}</Table.Cell>
                  <Table.Cell>
                    <span className="pro-data-grid__inline">
                      <ProgressCircle
                        size="sm"
                        color={server.capacity >= 70 ? "warning" : "accent"}
                        value={server.capacity}
                        aria-label={`${server.capacity}% capacity`}
                      >
                        <ProgressCircle.Track>
                          <ProgressCircle.TrackCircle />
                          <ProgressCircle.FillCircle />
                        </ProgressCircle.Track>
                      </ProgressCircle>
                      <span
                        className="pro-data-grid__tabular"
                        data-tone={server.capacity >= 70 ? "warning" : undefined}
                      >
                        {server.capacity.toFixed(2)}%
                      </span>
                    </span>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__strong pro-data-grid__tabular">
                    {formatMoney(server.cost)}
                  </Table.Cell>
                  <Table.Cell>
                    <GridSparkline data={server.requests} />
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 5 · Virtualized（1,000 行窗口化 + 分段筛选 + 汇总表尾）
 * -----------------------------------------------------------------------------------------------*/

const VIRTUAL_ROW_HEIGHT = 58;
const VIRTUAL_VIEWPORT = 600;
const VIRTUAL_OVERSCAN = 4;
const VIRTUAL_COLUMNS = 9;
const SEGMENTS = ["All", "In Stock", "Out of Stock", "Low Stock"] as const;

/** 虚拟滚动的占位行：单元格数必须与列数一致（RAC 集合校验）。 */
function SpacerRow({ id, height }: { id: string; height: number }) {
  return (
    <Table.Row id={id} className="pro-data-grid__spacer-row" style={{ height }}>
      {Array.from({ length: VIRTUAL_COLUMNS }, (_, index) => (
        <Table.Cell key={index} className="pro-data-grid__spacer-cell" />
      ))}
    </Table.Row>
  );
}

function VirtualizedStory() {
  const [segment, setSegment] = useState<(typeof SEGMENTS)[number]>("All");
  const [query, setQuery] = useState("");
  const [scrollTop, setScrollTop] = useState(0);

  const rows = useMemo(
    () =>
      PRODUCTS.filter((product) => {
        if (segment !== "All" && product.status !== segment) return false;
        if (query.trim() === "") return true;
        return `${product.name} ${product.sku}`.toLowerCase().includes(query.trim().toLowerCase());
      }),
    [segment, query],
  );

  const total = rows.length;
  const start = Math.max(0, Math.floor(scrollTop / VIRTUAL_ROW_HEIGHT) - VIRTUAL_OVERSCAN);
  const end = Math.min(total, Math.ceil((scrollTop + VIRTUAL_VIEWPORT) / VIRTUAL_ROW_HEIGHT) + VIRTUAL_OVERSCAN);
  const visible = rows.slice(start, end);
  const topPad = start * VIRTUAL_ROW_HEIGHT;
  const bottomPad = Math.max(0, (total - end) * VIRTUAL_ROW_HEIGHT);

  const profit = useMemo(() => rows.reduce((sum, row) => sum + (row.price - row.cost) * row.sales, 0), [rows]);
  const sales = useMemo(() => rows.reduce((sum, row) => sum + row.sales, 0), [rows]);

  return (
    <GridFrame width={1024} gap={16}>
      <div className="pro-data-grid__toolbar">
        <div className="pro-data-grid__segment" role="radiogroup" aria-label="Stock filter">
          {SEGMENTS.map((item) => (
            <button
              key={item}
              type="button"
              role="radio"
              aria-checked={segment === item}
              data-selected={segment === item ? "true" : undefined}
              className="pro-data-grid__segment-item"
              onClick={() => {
                setSegment(item);
                setScrollTop(0);
              }}
            >
              {item}
            </button>
          ))}
        </div>
        <GridSearch value={query} onChange={setQuery} width={236} label="Search products" />
      </div>
      <Table variant="primary" className="pro-data-grid__root">
        <Table.ScrollContainer
          className="pro-data-grid__scroll pro-data-grid__scroll--virtual"
          onScroll={(event) => setScrollTop(event.currentTarget.scrollTop)}
        >
          <Table.Content
            aria-label="Product inventory"
            selectionMode="multiple"
            className="pro-data-grid__content--fixed"
            style={{ minWidth: 1016 }}
          >
            <Table.Header>
              <Table.Column id="selection" style={{ width: 40 }} className="pro-data-grid__col--selection">
                <SelectionBox variant="primary" label="Select all products" />
              </Table.Column>
              <Table.Column id="name" isRowHeader style={{ width: 280 }}>
                Product
              </Table.Column>
              <Table.Column id="sku" style={{ width: 93 }}>
                SKU
              </Table.Column>
              <Table.Column id="status" style={{ width: 140 }}>
                Status
              </Table.Column>
              <Table.Column id="stock" style={{ width: 92 }} className="pro-data-grid__col--center">
                Stock
              </Table.Column>
              <Table.Column id="price" style={{ width: 93 }} className="pro-data-grid__col--end">
                Price
              </Table.Column>
              <Table.Column id="cost" style={{ width: 93 }} className="pro-data-grid__col--end">
                Cost
              </Table.Column>
              <Table.Column id="rating" style={{ width: 92 }}>
                Rating
              </Table.Column>
              <Table.Column id="sales" style={{ width: 93 }} className="pro-data-grid__col--end">
                Sales
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {topPad > 0 && <SpacerRow id="__top" height={topPad} />}
              {visible.map((product) => (
                <Table.Row key={product.id} id={product.id} className="pro-data-grid__row pro-data-grid__row--fixed">
                  <Table.Cell className="pro-data-grid__cell--selection">
                    <SelectionBox variant="secondary" label={`Select ${product.name}`} />
                  </Table.Cell>
                  <Table.Cell>
                    <span className="pro-data-grid__inline pro-data-grid__inline--media">
                      <GridThumb hue={product.hue} />
                      <span className="pro-data-grid__strong">{product.name}</span>
                    </span>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__mono">{product.sku}</Table.Cell>
                  <Table.Cell>
                    <GridChip
                      tone={product.status === "In Stock" ? "success" : product.status === "Low Stock" ? "warning" : "danger"}
                      icon={<GridStatusIcon status={product.status} />}
                    >
                      {product.status}
                    </GridChip>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--center">{product.stock}</Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__tabular">
                    {formatMoney(product.price, 0)}
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__muted pro-data-grid__tabular">
                    {formatMoney(product.cost, 0)}
                  </Table.Cell>
                  <Table.Cell>
                    <GridRating value={product.rating} />
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__tabular">{product.sales}</Table.Cell>
                </Table.Row>
              ))}
              {bottomPad > 0 && <SpacerRow id="__bottom" height={bottomPad} />}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
        <Table.Footer className="pro-data-grid__footer pro-data-grid__footer--between">
          <span className="pro-data-grid__muted">{formatNumber(total)} products</span>
          <span className="pro-data-grid__footer-stats">
            <span className="pro-data-grid__muted">
              Profit: <span className="pro-data-grid__strong pro-data-grid__tabular">{formatMoney(profit, 0)}</span>
            </span>
            <span className="pro-data-grid__muted">
              Sales: <span className="pro-data-grid__strong pro-data-grid__tabular">{formatNumber(sales)}</span>
            </span>
          </span>
        </Table.Footer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 6 · Sticky Header（表头吸顶）
 * -----------------------------------------------------------------------------------------------*/

function StickyHeaderStory() {
  return (
    <GridFrame width={1024}>
      <PaymentsGrid sticky />
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 7 · Complex（工具栏 + 复制/链接/头像/国旗 + 分页表尾）
 * -----------------------------------------------------------------------------------------------*/

const PAGE_SIZES = [10, 25, 50, 100];

function ComplexStory() {
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [selected, setSelected] = useState<"all" | Set<string>>(new Set());

  const filtered = useMemo(
    () =>
      MEMBERS.filter((member) =>
        query.trim() === ""
          ? true
          : `${member.name} ${member.email} ${member.country} ${member.role} ${member.workerId}`
              .toLowerCase()
              .includes(query.trim().toLowerCase()),
      ),
    [query],
  );
  const pageCount = Math.max(1, Math.ceil(filtered.length / pageSize));
  const safePage = Math.min(page, pageCount);
  const rows = filtered.slice((safePage - 1) * pageSize, safePage * pageSize);
  const selectedCount = selected === "all" ? filtered.length : selected.size;

  return (
    <GridFrame gap={16}>
      <div className="pro-data-grid__toolbar">
        <div className="pro-data-grid__toolbar-title">
          <GridTitle>Team Members</GridTitle>
          <Chip size="sm" variant="soft" className="pro-data-grid__count">
            <Chip.Label>{filtered.length}</Chip.Label>
          </Chip>
        </div>
        <Button variant="primary" size="md">
          <Plus size={16} aria-hidden="true" />
          Add Member
        </Button>
      </div>
      <div className="pro-data-grid__toolbar pro-data-grid__toolbar--wrap">
        <GridSearch value={query} onChange={setQuery} width={256} label="Search members" />
        <GridToolbarButton icon={<Funnel size={16} aria-hidden="true" />}>Worker Type</GridToolbarButton>
        <GridToolbarButton icon={<Funnel size={16} aria-hidden="true" />}>Status</GridToolbarButton>
        <GridToolbarButton icon={<SlidersHorizontal size={16} aria-hidden="true" />}>Sort</GridToolbarButton>
        <GridToolbarButton icon={<Columns3 size={16} aria-hidden="true" />}>Columns</GridToolbarButton>
      </div>
      <Table variant="primary" className="pro-data-grid__root" data-pinned-end-detached="">
        <Table.ScrollContainer>
          <Table.ResizableContainer className="pro-data-grid__resizable">
            <Table.Content
              aria-label="Team members"
              selectionMode="multiple"
              selectedKeys={selected}
              onSelectionChange={(keys) => {
                setSelected(keys === "all" ? "all" : new Set(Array.from(keys, String)));
              }}
            >
              <Table.Header>
                <Table.Column
                  width={40}
                  minWidth={40}
                  maxWidth={40}
                  className="pro-data-grid__col--selection pro-data-grid__pinned-start"
                  data-pinned="start"
                >
                  <SelectionBox variant="primary" label="Select all members" />
                  <Table.ColumnResizer />
                </Table.Column>
                <Table.Column id="workerId" allowsSorting width={109} minWidth={90}>
                  {({ sortDirection }) => (
                    <>
                      <Table.SortableColumnHeader sortDirection={sortDirection}>Worker ID</Table.SortableColumnHeader>
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
                <Table.Column id="externalId" allowsSorting width={174} minWidth={130}>
                  {({ sortDirection }) => (
                    <>
                      <Table.SortableColumnHeader sortDirection={sortDirection}>External Worker ID</Table.SortableColumnHeader>
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
                <Table.Column
                  id="member"
                  isRowHeader
                  allowsSorting
                  width={240}
                  minWidth={200}
                  className="pro-data-grid__pinned-start pro-data-grid__pinned-start--offset pro-data-grid__pinned-edge"
                  data-pinned="start"
                  data-pinned-edge="true"
                >
                  {({ sortDirection }) => (
                    <>
                      <Table.SortableColumnHeader sortDirection={sortDirection}>Member</Table.SortableColumnHeader>
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
                <Table.Column id="country" allowsSorting width={152} minWidth={120}>
                  {({ sortDirection }) => (
                    <>
                      <Table.SortableColumnHeader sortDirection={sortDirection}>Country</Table.SortableColumnHeader>
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
                <Table.Column id="role" allowsSorting width={152} minWidth={120}>
                  {({ sortDirection }) => (
                    <>
                      <Table.SortableColumnHeader sortDirection={sortDirection}>Role</Table.SortableColumnHeader>
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
                <Table.Column id="workerType" allowsSorting width={120} minWidth={100}>
                  {({ sortDirection }) => (
                    <>
                      <Table.SortableColumnHeader sortDirection={sortDirection}>Worker Type</Table.SortableColumnHeader>
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
                <Table.Column id="status" allowsSorting width={109} minWidth={90}>
                  {({ sortDirection }) => (
                    <>
                      <Table.SortableColumnHeader sortDirection={sortDirection}>Status</Table.SortableColumnHeader>
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
                <Table.Column id="startDate" allowsSorting width={163} minWidth={130}>
                  {({ sortDirection }) => (
                    <>
                      <Table.SortableColumnHeader sortDirection={sortDirection}>Start Date</Table.SortableColumnHeader>
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
                <Table.Column id="teams" width={283} minWidth={200}>
                  {() => (
                    <>
                      Teams
                      <Table.ColumnResizer />
                    </>
                  )}
                </Table.Column>
                <Table.Column
                  id="actions"
                  width={55}
                  minWidth={55}
                  maxWidth={55}
                  className="pro-data-grid__col--end pro-data-grid__pinned-end"
                  data-pinned="end"
                  data-pinned-edge="true"
                >
                  <span className="pro-data-grid__sr-only">Actions</span>
                </Table.Column>
              </Table.Header>
              <Table.Body>
                {rows.map((member: MemberRow) => (
                  <Table.Row key={member.id} id={member.id} className="pro-data-grid__row">
                    <Table.Cell className="pro-data-grid__cell--selection pro-data-grid__pinned-start" data-pinned="start">
                      <SelectionBox variant="secondary" label={`Select ${member.name}`} />
                    </Table.Cell>
                    <Table.Cell>
                      <span className="pro-data-grid__inline">
                        <GridCopyButton value={member.workerId} label="Copy worker ID" />
                        <span className="pro-data-grid__mono">{member.workerId}</span>
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="pro-data-grid__inline pro-data-grid__muted">
                        <Link2 size={14} aria-hidden="true" />
                        <span className="pro-data-grid__mono">{member.externalId}</span>
                      </span>
                    </Table.Cell>
                    <Table.Cell
                      className="pro-data-grid__pinned-start pro-data-grid__pinned-start--offset pro-data-grid__pinned-edge"
                      data-pinned="start"
                      data-pinned-edge="true"
                    >
                      <span className="pro-data-grid__inline pro-data-grid__inline--media">
                        <GridAvatar name={member.name} hue={member.hue} />
                        <span className="pro-data-grid__stack">
                          <span className="pro-data-grid__primary">{member.name}</span>
                          <span className="pro-data-grid__secondary">{member.email}</span>
                        </span>
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="pro-data-grid__inline">
                        <GridFlag country={member.country} />
                        {member.country}
                      </span>
                    </Table.Cell>
                    <Table.Cell>{member.role}</Table.Cell>
                    <Table.Cell>{member.workerType}</Table.Cell>
                    <Table.Cell>
                      <GridChip
                        tone={member.status === "Active" ? "success" : member.status === "Vacation" ? "warning" : "danger"}
                      >
                        {member.status}
                      </GridChip>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="pro-data-grid__inline pro-data-grid__muted">
                        <Calendar size={14} aria-hidden="true" />
                        {member.startDate}
                      </span>
                    </Table.Cell>
                    <Table.Cell>
                      <span className="pro-data-grid__tags">
                        {member.teams.map((team) => (
                          <span key={team} className="pro-data-grid__tag" data-tone="zinc">
                            {team}
                          </span>
                        ))}
                      </span>
                    </Table.Cell>
                    <Table.Cell
                      className="pro-data-grid__cell--end pro-data-grid__pinned-end"
                      data-pinned="end"
                      data-pinned-edge="true"
                    >
                      <GridRowMenu label="Row actions" items={ROW_MENU_ITEMS} />
                    </Table.Cell>
                  </Table.Row>
                ))}
              </Table.Body>
            </Table.Content>
          </Table.ResizableContainer>
        </Table.ScrollContainer>
        <Table.Footer className="pro-data-grid__footer pro-data-grid__footer--between pro-data-grid__footer--xs">
          <Pagination size="sm" className="pro-data-grid__pagination">
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous
                  aria-label="Previous page"
                  isDisabled={safePage <= 1}
                  onPress={() => setPage(Math.max(1, safePage - 1))}
                >
                  <Pagination.PreviousIcon />
                </Pagination.Previous>
              </Pagination.Item>
              {Array.from({ length: pageCount }, (_, index) => index + 1)
                .filter((item) => item === 1 || item === 2 || item === pageCount || Math.abs(item - safePage) <= 1)
                .map((item, index, list) => (
                  <Pagination.Item key={item}>
                    {index > 0 && item - list[index - 1] > 1 && <Pagination.Ellipsis />}
                    <Pagination.Link isActive={item === safePage} onPress={() => setPage(item)}>
                      {item}
                    </Pagination.Link>
                  </Pagination.Item>
                ))}
              <Pagination.Item>
                <Pagination.Next
                  aria-label="Next page"
                  isDisabled={safePage >= pageCount}
                  onPress={() => setPage(Math.min(pageCount, safePage + 1))}
                >
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination>
          <div className="pro-data-grid__footer-right">
            <Dropdown>
              <Dropdown.Trigger className="pro-data-grid__inline-select" aria-label="Rows per page">
                <span className="pro-data-grid__muted">Rows per page</span>
                <span className="pro-data-grid__inline-select-value">{pageSize}</span>
                <ChevronDown size={12} aria-hidden="true" />
              </Dropdown.Trigger>
              <Dropdown.Popover placement="top end">
                <Dropdown.Menu
                  selectionMode="single"
                  selectedKeys={[String(pageSize)]}
                  onAction={(key) => {
                    setPageSize(Number(key));
                    setPage(1);
                  }}
                >
                  {PAGE_SIZES.map((size) => (
                    <Dropdown.Item key={size} id={String(size)} textValue={String(size)}>
                      {size}
                    </Dropdown.Item>
                  ))}
                </Dropdown.Menu>
              </Dropdown.Popover>
            </Dropdown>
            <span className="pro-data-grid__muted">
              {selectedCount} of {filtered.length} selected
            </span>
            <Button
              variant="secondary"
              size="sm"
              isDisabled={safePage <= 1}
              onPress={() => setPage(Math.max(1, safePage - 1))}
            >
              Previous
            </Button>
            <Button
              variant="secondary"
              size="sm"
              isDisabled={safePage >= pageCount}
              onPress={() => setPage(Math.min(pageCount, safePage + 1))}
            >
              Next
            </Button>
          </div>
        </Table.Footer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 8 · Async Loading（滚到底加载更多）
 * -----------------------------------------------------------------------------------------------*/

function AsyncStory() {
  const [count, setCount] = useState(16);
  const [loading, setLoading] = useState(false);
  const rows = INVOICES.slice(0, count);

  const loadMore = useCallback(() => {
    setLoading(true);
    window.setTimeout(() => {
      setCount((current) => Math.min(INVOICES.length, current + 8));
      setLoading(false);
    }, 700);
  }, []);

  return (
    <GridFrame width={768}>
      <div className="pro-data-grid__toolbar-title">
        <GridTitle>Invoices</GridTitle>
        <Chip size="sm" variant="soft" className="pro-data-grid__count">
          <Chip.Label>
            {count} / {INVOICES.length}
          </Chip.Label>
        </Chip>
      </div>
      <Table variant="primary" className="pro-data-grid__root">
        <Table.ScrollContainer className="pro-data-grid__scroll pro-data-grid__scroll--async">
          <Table.Content aria-label="Invoices" className="pro-data-grid__content--fixed" style={{ minWidth: 760 }}>
            <Table.Header>
              <Table.Column id="id" isRowHeader style={{ width: 123 }}>
                Invoice
              </Table.Column>
              <Table.Column id="client" style={{ width: 219 }}>
                Client
              </Table.Column>
              <Table.Column id="amount" style={{ width: 110 }} className="pro-data-grid__col--end">
                Amount
              </Table.Column>
              <Table.Column id="status" style={{ width: 142 }}>
                Status
              </Table.Column>
              <Table.Column id="issuedAt" style={{ width: 166 }}>
                Issued
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {rows.map((invoice) => (
                <Table.Row key={invoice.id} id={invoice.id} className="pro-data-grid__row pro-data-grid__row--async">
                  <Table.Cell className="pro-data-grid__mono pro-data-grid__strong">{invoice.id}</Table.Cell>
                  <Table.Cell>{invoice.client}</Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__strong pro-data-grid__tabular">
                    {formatMoney(invoice.amount, 0)}
                  </Table.Cell>
                  <Table.Cell>
                    <GridChip
                      tone={invoice.status === "Paid" ? "success" : invoice.status === "Pending" ? "warning" : "danger"}
                    >
                      {invoice.status}
                    </GridChip>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__muted">{invoice.issued}</Table.Cell>
                </Table.Row>
              ))}
              <Table.LoadMore onLoadMore={loadMore} isLoading={loading} className="pro-data-grid__load-more">
                <Table.LoadMoreContent>
                  <Spinner size="sm" />
                  <span className="pro-data-grid__muted">Loading more invoices…</span>
                </Table.LoadMoreContent>
              </Table.LoadMore>
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 9 · Editable Cells（行内编辑标题 / 优先级 / 故事点 / 开关）
 * -----------------------------------------------------------------------------------------------*/

const PRIORITIES: FeatureRow["priority"][] = ["High", "Medium", "Low"];
const PRIORITY_CHIP_TONE: Record<FeatureRow["priority"], ChipTone> = {
  High: "danger",
  Medium: "warning",
  Low: "default",
};

function EditableStory() {
  const [rows, setRows] = useState(FEATURES);
  const [editing, setEditing] = useState<string | null>(null);
  const inputRef = useRef<HTMLInputElement | null>(null);

  // 行内编辑：点输入框外部才收起（不用 onBlur——表格的焦点作用域会把焦点抢回单元格）
  useEffect(() => {
    if (editing === null) return;
    const onPointerDown = (event: PointerEvent) => {
      const target = event.target as Node | null;
      if (inputRef.current !== null && target !== null && inputRef.current.contains(target)) return;
      setEditing(null);
    };
    document.addEventListener("pointerdown", onPointerDown);
    return () => document.removeEventListener("pointerdown", onPointerDown);
  }, [editing]);

  const update = (id: string, patch: Partial<FeatureRow>) => {
    setRows((current) => current.map((row) => (row.id === id ? { ...row, ...patch } : row)));
  };

  const enabled = rows.filter((row) => row.enabled).length;
  const effort = rows.reduce((sum, row) => sum + row.points, 0);

  return (
    <GridFrame width={768}>
      <div className="pro-data-grid__head-text">
        <GridTitle>Feature Flags</GridTitle>
        <GridNote>Edit titles, change priorities, adjust story points, and toggle features inline.</GridNote>
      </div>
      <Table variant="primary" className="pro-data-grid__root">
        <Table.ScrollContainer>
          <Table.Content aria-label="Feature flags" className="pro-data-grid__content--fixed" style={{ minWidth: 760 }}>
            <Table.Header>
              <Table.Column id="title" isRowHeader style={{ width: 295 }}>
                Feature
              </Table.Column>
              <Table.Column id="priority" style={{ width: 179 }}>
                Priority
              </Table.Column>
              <Table.Column id="points" style={{ width: 171 }} className="pro-data-grid__col--center">
                Story Points
              </Table.Column>
              <Table.Column id="enabled" style={{ width: 115 }} className="pro-data-grid__col--center">
                Enabled
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {rows.map((row) => (
                <Table.Row key={row.id} id={row.id} className="pro-data-grid__row pro-data-grid__row--editable">
                  <Table.Cell>
                    <span className="pro-data-grid__edit">
                      {editing === row.id ? (
                        <input
                          ref={inputRef}
                          className="pro-data-grid__input"
                          value={row.title}
                          autoFocus
                          aria-label="Feature title"
                          onChange={(event) => update(row.id, { title: event.target.value })}
                          onKeyDown={(event) => {
                            if (event.key === "Enter" || event.key === "Escape") setEditing(null);
                          }}
                        />
                      ) : (
                        <>
                          <span className="pro-data-grid__strong">{row.title}</span>
                          <button
                            type="button"
                            className={`${buttonVariants({ variant: "ghost", size: "sm", isIconOnly: true })} pro-data-grid__edit-btn`}
                            aria-label="Edit title"
                            onClick={() => setEditing(row.id)}
                          >
                            <Pencil size={12} aria-hidden="true" />
                          </button>
                        </>
                      )}
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <span className="pro-data-grid__priority">
                      <GridChip tone={PRIORITY_CHIP_TONE[row.priority]}>{row.priority}</GridChip>
                      <span className="pro-data-grid__priority-steps">
                        <button
                          type="button"
                          className="pro-data-grid__step-btn"
                          aria-label={`Raise ${row.title} priority`}
                          disabled={row.priority === "High"}
                          onClick={() => {
                            const index = PRIORITIES.indexOf(row.priority);
                            if (index > 0) update(row.id, { priority: PRIORITIES[index - 1] });
                          }}
                        >
                          <ChevronDown size={12} aria-hidden="true" className="pro-data-grid__step-icon pro-data-grid__step-icon--up" />
                        </button>
                        <button
                          type="button"
                          className="pro-data-grid__step-btn"
                          aria-label={`Lower ${row.title} priority`}
                          disabled={row.priority === "Low"}
                          onClick={() => {
                            const index = PRIORITIES.indexOf(row.priority);
                            if (index < PRIORITIES.length - 1) update(row.id, { priority: PRIORITIES[index + 1] });
                          }}
                        >
                          <ChevronDown size={12} aria-hidden="true" className="pro-data-grid__step-icon" />
                        </button>
                      </span>
                    </span>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--center">
                    <span className="pro-data-grid__stepper">
                      <button
                        type="button"
                        className="pro-data-grid__stepper-btn"
                        aria-label={`Decrease story points for ${row.title}`}
                        disabled={row.points <= 1}
                        onClick={() => update(row.id, { points: Math.max(1, row.points - 1) })}
                      >
                        <Minus size={14} aria-hidden="true" />
                      </button>
                      <span className="pro-data-grid__stepper-value">{row.points}</span>
                      <button
                        type="button"
                        className="pro-data-grid__stepper-btn"
                        aria-label={`Increase story points for ${row.title}`}
                        onClick={() => update(row.id, { points: row.points + 1 })}
                      >
                        <Plus size={14} aria-hidden="true" />
                      </button>
                    </span>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--center">
                    <Switch
                      isSelected={row.enabled}
                      onChange={(next) => update(row.id, { enabled: next })}
                      aria-label={`Enable ${row.title}`}
                    >
                      <Switch.Content>
                        <Switch.Control>
                          <Switch.Thumb />
                        </Switch.Control>
                      </Switch.Content>
                    </Switch>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
      <div className="pro-data-grid__stats">
        <span>
          {enabled} of {rows.length} enabled
        </span>
        <span>Total effort: {effort} pts</span>
      </div>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 10 · Bulk Actions（选中后浮出操作条）
 * -----------------------------------------------------------------------------------------------*/

function BulkActionsStory() {
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const selectedCount = selected.size;

  return (
    <GridFrame width={896}>
      <Table variant="primary" className="pro-data-grid__root">
        <Table.ScrollContainer>
          <Table.Content
            aria-label="Employees"
            className="pro-data-grid__content--fixed"
            style={{ minWidth: 888 }}
            selectionMode="multiple"
            selectedKeys={selected}
            onSelectionChange={(keys) => {
              setSelected(keys === "all" ? new Set(EMPLOYEES.map((row) => row.id)) : new Set(Array.from(keys, String)));
            }}
          >
            <Table.Header>
              <Table.Column id="selection" style={{ width: 40 }} className="pro-data-grid__col--selection">
                <SelectionBox variant="primary" label="Select all employees" />
              </Table.Column>
              <Table.Column id="employee" isRowHeader style={{ width: 372 }}>
                Employee
              </Table.Column>
              <Table.Column id="department" style={{ width: 161 }}>
                Department
              </Table.Column>
              <Table.Column id="status" style={{ width: 147 }}>
                Status
              </Table.Column>
              <Table.Column id="joined" style={{ width: 168 }}>
                Joined
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {EMPLOYEES.map((employee) => (
                <Table.Row key={employee.id} id={employee.id} className="pro-data-grid__row">
                  <Table.Cell className="pro-data-grid__cell--selection">
                    <SelectionBox variant="secondary" label={`Select ${employee.name}`} />
                  </Table.Cell>
                  <Table.Cell>
                    <span className="pro-data-grid__inline pro-data-grid__inline--media">
                      <GridAvatar name={employee.name} hue={employee.hue} />
                      <span className="pro-data-grid__stack">
                        <span className="pro-data-grid__primary">{employee.name}</span>
                        <span className="pro-data-grid__secondary">{employee.email}</span>
                      </span>
                    </span>
                  </Table.Cell>
                  <Table.Cell>{employee.department}</Table.Cell>
                  <Table.Cell>
                    <GridChip
                      tone={employee.status === "Active" ? "success" : employee.status === "Pending" ? "warning" : "danger"}
                    >
                      {employee.status}
                    </GridChip>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__muted">{employee.joined}</Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
      {selectedCount > 0 && (
        <div className="pro-data-grid__action-bar" role="toolbar" aria-label="Bulk actions">
          <div className="pro-data-grid__action-bar-inner">
            <span className="pro-data-grid__action-count">{selectedCount}</span>
            <Separator orientation="vertical" className="pro-data-grid__action-sep" />
            <div className="pro-data-grid__action-buttons">
              <Button variant="ghost" size="sm" aria-label="Edit">
                {BULK_ICONS.edit}
                Edit
              </Button>
              <Button variant="ghost" size="sm" aria-label="Export">
                {BULK_ICONS.export}
                Export
              </Button>
              <Button variant="ghost" size="sm" aria-label="Archive">
                {BULK_ICONS.archive}
                Archive
              </Button>
              <Button variant="ghost" size="sm" className="pro-data-grid__action-danger" aria-label="Delete">
                {BULK_ICONS.delete}
                Delete
              </Button>
            </div>
            <Separator orientation="vertical" className="pro-data-grid__action-sep" />
            <Button
              variant="ghost"
              size="sm"
              isIconOnly
              aria-label="Clear selection"
              onPress={() => setSelected(new Set())}
            >
              <X size={16} aria-hidden="true" />
            </Button>
          </div>
        </div>
      )}
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 11 · Empty State（空表体）
 * -----------------------------------------------------------------------------------------------*/

function EmptyStateStory() {
  return (
    <GridFrame width={896} gap={16}>
      <GridTitle>Projects</GridTitle>
      <Table variant="primary" className="pro-data-grid__root">
        <Table.ScrollContainer>
          <Table.Content aria-label="Projects" className="pro-data-grid__content--fixed" style={{ minWidth: 888 }}>
            <Table.Header>
              <Table.Column id="project" isRowHeader style={{ width: 209 }}>
                Project
              </Table.Column>
              <Table.Column id="owner" style={{ width: 203 }}>
                Owner
              </Table.Column>
              <Table.Column id="files" style={{ width: 167 }} className="pro-data-grid__col--center">
                Files
              </Table.Column>
              <Table.Column id="updated" style={{ width: 310 }}>
                Last Updated
              </Table.Column>
            </Table.Header>
            <Table.Body
              renderEmptyState={() => (
                <div className="pro-data-grid__empty">
                  <div className="pro-data-grid__empty-state">
                    <div className="pro-data-grid__empty-header">
                      <span className="pro-data-grid__empty-media">
                        <Folder size={16} aria-hidden="true" />
                      </span>
                      <h4 className="pro-data-grid__empty-title">No Projects Yet</h4>
                      <p className="pro-data-grid__empty-description">
                        Get started by creating your first project. You can always import existing projects later.
                      </p>
                    </div>
                    <div className="pro-data-grid__empty-content">
                      <Button variant="outline" size="md">
                        <Plus size={16} aria-hidden="true" />
                        Create Project
                      </Button>
                    </div>
                  </div>
                </div>
              )}
            />
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 12 · Pinned Columns Compact（紧凑密度 + 起始列固定）
 * -----------------------------------------------------------------------------------------------*/

const STRENGTH_TONE: Record<CompanyRow["strength"], string> = {
  "No communication": "muted",
  "Very strong": "success",
  Weak: "warning",
  "Very weak": "danger",
};

function PinnedCompactStory() {
  const [query, setQuery] = useState("");
  const rows = COMPANIES.filter((company) =>
    query.trim() === ""
      ? true
      : `${company.name} ${company.linkedIn} ${company.twitter}`.toLowerCase().includes(query.trim().toLowerCase()),
  );
  return (
    <GridFrame gap={12}>
      <div className="pro-data-grid__toolbar">
        <div className="pro-data-grid__toolbar-title">
          <GridTitle size="sm">Companies</GridTitle>
          <button type="button" className={`${buttonVariants({ variant: "ghost", size: "sm" })} pro-data-grid__scope`}>
            <span className="pro-data-grid__scope-dot" aria-hidden="true" />
            All Companies
            <ChevronDown size={12} aria-hidden="true" />
          </button>
        </div>
        <div className="pro-data-grid__toolbar-actions">
          <Button variant="ghost" size="sm" className="pro-data-grid__toolbar-btn">
            <ArrowUpDown size={16} aria-hidden="true" />
            Sort
          </Button>
          <Button variant="ghost" size="sm" className="pro-data-grid__toolbar-btn">
            <Funnel size={16} aria-hidden="true" />
            Filter
          </Button>
          <Separator orientation="vertical" className="pro-data-grid__toolbar-sep" />
          <GridSearch value={query} onChange={setQuery} width={185} label="Search companies" />
        </div>
      </div>
      <Table variant="primary" className="pro-data-grid__root pro-data-grid__root--compact">
        <Table.ScrollContainer>
          <Table.Content
            aria-label="Companies"
            selectionMode="multiple"
            className="pro-data-grid__content--fixed"
            style={{ minWidth: 1242 }}
          >
            <Table.Header>
              <Table.Column id="selection" style={{ width: 40 }} className="pro-data-grid__col--selection pro-data-grid__pinned-start">
                <SelectionBox variant="primary" label="Select all companies" />
              </Table.Column>
              <Table.Column
                id="name"
                isRowHeader
                allowsSorting
                style={{ width: 152 }}
                className="pro-data-grid__pinned-start pro-data-grid__pinned-start--offset pro-data-grid__pinned-edge"
                data-pinned="start"
                data-pinned-edge="true"
              >
                {({ sortDirection }) => (
                  <Table.SortableColumnHeader sortDirection={sortDirection}>Company</Table.SortableColumnHeader>
                )}
              </Table.Column>
              <Table.Column id="categories" style={{ width: 279 }}>
                Categories
              </Table.Column>
              <Table.Column id="linkedIn" style={{ width: 183 }}>
                LinkedIn
              </Table.Column>
              <Table.Column id="lastInteraction" allowsSorting style={{ width: 155 }}>
                {({ sortDirection }) => (
                  <Table.SortableColumnHeader sortDirection={sortDirection}>Last interaction</Table.SortableColumnHeader>
                )}
              </Table.Column>
              <Table.Column id="strength" allowsSorting style={{ width: 175 }}>
                {({ sortDirection }) => (
                  <Table.SortableColumnHeader sortDirection={sortDirection}>Connection strength</Table.SortableColumnHeader>
                )}
              </Table.Column>
              <Table.Column id="followers" allowsSorting style={{ width: 147 }} className="pro-data-grid__col--end">
                {({ sortDirection }) => (
                  <Table.SortableColumnHeader sortDirection={sortDirection}>Twitter followers</Table.SortableColumnHeader>
                )}
              </Table.Column>
              <Table.Column id="twitter" style={{ width: 112 }}>
                Twitter
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {rows.map((company) => (
                <Table.Row key={company.id} id={company.id} className="pro-data-grid__row">
                  <Table.Cell className="pro-data-grid__cell--selection pro-data-grid__pinned-start">
                    <SelectionBox variant="secondary" label={`Select ${company.name}`} />
                  </Table.Cell>
                  <Table.Cell
                    className="pro-data-grid__pinned-start pro-data-grid__pinned-start--offset pro-data-grid__pinned-edge"
                    data-pinned="start"
                    data-pinned-edge="true"
                  >
                    <span className="pro-data-grid__inline">
                      <span
                        className="pro-data-grid__company-dot"
                        style={{ background: company.dot }}
                        aria-hidden="true"
                      />
                      <span className="pro-data-grid__strong">{company.name}</span>
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <span className="pro-data-grid__tags">
                      {company.categories.map((category) => (
                        <span key={category.label} className="pro-data-grid__tag" data-tone={category.tone}>
                          {category.label}
                        </span>
                      ))}
                      {company.extra > 0 && <span className="pro-data-grid__tag-more">+{company.extra}</span>}
                    </span>
                  </Table.Cell>
                  <Table.Cell>
                    <span className="pro-data-grid__inline pro-data-grid__muted">
                      <Link2 size={12} aria-hidden="true" />
                      {company.linkedIn}
                    </span>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__muted">{company.lastInteraction}</Table.Cell>
                  <Table.Cell>
                    <span className="pro-data-grid__inline pro-data-grid__muted" data-tone={STRENGTH_TONE[company.strength]}>
                      <span className="pro-data-grid__strength-dot" aria-hidden="true" />
                      {company.strength}
                    </span>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__tabular">
                    {formatNumber(company.followers)}
                  </Table.Cell>
                  <Table.Cell>
                    <Link
                      href="#twitter"
                      className="pro-data-grid__link pro-data-grid__link--accent"
                      onClick={(event) => {
                        event.preventDefault();
                      }}
                    >
                      {company.twitter}
                    </Link>
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
        <Table.Footer className="pro-data-grid__footer">
          <span className="pro-data-grid__muted pro-data-grid__xs">{rows.length} count</span>
        </Table.Footer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 13 · Expandable Rows（树形表格）
 * -----------------------------------------------------------------------------------------------*/

function FileRows({ nodes }: { nodes: FileNode[] }) {
  return (
    <>
      {nodes.map((node) => (
        <Table.Row key={node.id} id={node.id} className="pro-data-grid__row">
          <Table.Cell>
            <span className="pro-data-grid__tree-cell">
              {node.children !== undefined ? (
                <Button
                  slot="chevron"
                  isIconOnly
                  variant="ghost"
                  size="sm"
                  className="pro-data-grid__tree-toggle"
                  aria-label="Toggle row"
                >
                  <ChevronRight size={14} aria-hidden="true" className="pro-data-grid__tree-icon" />
                </Button>
              ) : (
                <span className="pro-data-grid__tree-spacer" aria-hidden="true" />
              )}
              <span className="pro-data-grid__tree-label">
                {node.kind === "Folder" ? (
                  <Folder size={16} aria-hidden="true" className="pro-data-grid__tree-file" data-kind="folder" />
                ) : (
                  <FileText size={16} aria-hidden="true" className="pro-data-grid__tree-file" data-kind="text" />
                )}
                <span className="pro-data-grid__strong">{node.name}</span>
              </span>
            </span>
          </Table.Cell>
          <Table.Cell>
            <GridChip tone={node.kind === "Folder" ? "warning" : "default"}>{node.kind}</GridChip>
          </Table.Cell>
          <Table.Cell className="pro-data-grid__cell--end pro-data-grid__muted pro-data-grid__tabular">
            {node.size}
          </Table.Cell>
          <Table.Cell className="pro-data-grid__muted pro-data-grid__tabular">{node.modified}</Table.Cell>
          {node.children !== undefined && <FileRows nodes={node.children} />}
        </Table.Row>
      ))}
    </>
  );
}

function ExpandableStory() {
  const [expanded, setExpanded] = useState<Set<string>>(new Set(["1"]));
  return (
    <GridFrame width={768}>
      <Table variant="primary" className="pro-data-grid__root">
        <Table.ScrollContainer>
          <Table.Content
            aria-label="Files"
            className="pro-data-grid__content--fixed"
            expandedKeys={expanded}
            onExpandedChange={(keys) => setExpanded(new Set(Array.from(keys, String)))}
            style={{ minWidth: 660 }}
          >
            <Table.Header>
              <Table.Column id="name" isRowHeader style={{ width: 359 }}>
                Name
              </Table.Column>
              <Table.Column id="kind" style={{ width: 118 }}>
                Type
              </Table.Column>
              <Table.Column id="size" style={{ width: 116 }} className="pro-data-grid__col--end">
                Size
              </Table.Column>
              <Table.Column id="modified" style={{ width: 167 }}>
                Date Modified
              </Table.Column>
            </Table.Header>
            <Table.Body>
              <FileRows nodes={FILES} />
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 14 · With Footer（分页表尾）
 * -----------------------------------------------------------------------------------------------*/

const FOOTER_TONE: Record<string, ChipTone> = { paid: "success", pending: "warning", overdue: "danger" };

function WithFooterStory() {
  const [page, setPage] = useState(1);
  const pageSize = 4;
  const pageCount = Math.ceil(SMALL_INVOICES.length / pageSize);
  const rows = SMALL_INVOICES.slice((page - 1) * pageSize, page * pageSize);
  const from = (page - 1) * pageSize + 1;
  const to = Math.min(SMALL_INVOICES.length, page * pageSize);

  return (
    <GridFrame width={896}>
      <Table variant="primary" className="pro-data-grid__root">
        <Table.ScrollContainer>
          <Table.Content aria-label="Invoices" className="pro-data-grid__content--fixed" style={{ minWidth: 888 }}>
            <Table.Header>
              <Table.Column id="id" isRowHeader style={{ width: 163 }}>
                Invoice
              </Table.Column>
              <Table.Column id="customer" allowsSorting style={{ width: 209 }}>
                {({ sortDirection }) => (
                  <Table.SortableColumnHeader sortDirection={sortDirection}>Customer</Table.SortableColumnHeader>
                )}
              </Table.Column>
              <Table.Column id="date" style={{ width: 199 }}>
                Date
              </Table.Column>
              <Table.Column id="status" style={{ width: 171 }}>
                Status
              </Table.Column>
              <Table.Column id="amount" style={{ width: 146 }} className="pro-data-grid__col--end">
                Amount
              </Table.Column>
            </Table.Header>
            <Table.Body>
              {rows.map((invoice) => (
                <Table.Row key={invoice.id} id={invoice.id} className="pro-data-grid__row">
                  <Table.Cell className="pro-data-grid__strong">{invoice.id}</Table.Cell>
                  <Table.Cell>{invoice.customer}</Table.Cell>
                  <Table.Cell className="pro-data-grid__tabular">{invoice.date}</Table.Cell>
                  <Table.Cell>
                    <GridChip tone={FOOTER_TONE[invoice.status]}>{invoice.status}</GridChip>
                  </Table.Cell>
                  <Table.Cell className="pro-data-grid__cell--end pro-data-grid__tabular">
                    {formatMoney(invoice.amount, 0)}
                  </Table.Cell>
                </Table.Row>
              ))}
            </Table.Body>
          </Table.Content>
        </Table.ScrollContainer>
        <Table.Footer className="pro-data-grid__footer">
          <Pagination size="sm" className="pro-data-grid__pagination pro-data-grid__pagination--between">
            <Pagination.Summary>
              {from} to {to} of {SMALL_INVOICES.length} invoices
            </Pagination.Summary>
            <Pagination.Content>
              <Pagination.Item>
                <Pagination.Previous
                  aria-label="Previous page"
                  isDisabled={page <= 1}
                  onPress={() => setPage(Math.max(1, page - 1))}
                >
                  <Pagination.PreviousIcon />
                </Pagination.Previous>
              </Pagination.Item>
              {Array.from({ length: pageCount }, (_, index) => index + 1).map((item) => (
                <Pagination.Item key={item}>
                  <Pagination.Link isActive={item === page} onPress={() => setPage(item)}>
                    {item}
                  </Pagination.Link>
                </Pagination.Item>
              ))}
              <Pagination.Item>
                <Pagination.Next
                  aria-label="Next page"
                  isDisabled={page >= pageCount}
                  onPress={() => setPage(Math.min(pageCount, page + 1))}
                >
                  <Pagination.NextIcon />
                </Pagination.Next>
              </Pagination.Item>
            </Pagination.Content>
          </Pagination>
        </Table.Footer>
      </Table>
    </GridFrame>
  );
}

/* -------------------------------------------------------------------------------------------------
 * 页面
 * -----------------------------------------------------------------------------------------------*/

export function ProDataGridPage() {
  return (
    <div className="pro-lab__content">
      <header className="pro-page-head">
        <div className="pro-page-head__meta">
          <span className="pro-page-head__tag">数据展示</span>
          <span className="pro-page-head__tag">React · 基础版 HeroUI</span>
        </div>
        <h1>DataGrid</h1>
        <p>
          基于基础版 HeroUI Table 的数据网格：列宽拖拽、固定列、排序、行选择、行拖拽排序、虚拟滚动、树形展开、行内编辑与批量操作，共 14 个官方示例。
        </p>
      </header>

      <Section title="Default" note="列宽可拖拽 · 末列固定 · 排序 · 行选择">
        <DefaultStory />
      </Section>
      <Section title="Simple" note="secondary 变体 · 表头独立圆角卡">
        <SimpleStory />
      </Section>
      <Section title="Drag And Drop Reorder" note="手柄拖拽 + 键盘移动">
        <DragStory />
      </Section>
      <Section title="With Charts" note="环形进度 · 迷你面积图 · 工具栏">
        <ChartsStory />
      </Section>
      <Section title="Virtualized" note="1,000 行窗口化渲染">
        <VirtualizedStory />
      </Section>
      <Section title="Sticky Header" note="表头吸顶 · 320px 滚动区">
        <StickyHeaderStory />
      </Section>
      <Section title="Complex" note="工具栏 · 分页表尾 · 复制/链接/头像/国旗">
        <ComplexStory />
      </Section>
      <Section title="Async Loading" note="滚到底加载更多">
        <AsyncStory />
      </Section>
      <Section title="Editable Cells" note="行内编辑 · 数字步进 · 开关">
        <EditableStory />
      </Section>
      <Section title="Bulk Actions" note="选中后浮出操作条">
        <BulkActionsStory />
      </Section>
      <Section title="Empty State" note="空表体">
        <EmptyStateStory />
      </Section>
      <Section title="Pinned Columns Compact" note="紧凑密度 · 起始列固定">
        <PinnedCompactStory />
      </Section>
      <Section title="Expandable Rows" note="树形展开">
        <ExpandableStory />
      </Section>
      <Section title="With Footer" note="分页表尾">
        <WithFooterStory />
      </Section>
    </div>
  );
}
