"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import type * as React from "react";

import { cn } from "../lib/cn";

type ModeOption = {
    value: string;
    label: string;
    icon?: React.ReactNode;
};

type ModeSwitchVariant = "segmented" | "folder";

const GROUP: Record<ModeSwitchVariant, string> = {
    segmented:
        "inline-grid h-10 auto-cols-fr grid-flow-col gap-1 rounded-lg border border-border bg-background p-1",
    folder: "flex h-9 items-stretch gap-0.5 px-2.5",
};

const ITEM: Record<ModeSwitchVariant, string> = {
    segmented:
        "justify-center rounded-md px-4 hover:bg-secondary data-checked:button-edge data-checked:bg-primary data-checked:text-primary-foreground data-checked:hover:bg-primary",
    folder: "-mb-px rounded-t-xl border border-b-0 border-transparent px-4.5 focus-visible:ring-inset data-checked:z-10 data-checked:border-raised-edge data-checked:bg-raised data-checked:text-foreground",
};

const ICON: Record<ModeSwitchVariant, string> = {
    segmented: "",
    folder: "group-data-checked/mode:text-primary",
};

function ModeSwitch({
    options,
    value,
    onValueChange,
    variant = "segmented",
    className,
    "aria-label": ariaLabel,
}: {
    options: ModeOption[];
    value: string;
    onValueChange: (value: string) => void;
    variant?: ModeSwitchVariant;
    className?: string;
    "aria-label"?: string;
}) {
    return (
        <RadioGroupPrimitive
            data-slot="mode-switch"
            data-variant={variant}
            aria-label={ariaLabel}
            value={value}
            onValueChange={(next) => onValueChange(String(next))}
            className={cn(GROUP[variant], className)}
        >
            {options.map((option) => (
                <RadioPrimitive.Root
                    key={option.value}
                    value={option.value}
                    className={cn(
                        "group/mode relative flex min-w-0 cursor-pointer items-center gap-2 text-base font-semibold whitespace-nowrap text-muted-foreground outline-none transition-colors duration-100 hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring motion-reduce:transition-none data-checked:cursor-default",
                        ITEM[variant],
                    )}
                >
                    {option.icon && (
                        <span
                            aria-hidden="true"
                            className={cn("flex shrink-0 [&_svg]:size-4", ICON[variant])}
                        >
                            {option.icon}
                        </span>
                    )}
                    {option.label}
                </RadioPrimitive.Root>
            ))}
        </RadioGroupPrimitive>
    );
}

export { type ModeOption, ModeSwitch, type ModeSwitchVariant };
