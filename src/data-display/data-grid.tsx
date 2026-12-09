import { IconColumns3, IconRotate } from "@tabler/icons-react";
import {
    type Cell,
    type Column,
    type ColumnDef,
    type Row,
    type SortingState,
    type Table,
    type VisibilityState,
    flexRender,
    getCoreRowModel,
    getSortedRowModel,
    useReactTable,
} from "@tanstack/react-table";
import { type Virtualizer, useVirtualizer, useWindowVirtualizer } from "@tanstack/react-virtual";
import {
    type ComponentProps,
    type KeyboardEvent,
    type MouseEvent,
    type PointerEvent,
    type ReactNode,
    type RefObject,
    memo,
    useCallback,
    useEffect,
    useLayoutEffect,
    useMemo,
    useRef,
    useState,
} from "react";
import { cn } from "../lib/cn";
import { Button } from "../primitives/button";
import { Checkbox } from "../primitives/checkbox";
import {
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../primitives/dropdown-menu";
import { InfoTip } from "../primitives/info-tip";
import { Skeleton } from "../primitives/skeleton";
import { TableCell, TableHead, TableRow } from "../primitives/table";
import { ColumnResizer, naturalWidth } from "./column-sizing";
import { HeaderTip } from "./header-tip";
import { SortButton, sortAria } from "./sort-button";

declare module "@tanstack/react-table" {
    interface ColumnMeta<TData, TValue> {
        info?: ReactNode;
        description?: ReactNode;
    }
}

const INTERACTIVE =
    "a, button, input, select, textarea, label, summary, [role='menuitem'], [role='checkbox'], [role='switch'], [role='tab'], [data-grid-ignore]";
const MIN_COLUMN = 48;
const MEASURED_ROWS = 200;
const VIRTUAL_FROM = 150;
const ESTIMATED_ROW = 44;
const PICKER_WIDTH = 36;
const PLACEHOLDER_ROWS = Array.from({ length: 40 }, (_, position) => `placeholder-${position}`);
const LOAD_AHEAD = 600;
const LOADING_MORE_ROWS = 3;
const COUNT = new Intl.NumberFormat();

type Widths = Record<string, number>;
type AnyVirtualizer = Virtualizer<HTMLElement, Element> | Virtualizer<Window, Element>;

export type DataGridProps<T> = {
    columns: ColumnDef<T, unknown>[];
    rows: T[];
    getRowId?: (row: T, index: number) => string;
    onOpen?: (row: T) => void;
    rowLabel?: (row: T) => string;
    empty?: ReactNode;
    initialSort?: SortingState;
    sortable?: boolean;
    resizable?: boolean;
    virtualize?: boolean;
    maxHeight?: string;
    minWidth?: string;
    storageKey?: string;
    columnPicker?: boolean;
    hiddenColumns?: string[];
    loading?: boolean;
    loadingRows?: number | "fill";
    loadingLines?: number;
    loadingLabel?: string;
    selectedIds?: string[];
    onSelectedIdsChange?: (ids: string[]) => void;
    rowActions?: (row: T) => ReactNode;
    sorting?: SortingState;
    onSortingChange?: (sorting: SortingState) => void;
    hasMore?: boolean;
    loadingMore?: boolean;
    onLoadMore?: () => void;
    total?: number;
    className?: string;
};

function readWidths(key: string | undefined): Widths {
    if (!key) {
        return {};
    }
    try {
        return JSON.parse(window.localStorage.getItem(key) ?? "{}") as Widths;
    } catch {
        return {};
    }
}

function writeWidths(key: string | undefined, widths: Widths): void {
    if (!key) {
        return;
    }
    try {
        window.localStorage.setItem(key, JSON.stringify(widths));
    } catch {
        return;
    }
}

function readVisibility(key: string | undefined, hidden: string[]): VisibilityState {
    const defaults = Object.fromEntries(hidden.map((id) => [id, false]));
    if (!key) {
        return defaults;
    }
    try {
        const stored = JSON.parse(window.localStorage.getItem(`${key}.visible`) ?? "{}");
        return { ...defaults, ...(stored as VisibilityState) };
    } catch {
        return defaults;
    }
}

function writeVisibility(key: string | undefined, visibility: VisibilityState): void {
    if (!key) {
        return;
    }
    try {
        window.localStorage.setItem(`${key}.visible`, JSON.stringify(visibility));
    } catch {
        return;
    }
}

export type Density = "comfortable" | "compact";

function readDensity(key: string | undefined): Density {
    if (!key) {
        return "comfortable";
    }
    try {
        return window.localStorage.getItem(`${key}.density`) === "compact"
            ? "compact"
            : "comfortable";
    } catch {
        return "comfortable";
    }
}

function writeDensity(key: string | undefined, density: Density): void {
    if (!key) {
        return;
    }
    try {
        window.localStorage.setItem(`${key}.density`, density);
    } catch {
        return;
    }
}

type PickerColumn = { id: string; label: string; shown: boolean };

function ColumnPicker({
    columns,
    onToggle,
    density,
    onDensity,
    onReset,
}: {
    columns: PickerColumn[];
    onToggle: (id: string, shown: boolean) => void;
    density: Density;
    onDensity: (density: Density) => void;
    onReset: () => void;
}) {
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>
                <button
                    type="button"
                    aria-label="Choose columns"
                    title="Choose columns"
                    className="flex size-6 items-center justify-center rounded-sm text-muted-foreground hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:outline-none"
                >
                    <IconColumns3 className="size-4" />
                </button>
            </DropdownMenuTrigger>
            <DropdownMenuContent align="end" className="w-60">
                <DropdownMenuLabel>Columns</DropdownMenuLabel>
                {columns.map((column) => (
                    <DropdownMenuCheckboxItem
                        key={column.id}
                        checked={column.shown}
                        closeOnClick={false}
                        onCheckedChange={(value) => onToggle(column.id, value === true)}
                    >
                        {column.label}
                    </DropdownMenuCheckboxItem>
                ))}
                <DropdownMenuSeparator />
                <DropdownMenuLabel>Density</DropdownMenuLabel>
                <DropdownMenuRadioGroup
                    value={density}
                    onValueChange={(value) =>
                        onDensity(value === "compact" ? "compact" : "comfortable")
                    }
                >
                    <DropdownMenuRadioItem value="comfortable" closeOnClick={false}>
                        Comfortable
                    </DropdownMenuRadioItem>
                    <DropdownMenuRadioItem value="compact" closeOnClick={false}>
                        Compact
                    </DropdownMenuRadioItem>
                </DropdownMenuRadioGroup>
                <DropdownMenuSeparator />
                <DropdownMenuItem onSelect={onReset}>
                    <IconRotate />
                    Reset to default
                </DropdownMenuItem>
            </DropdownMenuContent>
        </DropdownMenu>
    );
}

