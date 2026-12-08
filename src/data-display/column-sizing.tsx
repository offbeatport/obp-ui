import {
    type CSSProperties,
    type PointerEvent,
    useCallback,
    useEffect,
    useLayoutEffect,
    useRef,
    useState,
} from "react";
import { cn } from "../lib/cn";
import { prefStorage } from "../lib/storage";
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip";

export type ColumnSize = {
    id: string;
    width: number;
    min?: number;
    max?: number;
    flex?: boolean;
};

export type ColumnResizerProps = {
    label: string;
    title?: string;
    onStart: (event: PointerEvent<HTMLElement>) => void;
    onStep: (delta: number) => void;
    onDoubleClick: () => void;
    className?: string;
};

export type ColumnHandle = Omit<ColumnResizerProps, "className" | "title">;

export type ColumnSizing = {
    tableRef: (node: HTMLElement | null) => void;
    tableStyle: CSSProperties;
    colStyle: (id: string) => CSSProperties | undefined;
    width: (id: string) => number | undefined;
    handle: (id: string, label: string) => ColumnHandle | null;
    fit: (id: string) => void;
    reset: () => void;
    customized: boolean;
};

type Widths = Record<string, number>;

const MIN_COLUMN = 48;
const MAX_FIT = 480;
const STEP = 16;
const MEASURED_CELLS = 200;
const PROBE =
    "position:absolute;left:-100000px;top:0;visibility:hidden;pointer-events:none;width:max-content;white-space:nowrap;";

function readWidths(key: string | undefined): Widths {
    if (!key) {
        return {};
    }
    try {
        const parsed: unknown = JSON.parse(prefStorage().get(key) ?? "{}");
        return parsed && typeof parsed === "object" ? (parsed as Widths) : {};
    } catch {
        return {};
    }
}

function writeWidths(key: string | undefined, widths: Widths): void {
    if (!key) {
        return;
    }
    if (Object.keys(widths).length === 0) {
        prefStorage().remove(key);
    } else {
        prefStorage().set(key, JSON.stringify(widths));
    }
}

function release(node: Element): void {
    if (node instanceof HTMLElement) {
        node.style.containerType = "normal";
        node.style.maxWidth = "none";
    }
    for (const child of node.children) {
        release(child);
    }
}

const INHERITED = [
    "font",
    "fontVariantNumeric",
    "fontFeatureSettings",
    "letterSpacing",
    "textTransform",
] as const;

const LAYOUT = [
    "flexDirection",
    "alignItems",
    "columnGap",
    "rowGap",
    "gridTemplateColumns",
    "paddingLeft",
    "paddingRight",
    "borderLeftWidth",
    "borderRightWidth",
    "borderLeftStyle",
    "borderRightStyle",
] as const;

function layoutOf(style: CSSStyleDeclaration): string {
    if (style.display === "table-cell" || style.display.startsWith("inline")) {
        return style.display.includes("flex")
            ? "flex"
            : style.display.includes("grid")
              ? "grid"
              : "block";
    }
    return style.display;
}

function copyOf(cell: HTMLElement, style: CSSStyleDeclaration): HTMLElement {
    const copy = document.createElement("div");
    copy.className = cell.className;
    for (const child of cell.childNodes) {
        if (!(child instanceof HTMLElement && child.dataset.columnResizer !== undefined)) {
            copy.appendChild(child.cloneNode(true));
        }
    }
    for (const property of LAYOUT) {
        copy.style[property] = style[property];
    }
    copy.style.display = layoutOf(style);
    copy.style.flexWrap = "nowrap";
    copy.style.position = "static";
    copy.style.width = "max-content";
    copy.style.minWidth = "0";
    release(copy);
    return copy;
}

export function naturalWidth(cell: HTMLElement, host: HTMLElement): number {
    const style = getComputedStyle(cell);
    const probe = document.createElement("div");
    probe.style.cssText = PROBE;
    for (const property of INHERITED) {
        probe.style[property] = style[property];
    }
    const copy = copyOf(cell, style);
    probe.appendChild(copy);
    host.appendChild(probe);
    const width = copy.getBoundingClientRect().width;
    probe.remove();
    return Math.ceil(width) + 1;
}

