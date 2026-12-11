"use client";

import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip";

export type SegTab = {
    key: string;
    label: string;
    icon?: ReactNode;
    badge?: string | number;
    tip?: ReactNode;
};

function withTip(tip: ReactNode, key: string, button: ReactNode) {
    if (!tip) {
        return button;
    }
    return (
        <Tooltip key={key}>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent className="max-w-xs whitespace-normal">{tip}</TooltipContent>
        </Tooltip>
    );
}

export function SegmentedTabs({
    tabs,
    active,
    onSelect,
    size = "default",
    fill = false,
}: {
    tabs: SegTab[];
    active: string;
    onSelect: (key: string) => void;
    size?: "default" | "sm";
    fill?: boolean;
}) {
    return (
        <div
            className={cn(
                "flex-nowrap items-center gap-0.5 rounded-none border border-border bg-tabs-background p-0.5",
                fill ? "flex w-full" : "inline-flex",
            )}
        >
            {tabs.map((t) => {
                const on = t.key === active;
                return withTip(
                    t.tip,
                    t.key,
                    <button
                        key={t.key}
                        type="button"
                        aria-pressed={on}
                        onClick={() => onSelect(t.key)}
                        className={cn(
                            "inline-flex items-center gap-1.5 whitespace-nowrap rounded-none border text-base font-medium outline-none focus-visible:ring-2 focus-visible:ring-ring",
                            size === "sm" ? "h-7 px-2.5" : "h-7.5 px-3",
                            fill && "flex-1 justify-center",
                            on
                                ? "border-transparent bg-tabs-active text-accent-foreground"
                                : "border-transparent text-muted-foreground hover:text-foreground",
                        )}
                    >
                        {t.icon && (
                            <span aria-hidden="true" className="flex shrink-0 [&_svg]:size-4">
                                {t.icon}
                            </span>
                        )}
                        {t.label}
                        {t.badge != null && (
                            <span className="font-mono text-sm text-approval tabular-nums">
                                {t.badge}
                            </span>
                        )}
                    </button>,
                );
            })}
        </div>
    );
}