export function DataGridDetail({ className, ...props }: ComponentProps<"span">) {
    return (
        <span
            data-slot="data-grid-detail"
            className={cn("group-data-[density=compact]/grid:hidden", className)}
            {...props}
        />
    );
}

const SELECT = "__select";

const ROW_ACTIONS = cn(
    "absolute inset-y-0 right-0 flex items-center bg-(--data-grid-surface,var(--background)) px-2",
    "opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 [@media(hover:none)]:opacity-100",
);

const ROW_TINT = cn(
    "pointer-events-none absolute inset-0",
    "group-hover/row:bg-muted/60 group-has-aria-expanded/row:bg-muted/60",
    "group-focus-visible/row:bg-secondary group-data-[state=selected]/row:bg-accent",
);

function RowActions({ children }: { children: ReactNode }) {
    return (
        <TableCell data-slot="data-grid-row-actions" className="sticky right-0 w-0 p-0">
            <div className={ROW_ACTIONS}>
                <span aria-hidden="true" className={ROW_TINT} />
                <div className="relative flex items-center gap-1">{children}</div>
            </div>
        </TableCell>
    );
}

function selectionColumn<T>(): ColumnDef<T, unknown> {
    return {
        id: SELECT,
        enableSorting: false,
        enableHiding: false,
        enableResizing: false,
        size: 40,
    };
}

function SelectAll({
    ids,
    selected,
    onChange,
}: {
    ids: string[];
    selected: string[];
    onChange: (ids: string[]) => void;
}) {
    const chosen = new Set(selected);
    const count = ids.filter((id) => chosen.has(id)).length;
    const state = count === 0 ? false : count === ids.length ? true : "indeterminate";
    return (
        <Checkbox
            aria-label="Select all rows"
            checked={state}
            onCheckedChange={(value) => {
                const shown = new Set(ids);
                onChange(
                    value === true
                        ? [...new Set([...selected, ...ids])]
                        : selected.filter((id) => !shown.has(id)),
                );
            }}
        />
    );
}

type RowView<T> = {
    density: Density;
    fixed: boolean;
    clickable: boolean;
    selectable: boolean;
    rowLabel: ((row: T) => string) | undefined;
    rowActions: ((row: T) => ReactNode) | undefined;
    onRowClick: (event: MouseEvent<HTMLTableRowElement>, row: Row<T>) => void;
    onRowKey: (event: KeyboardEvent<HTMLTableRowElement>, index: number, row: Row<T>) => void;
    onSelect: (id: string, selected: boolean) => void;
};

type GridRowProps<T> = {
    row: Row<T>;
    cells: Cell<T, unknown>[];
    index: number;
    selected: boolean;
    measure?: (node: Element | null) => void;
    view: RowView<T>;
};

