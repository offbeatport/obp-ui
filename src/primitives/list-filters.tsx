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

export { ClearFilters, NoMatches };