function cellsOf(table: HTMLElement, id: string): HTMLElement[] {
    return [...table.querySelectorAll<HTMLElement>(`[data-column="${CSS.escape(id)}"]`)];
}

function measure(table: HTMLElement, id: string): number | null {
    const cells = cellsOf(table, id).slice(0, MEASURED_CELLS);
    if (cells.length === 0) {
        return null;
    }
    const host = table.parentElement ?? document.body;
    return Math.max(...cells.map((cell) => naturalWidth(cell, host)));
}

function renderedWidth(table: HTMLElement, id: string): number | null {
    const [cell] = cellsOf(table, id);
    return cell ? cell.getBoundingClientRect().width : null;
}

function overheadOf(table: HTMLElement, columns: ColumnSize[]): number {
    const shown = columns.reduce(
        (total, column) => total + (renderedWidth(table, column.id) ?? 0),
        0,
    );
    return Math.max(0, table.getBoundingClientRect().width - shown);
}

function clampTo(column: ColumnSize, width: number, max = Number.POSITIVE_INFINITY): number {
    return Math.round(Math.min(max, Math.max(column.min ?? MIN_COLUMN, width)));
}

function sum(widths: Widths): number {
    return Object.values(widths).reduce((total, width) => total + width, 0);
}

function capped(natural: Widths, base: Widths, level: number): Widths {
    return Object.fromEntries(
        Object.entries(natural).map(([id, width]) => [
            id,
            Math.round(Math.min(width, Math.max(base[id] ?? width, level))),
        ]),
    );
}

function fitInto(natural: Widths, base: Widths, room: number): Widths {
    const total = sum(natural);
    if (total <= room) {
        return total > 0 ? spread(natural, room / total) : natural;
    }
    let low = 0;
    let high = Math.max(0, ...Object.values(natural));
    for (let step = 0; step < 24; step += 1) {
        const level = (low + high) / 2;
        if (sum(capped(natural, base, level)) > room) {
            high = level;
        } else {
            low = level;
        }
    }
    return capped(natural, base, low);
}

function spread(natural: Widths, scale: number): Widths {
    return Object.fromEntries(
        Object.entries(natural).map(([id, width]) => [id, Math.floor(width * scale)]),
    );
}

export function ColumnResizer({
    label,
    title = "Drag to resize, double-click to fit",
    onStart,
    onStep,
    onDoubleClick,
    className,
}: ColumnResizerProps) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <button
                    type="button"
                    data-column-resizer=""
                    aria-label={`Resize ${label}`}
                    onPointerDown={onStart}
                    onMouseDown={(event) => event.preventDefault()}
                    onClick={(event) => event.stopPropagation()}
                    onDoubleClick={onDoubleClick}
                    onKeyDown={(event) => {
                        if (event.key === "ArrowLeft" || event.key === "ArrowRight") {
                            event.preventDefault();
                            onStep(event.key === "ArrowLeft" ? -STEP : STEP);
                        }
                    }}
                    className={cn(
                        "absolute top-0 right-0 z-10 h-full w-2 cursor-col-resize touch-none select-none outline-none after:absolute after:inset-y-1 after:right-0 after:w-px after:bg-input after:opacity-0 hover:after:w-0.5 hover:after:bg-primary focus-visible:after:w-0.5 focus-visible:after:bg-primary focus-visible:after:opacity-100 active:after:opacity-100 [tr:hover_&]:after:opacity-100 [[data-resize-row]:hover_&]:after:opacity-100",
                        className,
                    )}
                />
            </TooltipTrigger>
            <TooltipContent side="bottom" className="font-normal">
                {title}
            </TooltipContent>
        </Tooltip>
    );
}