function GridRowLine<T>({ row, cells, index, selected, measure, view }: GridRowProps<T>) {
    return (
        <TableRow
            ref={measure}
            data-index={index}
            data-row-id={row.id}
            tabIndex={view.clickable ? 0 : undefined}
            aria-label={view.rowLabel?.(row.original)}
            onKeyDown={view.clickable ? (event) => view.onRowKey(event, index, row) : undefined}
            onClick={
                view.clickable || view.selectable
                    ? (event) => view.onRowClick(event, row)
                    : undefined
            }
            data-state={selected ? "selected" : undefined}
            className={cn(
                "group/row",
                view.clickable && "cursor-pointer outline-none focus-visible:bg-secondary",
            )}
        >
            {cells.map((cell) => (
                <TableCell
                    key={cell.id}
                    data-grid-select={cell.column.id === SELECT || undefined}
                    className={cn(
                        view.density === "compact" ? "py-1" : "py-2",
                        view.fixed && "overflow-hidden text-ellipsis",
                    )}
                >
                    {cell.column.id === SELECT ? (
                        <Checkbox
                            aria-label={`Select ${view.rowLabel?.(row.original) ?? row.id}`}
                            checked={selected}
                            onCheckedChange={(value) => view.onSelect(row.id, value === true)}
                        />
                    ) : (
                        flexRender(cell.column.columnDef.cell, cell.getContext())
                    )}
                </TableCell>
            ))}
            {view.rowActions && <RowActions>{view.rowActions(row.original)}</RowActions>}
        </TableRow>
    );
}

const GridRow = memo(GridRowLine) as typeof GridRowLine;

const NO_SORTING: SortingState = [];

function titled<T>(column: ColumnDef<T, unknown>): boolean {
    const header = column.header;
    return typeof header === "string" ? header.trim() !== "" : header !== undefined;
}

function withSortDefault<T>(column: ColumnDef<T, unknown>): ColumnDef<T, unknown> {
    if (column.enableSorting !== undefined || titled(column)) {
        return column;
    }
    return { ...column, enableSorting: false };
}

function scrollParent(node: HTMLElement | null): HTMLElement | null {
    for (let element = node?.parentElement; element; element = element.parentElement) {
        if (/(auto|scroll|overlay)/.test(getComputedStyle(element).overflowY)) {
            return element;
        }
    }
    return null;
}

function headerLabel<T>(column: Column<T, unknown>): string {
    const header = column.columnDef.header;
    return typeof header === "string" ? header : column.id;
}

function presetWidth<T>(column: Column<T, unknown>): number | undefined {
    return column.columnDef.enableResizing === false ? column.columnDef.size : undefined;
}

function useColumnWidths<T>(
    table: Table<T>,
    cells: RefObject<Map<string, HTMLTableCellElement>>,
    storageKey: string | undefined,
) {
    const [widths, setWidths] = useState<Widths>(() => readWidths(storageKey));
    useEffect(() => writeWidths(storageKey, widths), [storageKey, widths]);
    const resizable = table.getVisibleLeafColumns().slice(0, -1);
    const measured = (): Widths =>
        Object.keys(widths).length > 0
            ? widths
            : Object.fromEntries(
                  resizable.map((column) => [
                      column.id,
                      Math.round(
                          cells.current.get(column.id)?.getBoundingClientRect().width ?? 120,
                      ),
                  ]),
              );
    const clamp = (column: Column<T, unknown>, width: number) =>
        Math.max(column.columnDef.minSize ?? MIN_COLUMN, Math.round(width));
    const start = (event: PointerEvent<HTMLElement>, column: Column<T, unknown>) => {
        event.preventDefault();
        event.stopPropagation();
        const base = measured();
        const from = base[column.id] ?? 120;
        const x = event.clientX;
        const target = event.currentTarget;
        target.setPointerCapture(event.pointerId);
        const move = (next: globalThis.PointerEvent) =>
            setWidths({ ...base, [column.id]: clamp(column, from + next.clientX - x) });
        const stop = () => {
            target.removeEventListener("pointermove", move);
            target.removeEventListener("pointerup", stop);
            target.removeEventListener("pointercancel", stop);
        };
        target.addEventListener("pointermove", move);
        target.addEventListener("pointerup", stop);
        target.addEventListener("pointercancel", stop);
    };
    const step = (column: Column<T, unknown>, delta: number) => {
        const base = measured();
        setWidths({ ...base, [column.id]: clamp(column, (base[column.id] ?? 120) + delta) });
    };
    const fit = (column: Column<T, unknown>) => {
        const head = cells.current.get(column.id);
        const table = head?.closest("table");
        if (!head || !table) {
            return;
        }
        const host = table.parentElement ?? document.body;
        const found = [...table.rows]
            .slice(0, MEASURED_ROWS)
            .map((row) => row.cells[head.cellIndex])
            .filter((cell): cell is HTMLTableCellElement => cell?.colSpan === 1);
        const natural = Math.max(...found.map((cell) => naturalWidth(cell, host)));
        setWidths({ ...measured(), [column.id]: clamp(column, natural) });
    };
    const resetAll = () => setWidths({});
    return { widths, resizable, start, step, fit, resetAll };
}

function overflows(box: HTMLElement, inner: HTMLElement): boolean {
    return inner.scrollWidth > box.clientWidth + 1;
}

