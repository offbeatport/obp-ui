"use client";

import { IconAlertCircle, IconAlertTriangle, IconCheck } from "@tabler/icons-react";
import type { ReactNode } from "react";

import { cn } from "../lib/cn";

type StepState = "on" | "off" | "done" | "warning" | "error";

const MARKER: Record<StepState, string> = {
    on: "border-primary bg-primary text-primary-foreground",
    off: "border-control-border bg-card text-muted-foreground",
    done: "border-success bg-success text-primary-foreground",
    warning: "border-warning bg-card text-warning",
    error: "border-destructive bg-card text-destructive",
};

const SUMMARY: Record<StepState, string> = {
    on: "text-foreground",
    off: "text-muted-foreground",
    done: "text-foreground",
    warning: "text-warning",
    error: "text-destructive",
};

function Stepper({ children, className }: { children: ReactNode; className?: string }) {
    return (
        <ol data-slot="stepper" className={cn("m-0 flex list-none flex-col p-0", className)}>
            {children}
        </ol>
    );
}

function marker(state: StepState, index: number): ReactNode {
    if (state === "done") {
        return <IconCheck aria-hidden="true" className="size-4" />;
    }
    if (state === "warning") {
        return <IconAlertTriangle aria-hidden="true" className="size-4" />;
    }
    if (state === "error") {
        return <IconAlertCircle aria-hidden="true" className="size-4" />;
    }
    return index;
}

function StepperItem({
    index,
    title,
    summary,
    state = "off",
    action,
    children,
    className,
}: {
    index: number;
    title: ReactNode;
    summary?: ReactNode;
    state?: StepState;
    action?: ReactNode;
    children?: ReactNode;
    className?: string;
}) {
    return (
        <li
            data-slot="stepper-item"
            data-state={state}
            className={cn("group/step relative flex gap-3.5 pb-8 last:pb-0", className)}
        >
            <span
                aria-hidden="true"
                className="absolute top-9 bottom-1 left-3.5 w-px -translate-x-1/2 bg-border group-last/step:hidden"
            />
            <span
                className={cn(
                    "relative flex size-7 shrink-0 items-center justify-center rounded-full border text-sm font-semibold tabular-nums",
                    MARKER[state],
                )}
            >
                {marker(state, index)}
            </span>
            <div className="flex min-w-0 flex-1 flex-col gap-4 pt-0.5">
                <div className="flex min-h-7 items-start gap-2">
                    <div className="flex min-w-0 flex-1 flex-col">
                        <span className="font-semibold">{title}</span>
                        {summary && (
                            <span className={cn("text-sm", SUMMARY[state])}>{summary}</span>
                        )}
                    </div>
                    {action}
                </div>
                {children}
            </div>
        </li>
    );
}

export { Stepper, StepperItem, type StepState };