export function useColumnSizing({
    columns,
    storageKey,
    fitKey,
}: {
    columns: ColumnSize[];
    storageKey?: string;
    fitKey?: string;
}): ColumnSizing {
    const [stored, setStored] = useState<Widths>(() => readWidths(storageKey));
    const [fitted, setFitted] = useState<Widths>({});
    const [table, setTable] = useState<HTMLElement | null>(null);
    const latest = useRef(columns);
    latest.current = columns;
    useEffect(() => writeWidths(storageKey, stored), [storageKey, stored]);
    const columnOf = (id: string) => columns.find((column) => column.id === id);
    const width = (id: string): number | undefined => {
        const column = columnOf(id);
        if (!column || column.flex) {
            return undefined;
        }
        return stored[id] ?? fitted[id] ?? column.width;
    };
    const fitAll = useCallback(
        (keep: Widths) => {
            if (!table) {
                return;
            }
            const shown = latest.current.filter(
                (column) => renderedWidth(table, column.id) !== null,
            );
            const natural: Widths = {};
            const base: Widths = {};
            let held = 0;
            for (const column of shown) {
                const kept = column.flex ? undefined : keep[column.id];
                if (kept !== undefined) {
                    held += kept;
                    continue;
                }
                const least = column.flex ? (column.min ?? MIN_COLUMN) : column.width;
                const found = measure(table, column.id) ?? least;
                base[column.id] = clampTo(column, least);
                natural[column.id] = clampTo(column, Math.max(found, least), column.max ?? MAX_FIT);
            }
            const available = table.parentElement?.clientWidth ?? Number.POSITIVE_INFINITY;
            const room = available - overheadOf(table, shown) - held;
            const next = fitInto(natural, base, room);
            for (const column of shown) {
                if (column.flex) {
                    delete next[column.id];
                }
            }
            setFitted(next);
        },
        [table],
    );
    const storedRef = useRef(stored);
    storedRef.current = stored;
    useLayoutEffect(() => {
        if (fitKey !== undefined) {
            fitAll(storedRef.current);
        }
    }, [fitAll, fitKey]);
    const fitting = fitKey !== undefined;
    useEffect(() => {
        const box = table?.parentElement;
        if (!box || !fitting) {
            return;
        }
        let last = box.clientWidth;
        const observer = new ResizeObserver(() => {
            if (box.clientWidth !== last) {
                last = box.clientWidth;
                fitAll(storedRef.current);
            }
        });
        observer.observe(box);
        return () => observer.disconnect();
    }, [table, fitting, fitAll]);
    const slack = (): number => {
        const flex = columns.find((column) => column.flex);
        const rendered = flex && table ? renderedWidth(table, flex.id) : null;
        if (!flex || rendered === null) {
            return Number.POSITIVE_INFINITY;
        }
        return Math.max(0, rendered - (flex.min ?? MIN_COLUMN));
    };
    const set = (id: string, next: number, max?: number) => {
        const column = columnOf(id);
        if (column) {
            setStored((current) => ({ ...current, [id]: clampTo(column, next, max) }));
        }
    };
    const start = (event: PointerEvent<HTMLElement>, id: string) => {
        event.preventDefault();
        event.stopPropagation();
        const from = width(id) ?? 0;
        const limit = from + slack();
        const x = event.clientX;
        const target = event.currentTarget;
        target.setPointerCapture(event.pointerId);
        const move = (next: globalThis.PointerEvent) => set(id, from + next.clientX - x, limit);
        const stop = () => {
            target.removeEventListener("pointermove", move);
            target.removeEventListener("pointerup", stop);
            target.removeEventListener("pointercancel", stop);
        };
        target.addEventListener("pointermove", move);
        target.addEventListener("pointerup", stop);
        target.addEventListener("pointercancel", stop);
    };
    const step = (id: string, delta: number) => {
        const from = width(id) ?? 0;
        set(id, from + delta, from + slack());
    };
    const fit = (id: string) => {
        const natural = table ? measure(table, id) : null;
        if (natural !== null) {
            set(id, natural, (width(id) ?? 0) + slack());
        }
    };
    const reset = () => {
        setStored({});
        fitAll({});
    };
    const fixedTotal = columns.reduce(
        (sum, column) =>
            sum + (column.flex ? (column.min ?? column.width) : (width(column.id) ?? 0)),
        0,
    );
    return {
        tableRef: setTable,
        tableStyle: { tableLayout: "fixed", width: "100%", minWidth: `${fixedTotal}px` },
        colStyle: (id) => {
            const found = width(id);
            return found === undefined ? undefined : { width: `${found}px` };
        },
        width,
        handle: (id, label) =>
            columnOf(id)?.flex
                ? null
                : {
                      label,
                      onStart: (event) => start(event, id),
                      onStep: (delta) => step(id, delta),
                      onDoubleClick: () => fit(id),
                  },
        fit,
        reset,
        customized: Object.keys(stored).length > 0,
    };
}