function scrollToCell(box: HTMLElement, cell: HTMLElement) {
    const start = box.getBoundingClientRect().left + box.clientLeft;
    const end = start + box.clientWidth - PICKER_WIDTH;
    const { left, right } = cell.getBoundingClientRect();
    if (left < start) {
        box.scrollLeft -= start - left;
    } else if (right > end) {
        box.scrollLeft += Math.min(right - end, left - start);
    }
}

function useOverflowing(
    container: RefObject<HTMLDivElement | null>,
    table: RefObject<HTMLTableElement | null>,
) {
    const [overflowing, setOverflowing] = useState(false);
    useLayoutEffect(() => {
        const box = container.current;
        const inner = table.current;
        if (!box || !inner) {
            return;
        }
        const check = () => setOverflowing(overflows(box, inner));
        check();
        const observer = new ResizeObserver(check);
        observer.observe(box);
        observer.observe(inner);
        return () => observer.disconnect();
    }, [container, table]);
    return overflowing;
}

type Scroller = { kind: "element"; element: HTMLElement } | { kind: "window" };

function offsetIn(scroller: Scroller, body: HTMLElement): number {
    const top = body.getBoundingClientRect().top;
    if (scroller.kind === "window") {
        return top + window.scrollY;
    }
    const { element } = scroller;
    return top - element.getBoundingClientRect().top + element.scrollTop;
}

type RowsProps<T> = {
    rows: Row<T>[];
    body: RefObject<HTMLTableSectionElement | null>;
    renderRow: (row: Row<T>, index: number, measure?: (node: Element | null) => void) => ReactNode;
    span: number;
    target: RefObject<AnyVirtualizer | null>;
};

function Spacers<T>({
    virtualizer,
    margin,
    props,
}: {
    virtualizer: AnyVirtualizer;
    margin: number;
    props: RowsProps<T>;
}) {
    const items = virtualizer.getVirtualItems();
    const first = items[0];
    const last = items.at(-1);
    const top = first ? first.start - margin : 0;
    const bottom = last ? virtualizer.getTotalSize() - (last.end - margin) : 0;
    return (
        <>
            {top > 0 && (
                <tr>
                    <td colSpan={props.span} style={{ height: top, padding: 0 }} />
                </tr>
            )}
            {items.map((item) => {
                const row = props.rows[item.index];
                return row ? props.renderRow(row, item.index, virtualizer.measureElement) : null;
            })}
            {bottom > 0 && (
                <tr>
                    <td colSpan={props.span} style={{ height: bottom, padding: 0 }} />
                </tr>
            )}
        </>
    );
}

function useMargin(scroller: Scroller, body: RefObject<HTMLTableSectionElement | null>) {
    const [margin, setMargin] = useState(0);
    useLayoutEffect(() => {
        const measure = () => body.current && setMargin(offsetIn(scroller, body.current));
        measure();
        window.addEventListener("resize", measure);
        return () => window.removeEventListener("resize", measure);
    }, [scroller, body]);
    return margin;
}

function ElementRows<T>({ element, ...props }: RowsProps<T> & { element: HTMLElement }) {
    const scroller = useRef<Scroller>({ kind: "element", element }).current;
    const margin = useMargin(scroller, props.body);
    const virtualizer = useVirtualizer({
        count: props.rows.length,
        getScrollElement: () => element,
        initialOffset: () => element.scrollTop,
        getItemKey: (index) => props.rows[index]?.id ?? index,
        estimateSize: () => ESTIMATED_ROW,
        overscan: 8,
        scrollMargin: margin,
    });
    const { target } = props;
    useEffect(() => {
        target.current = virtualizer;
    }, [target, virtualizer]);
    return <Spacers virtualizer={virtualizer} margin={margin} props={props} />;
}

function WindowRows<T>(props: RowsProps<T>) {
    const scroller = useRef<Scroller>({ kind: "window" }).current;
    const margin = useMargin(scroller, props.body);
    const virtualizer = useWindowVirtualizer({
        count: props.rows.length,
        initialOffset: () => window.scrollY,
        getItemKey: (index) => props.rows[index]?.id ?? index,
        estimateSize: () => ESTIMATED_ROW,
        overscan: 8,
        scrollMargin: margin,
    });
    const { target } = props;
    useEffect(() => {
        target.current = virtualizer;
    }, [target, virtualizer]);
    return <Spacers virtualizer={virtualizer} margin={margin} props={props} />;
}

const PLACEHOLDER_LINES = ["first", "second", "third", "fourth"];

function PlaceholderLine({ width, small = false }: { width: string; small?: boolean }) {
    return (
        <div className={cn("flex h-lh items-center", small && "text-sm")} style={{ width }}>
            <Skeleton className="h-[0.75em] w-full" />
        </div>
    );
}

