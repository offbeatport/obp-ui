import type * as React from "react";

import { cn } from "../lib/cn";

const REVEAL =
    "animate-[skeleton-in_150ms_ease-out_300ms_both,skeleton-pulse_2s_ease-in-out_450ms_infinite] motion-reduce:animate-[skeleton-in_0s_300ms_both]";

function Skeleton({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="skeleton"
            aria-hidden="true"
            className={cn("rounded-md bg-muted", REVEAL, className)}
            {...props}
        />
    );
}

type BusyProps = React.ComponentProps<"div"> & {
    label: string;
};

function Busy({ label, className, children, ...props }: BusyProps) {
    return (
        <div data-slot="busy" aria-busy="true" className={className} {...props}>
            <output className="sr-only">{label}</output>
            {children}
        </div>
    );
}

export { Busy, Skeleton };
export type { BusyProps };
