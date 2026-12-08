import type { ReactNode } from "react";

import { Button } from "./button";

const CLEAR_LABEL = "Clear filters";

function ClearFilters({
    shown,
    onClear,
    label = CLEAR_LABEL,
}: {
    shown: boolean;
    onClear: () => void;
    label?: string;
}) {
    return shown ? (
        <Button variant="ghost" onClick={onClear}>
            {label}
        </Button>
    ) : null;
}

function NoMatches({
    children,
    onClear,
    label = CLEAR_LABEL,
}: {
    children: ReactNode;
    onClear: () => void;
    label?: string;
}) {
    return (
        <div className="flex flex-wrap items-center gap-2">
            <p className="text-muted-foreground">{children}</p>
            <Button variant="outline" onClick={onClear}>
                {label}
            </Button>
        </div>
    );
}

function FilterCount({
    shown,
    total,
    noun,
    plural = `${noun}s`,
}: {
    shown: number | null | undefined;
    total: number | null | undefined;
    noun: string;
    plural?: string;
}) {
    if (shown == null || total == null) {
        return null;
    }
    return (
        <output
            data-slot="filter-count"
            className="text-sm whitespace-nowrap text-muted-foreground tabular-nums"
        >
            {`${shown.toLocaleString()} of ${total.toLocaleString()} ${total === 1 ? noun : plural}`}
        </output>
    );
}

export { ClearFilters, FilterCount, NoMatches };