function placeholderCell(
    column: { id: string },
    index: number,
    row: number,
    lead: boolean,
    lines: number,
) {
    if (column.id === SELECT) {
        return <Skeleton className="size-4 rounded-sm" />;
    }
    if (!lead || lines < 2) {
        return <PlaceholderLine width={`${lead ? 70 : 40 + ((row * 7 + index * 13) % 40)}%`} />;
    }
    return (
        <div className="flex min-w-48 flex-col">
            {PLACEHOLDER_LINES.slice(0, lines).map((line, position) => (
                <PlaceholderLine
                    key={line}
                    small={position > 0}
                    width={`${position === 0 ? 45 : 85 - ((row * 11 + position * 17) % 30)}%`}
                />
            ))}
        </div>
    );
}

function placeholderCount(rows: number | "fill", lines: number): number {
    if (rows !== "fill") {
        return rows;
    }
    const height = typeof window === "undefined" ? 1000 : window.innerHeight;
    const rowHeight = 17 + 21 + Math.max(0, lines - 1) * 18;
    return Math.min(PLACEHOLDER_ROWS.length, Math.ceil(height / rowHeight));
}

function placeholderRows(
    columns: { id: string }[],
    count: number,
    density: Density,
    prefix = "",
    lines = 1,
) {
    const lead = columns.findIndex((column) => column.id !== SELECT);
    return PLACEHOLDER_ROWS.slice(0, count).map((key, row) => (
        <TableRow key={`${prefix}${key}`} className="hover:bg-transparent">
            {columns.map((column, index) => (
                <TableCell key={column.id} className={density === "compact" ? "py-1" : "py-2"}>
                    {placeholderCell(column, index, row, index === lead, lines)}
                </TableCell>
            ))}
        </TableRow>
    ));
}

function showing(shown: number, total: number | undefined): string {
    return total === undefined
        ? `Showing ${COUNT.format(shown)}`
        : `Showing ${COUNT.format(shown)} of ${COUNT.format(Math.max(shown, total))}`;
}

type MoreProps = {
    shown: number;
    total: number | undefined;
    hasMore: boolean;
    loadingMore: boolean;
    onLoadMore: () => void;
    root: () => Element | null;
};

type Anchor = { id: string; top: number };

function firstVisibleRow(body: HTMLTableSectionElement, top: number) {
    for (const row of body.querySelectorAll<HTMLTableRowElement>("tr[data-row-id]")) {
        if (row.getBoundingClientRect().bottom > top) {
            return row;
        }
    }
    return undefined;
}

function useRowAnchor<T>(
    enabled: boolean,
    rows: Row<T>[],
    body: RefObject<HTMLTableSectionElement | null>,
    root: () => Element | null,
) {
    const anchor = useRef<Anchor | null>(null);
    const record = useCallback(() => {
        const node = body.current;
        const top = root()?.getBoundingClientRect().top ?? 0;
        const row = node ? firstVisibleRow(node, top) : undefined;
        anchor.current =
            row && row.dataset.index !== "0"
                ? { id: row.dataset.rowId ?? "", top: row.getBoundingClientRect().top }
                : null;
    }, [body, root]);
    useEffect(() => {
        if (!enabled) {
            return;
        }
        const target = root() ?? window;
        let frame = 0;
        const onScroll = () => {
            cancelAnimationFrame(frame);
            frame = requestAnimationFrame(record);
        };
        target.addEventListener("scroll", onScroll, { passive: true });
        return () => {
            cancelAnimationFrame(frame);
            target.removeEventListener("scroll", onScroll);
        };
    }, [enabled, root, record]);
    useLayoutEffect(() => {
        if (!enabled || rows.length === 0) {
            return;
        }
        const previous = anchor.current;
        const row = previous
            ? body.current?.querySelector<HTMLTableRowElement>(
                  `tr[data-row-id="${CSS.escape(previous.id)}"]`,
              )
            : undefined;
        const delta = row && previous ? row.getBoundingClientRect().top - previous.top : 0;
        if (Math.abs(delta) >= 1) {
            const scroller = root();
            if (scroller) {
                scroller.scrollTop += delta;
            } else {
                window.scrollBy(0, delta);
            }
        }
        record();
    }, [enabled, rows, body, root, record]);
}

function LoadMore({ shown, total, hasMore, loadingMore, onLoadMore, root }: MoreProps) {
    const sentinel = useRef<HTMLDivElement>(null);
    const load = useRef(onLoadMore);
    useEffect(() => {
        load.current = onLoadMore;
    });
    useEffect(() => {
        const node = sentinel.current;
        if (!node || !hasMore || loadingMore || shown === 0) {
            return;
        }
        const observer = new IntersectionObserver(
            (entries) => {
                if (entries.some((entry) => entry.isIntersecting)) {
                    load.current();
                }
            },
            { root: root(), rootMargin: `0px 0px ${LOAD_AHEAD}px 0px` },
        );
        observer.observe(node);
        return () => observer.disconnect();
    }, [hasMore, loadingMore, shown, root]);
    return (
        <>
            <div ref={sentinel} aria-hidden="true" className="h-px" />
            <div
                data-slot="data-grid-footer"
                className="sticky bottom-0 left-0 z-[1] flex min-h-12 flex-wrap items-center justify-between gap-x-4 gap-y-2 border-t bg-(--data-grid-surface,var(--background)) px-3 py-2 text-sm text-muted-foreground"
            >
                <output className="tabular-nums">{showing(shown, total)}</output>
                {hasMore && (
                    <Button
                        variant="outline"
                        aria-disabled={loadingMore || undefined}
                        onClick={() => !loadingMore && onLoadMore()}
                    >
                        {loadingMore ? "Loading…" : "Load more"}
                    </Button>
                )}
            </div>
        </>
    );
}

export function DataGrid<T>({
    columns,
    rows,
    getRowId,
    onOpen,
    rowLabel,
    empty = "Nothing here yet.",
    initialSort = [],
    sortable = true,
    resizable = true,
    virtualize,
    maxHeight,
    minWidth,
    storageKey,
    columnPicker = false,
    hiddenColumns = [],
    loading = false,
    loadingRows = 8,
    loadingLines = 1,
    loadingLabel = "Loading",
    selectedIds,
    onSelectedIdsChange,
    rowActions,
    sorting: serverSorting,
    onSortingChange,
    hasMore = false,
    loadingMore = false,
    onLoadMore,
    total,
    className,
}: DataGridProps<T>) {
    const [ownSorting, setOwnSorting] = useState<SortingState>(initialSort);
    const manualSorting = onSortingChange !== undefined;
    const sorting = manualSorting ? (serverSorting ?? NO_SORTING) : ownSorting;
    const infinite = onLoadMore !== undefined;
    const [visibility, setVisibility] = useState<VisibilityState>(() =>
        readVisibility(storageKey, hiddenColumns),
    );
    useEffect(() => writeVisibility(storageKey, visibility), [storageKey, visibility]);
    const [density, setDensity] = useState<Density>(() => readDensity(storageKey));
    useEffect(() => writeDensity(storageKey, density), [storageKey, density]);
    const selectable = selectedIds !== undefined && onSelectedIdsChange !== undefined;
    const defaulted = useMemo(() => columns.map(withSortDefault), [columns]);
    const allColumns = useMemo(
        () => (selectable ? [selectionColumn<T>(), ...defaulted] : defaulted),
        [selectable, defaulted],
    );
    const selectedSet = useMemo(() => new Set(selectedIds ?? []), [selectedIds]);
    const table = useReactTable({
        data: rows,
        columns: allColumns,
        getRowId,
        state: { sorting, columnVisibility: visibility },
        enableSorting: sortable && (manualSorting || !infinite),
        manualSorting,
        onSortingChange: (change) => {
            const next = typeof change === "function" ? change(sorting) : change;
            if (onSortingChange) {
                onSortingChange(next);
            } else {
                setOwnSorting(next);
            }
        },
        getCoreRowModel: getCoreRowModel(),
        getSortedRowModel: getSortedRowModel(),
    });
    const container = useRef<HTMLDivElement>(null);
    const tableRef = useRef<HTMLTableElement>(null);
    const body = useRef<HTMLTableSectionElement>(null);
    const cells = useRef(new Map<string, HTMLTableCellElement>());
    const pickerColumns: PickerColumn[] = table
        .getAllLeafColumns()
        .filter((column) => column.getCanHide())
        .map((column) => ({
            id: column.id,
            label: headerLabel(column),
            shown: visibility[column.id] !== false,
        }));
    const reveal = useRef<string | null>(null);
    const toggleColumn = (id: string, shown: boolean) => {
        reveal.current = shown ? id : null;
        setVisibility((current) => ({ ...current, [id]: shown }));
    };
    const virtualizer = useRef<AnyVirtualizer | null>(null);
    const sizing = useColumnWidths(table, cells, storageKey);
    const overflowing = useOverflowing(container, tableRef);
    useLayoutEffect(() => {
        const box = container.current;
        const inner = tableRef.current;
        const id = reveal.current;
        const cell = id && visibility[id] !== false ? cells.current.get(id) : undefined;
        if (!box || !inner || !cell) {
            return;
        }
        if (!overflows(box, inner)) {
            reveal.current = null;
        } else if (overflowing) {
            reveal.current = null;
            scrollToCell(box, cell);
        }
    }, [visibility, overflowing]);
    const sorted = table.getRowModel().rows;
    const leaves = table.getVisibleLeafColumns();
    const edge = columnPicker || rowActions !== undefined;
    const span = leaves.length + (edge ? 1 : 0);
    const virtual = (virtualize ?? sorted.length >= VIRTUAL_FROM) && sorted.length > 0;
    const [scroller, setScroller] = useState<Scroller | null>(null);
    useLayoutEffect(() => {
        if (scroller || !(virtual || infinite)) {
            return;
        }
        const element = maxHeight ? container.current : scrollParent(container.current);
        setScroller(element ? { kind: "element", element } : { kind: "window" });
    }, [virtual, infinite, scroller, maxHeight]);
    const scrollRoot = useCallback(
        () => (maxHeight ? container.current : scrollParent(container.current)),
        [maxHeight],
    );
    useRowAnchor(infinite && !loading, sorted, body, scrollRoot);
    const fixed = Object.keys(sizing.widths).length > 0;
    const fixedTotal = sizing.resizable.reduce(
        (sum, column) => sum + (presetWidth(column) ?? sizing.widths[column.id] ?? 120),
        0,
    );

    const focusRow = (index: number) => {
        const target = Math.max(0, Math.min(index, sorted.length - 1));
        const focus = () =>
            body.current?.querySelector<HTMLTableRowElement>(`tr[data-index="${target}"]`)?.focus();
        if (virtual && virtualizer.current) {
            virtualizer.current.scrollToIndex(target, { align: "auto" });
            requestAnimationFrame(focus);
        } else {
            focus();
        }
    };
    const selecting = selectable && selectedIds.length > 0;
    const clickable = Boolean(onOpen) || selecting;
    const setSelected = (id: string, chosen: boolean) =>
        onSelectedIdsChange?.(
            chosen
                ? [...(selectedIds ?? []).filter((item) => item !== id), id]
                : (selectedIds ?? []).filter((item) => item !== id),
        );
    const toggle = (id: string) => setSelected(id, !selectedSet.has(id));
    const activate = (row: Row<T>) => (selecting ? toggle(row.id) : onOpen?.(row.original));
    const onClick = (event: MouseEvent<HTMLTableRowElement>, row: Row<T>) => {
        const target = event.target as HTMLElement;
        if (event.button === 0 && selectable && target.closest("[data-grid-select]")) {
            if (!target.closest(INTERACTIVE)) {
                toggle(row.id);
            }
            return;
        }
        if (
            event.button !== 0 ||
            !event.currentTarget.contains(target) ||
            target.closest(INTERACTIVE) ||
            window.getSelection()?.toString()
        ) {
            return;
        }
        activate(row);
    };
    const onKey = (event: KeyboardEvent<HTMLTableRowElement>, index: number, row: Row<T>) => {
        if (
            event.target !== event.currentTarget &&
            (event.target as HTMLElement).closest(INTERACTIVE)
        ) {
            return;
        }
        const moves: Record<string, number> = {
            ArrowDown: index + 1,
            ArrowUp: index - 1,
            Home: 0,
            End: sorted.length - 1,
        };
        const move = moves[event.key];
        if (move !== undefined) {
            event.preventDefault();
            focusRow(move);
        } else if (event.key === "Enter" && clickable) {
            event.preventDefault();
            activate(row);
        } else if (event.key === " " && selectable) {
            event.preventDefault();
            toggle(row.id);
        }
    };
    const handlers = useRef({ click: onClick, key: onKey, select: setSelected });
    useLayoutEffect(() => {
        handlers.current = { click: onClick, key: onKey, select: setSelected };
    });
    const onRowClick = useCallback(
        (event: MouseEvent<HTMLTableRowElement>, row: Row<T>) => handlers.current.click(event, row),
        [],
    );
    const onRowKey = useCallback(
        (event: KeyboardEvent<HTMLTableRowElement>, index: number, row: Row<T>) =>
            handlers.current.key(event, index, row),
        [],
    );
    const onSelect = useCallback(
        (id: string, chosen: boolean) => handlers.current.select(id, chosen),
        [],
    );
    const view = useMemo<RowView<T>>(
        () => ({
            density,
            fixed,
            clickable,
            selectable,
            rowLabel,
            rowActions,
            onRowClick,
            onRowKey,
            onSelect,
        }),
        [
            density,
            fixed,
            clickable,
            selectable,
            rowLabel,
            rowActions,
            onRowClick,
            onRowKey,
            onSelect,
        ],
    );
    const renderRow = (row: Row<T>, index: number, measure?: (node: Element | null) => void) => (
        <GridRow
            key={row.id}
            row={row}
            cells={row.getVisibleCells()}
            index={index}
            selected={selectedSet.has(row.id)}
            measure={measure}
            view={view}
        />
    );
    const rowsProps: RowsProps<T> = {
        rows: sorted,
        body,
        renderRow,
        span,
        target: virtualizer,
    };
    let content: ReactNode;
    if (loading) {
        content = placeholderRows(
            leaves,
            placeholderCount(loadingRows, loadingLines),
            density,
            "",
            loadingLines,
        );
    } else if (sorted.length === 0) {
        content = (
            <TableRow className="hover:bg-transparent">
                <TableCell
                    colSpan={span}
                    className="h-72 text-center align-middle whitespace-normal text-muted-foreground"
                >
                    <div className="mx-auto flex max-w-md flex-col items-center gap-3">{empty}</div>
                </TableCell>
            </TableRow>
        );
    } else if (!virtual) {
        content = sorted.map((row, index) => renderRow(row, index));
    } else if (scroller?.kind === "element") {
        content = <ElementRows {...rowsProps} element={scroller.element} />;
    } else if (scroller?.kind === "window") {
        content = <WindowRows {...rowsProps} />;
    }
    return (
        <div
            ref={container}
            data-slot="data-grid"
            data-density={density}
            className={cn(
                "group/grid relative w-full rounded-md border",
                maxHeight ? "overflow-auto" : overflowing ? "overflow-x-auto" : "overflow-clip",
                className,
            )}
            style={maxHeight ? { maxHeight } : undefined}
        >
            {loading && <output className="sr-only">{loadingLabel}</output>}
            <table
                ref={tableRef}
                aria-busy={loading || undefined}
                data-slot="table"
                className={cn("w-full caption-bottom text-base", !fixed && minWidth)}
                style={
                    fixed
                        ? { tableLayout: "fixed", minWidth: `${fixedTotal + MIN_COLUMN * 2}px` }
                        : undefined
                }
            >
                <colgroup>
                    {leaves.map((column) => {
                        const width = presetWidth(column) ?? sizing.widths[column.id];
                        return (
                            <col
                                key={column.id}
                                style={width !== undefined ? { width } : undefined}
                            />
                        );
                    })}
                </colgroup>
                <thead data-slot="table-header" className="[&_tr]:border-b">
                    {table.getHeaderGroups().map((group) => (
                        <TableRow key={group.id} className="hover:bg-transparent">
                            {group.headers.map((header, position) => {
                                const column = header.column;
                                const title =
                                    column.id === SELECT && selectable ? (
                                        <SelectAll
                                            ids={sorted.map((row) => row.id)}
                                            selected={selectedIds}
                                            onChange={onSelectedIdsChange}
                                        />
                                    ) : (
                                        flexRender(column.columnDef.header, header.getContext())
                                    );
                                const last = position === group.headers.length - 1;
                                return (
                                    <TableHead
                                        key={header.id}
                                        ref={(node) => {
                                            if (node) {
                                                cells.current.set(column.id, node);
                                            } else {
                                                cells.current.delete(column.id);
                                            }
                                        }}
                                        aria-sort={sortAria(column.getIsSorted())}
                                        className={cn(
                                            "sticky top-0 z-[1] overflow-visible",
                                            columnPicker && last && "pr-9",
                                        )}
                                    >
                                        <HeaderTip description={column.columnDef.meta?.description}>
                                            {column.getCanSort() ? (
                                                <SortButton
                                                    direction={column.getIsSorted()}
                                                    onClick={column.getToggleSortingHandler()}
                                                >
                                                    {title}
                                                </SortButton>
                                            ) : (
                                                title
                                            )}
                                        </HeaderTip>
                                        {column.columnDef.meta?.info && (
                                            <InfoTip
                                                label={`About ${headerLabel(column)}`}
                                                side="bottom"
                                                className="ml-1 align-middle"
                                            >
                                                {column.columnDef.meta.info}
                                            </InfoTip>
                                        )}
                                        {resizable &&
                                            !last &&
                                            column.columnDef.enableResizing !== false && (
                                                <ColumnResizer
                                                    label={headerLabel(column)}
                                                    onStart={(event) => sizing.start(event, column)}
                                                    onStep={(delta) => sizing.step(column, delta)}
                                                    onDoubleClick={() => sizing.fit(column)}
                                                />
                                            )}
                                    </TableHead>
                                );
                            })}
                            {rowActions && !columnPicker && (
                                <TableHead className="sticky top-0 right-0 z-[2] w-0 p-0">
                                    <span className="sr-only">Actions</span>
                                </TableHead>
                            )}
                            {columnPicker && (
                                <TableHead className="sticky top-0 right-0 z-[2] w-0 p-0">
                                    <div className="absolute inset-y-0 right-0 flex w-9 items-center justify-center bg-table-head">
                                        <ColumnPicker
                                            columns={pickerColumns}
                                            onToggle={toggleColumn}
                                            density={density}
                                            onDensity={setDensity}
                                            onReset={() => {
                                                setVisibility(
                                                    Object.fromEntries(
                                                        hiddenColumns.map((id) => [id, false]),
                                                    ),
                                                );
                                                setDensity("comfortable");
                                                sizing.resetAll();
                                            }}
                                        />
                                    </div>
                                </TableHead>
                            )}
                        </TableRow>
                    ))}
                </thead>
                <tbody ref={body} data-slot="table-body" className="[&_tr:last-child]:border-0">
                    {content}
                    {infinite &&
                        loadingMore &&
                        !loading &&
                        placeholderRows(leaves, LOADING_MORE_ROWS, density, "more-", loadingLines)}
                </tbody>
            </table>
            {onLoadMore && !loading && sorted.length > 0 && (
                <LoadMore
                    shown={sorted.length}
                    total={total}
                    hasMore={hasMore}
                    loadingMore={loadingMore}
                    onLoadMore={onLoadMore}
                    root={scrollRoot}
                />
            )}
        </div>
    );
}
