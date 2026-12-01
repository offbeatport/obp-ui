"use client";

import { Radio as RadioPrimitive } from "@base-ui/react/radio";
import { RadioGroup as RadioGroupPrimitive } from "@base-ui/react/radio-group";
import { IconCheck } from "@tabler/icons-react";
import type * as React from "react";

import type { StringClassName } from "../lib/base-ui-compat";
import { cn } from "../lib/cn";

type RadioCardsProps = StringClassName<Omit<RadioGroupPrimitive.Props, "render">>;

function RadioCards({ className, ...props }: RadioCardsProps) {
    return (
        <RadioGroupPrimitive
            data-slot="radio-cards"
            className={cn("grid gap-2 sm:grid-cols-2", className)}
            {...props}
        />
    );
}

type RadioCardProps = StringClassName<Omit<RadioPrimitive.Root.Props, "render" | "title">> & {
    icon?: React.ReactNode;
    title: React.ReactNode;
    badge?: React.ReactNode;
    description?: React.ReactNode;
    children?: React.ReactNode;
};

function RadioCard({
    className,
    icon,
    title,
    badge,
    description,
    children,
    ...props
}: RadioCardProps) {
    return (
        <RadioPrimitive.Root
            data-slot="radio-card"
            className={cn(
                "group/card relative flex min-w-0 flex-col gap-2 rounded-lg border bg-card p-3 text-left outline-none hover:bg-secondary focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background data-checked:border-primary data-checked:bg-accent data-checked:hover:bg-accent data-disabled:cursor-not-allowed data-disabled:opacity-50 data-disabled:hover:bg-card aria-invalid:border-destructive",
                className,
            )}
            {...props}
        >
            <span className="flex min-w-0 items-start gap-3">
                {icon && (
                    <span className="flex size-8 shrink-0 items-center justify-center rounded-md border bg-card text-muted-foreground group-data-checked/card:border-primary group-data-checked/card:text-primary [&_svg]:size-4">
                        {icon}
                    </span>
                )}
                <span className="flex min-w-0 flex-1 flex-col gap-0.5">
                    <span className="flex min-w-0 flex-wrap items-center gap-x-2 gap-y-1">
                        <span className="font-medium">{title}</span>
                        {badge}
                    </span>
                    {description && (
                        <span className="text-sm text-muted-foreground">{description}</span>
                    )}
                </span>
                <span
                    aria-hidden="true"
                    className="flex size-4 shrink-0 items-center justify-center rounded-full border border-muted-foreground group-data-checked/card:border-primary group-data-checked/card:bg-primary group-data-checked/card:text-primary-foreground"
                >
                    <RadioPrimitive.Indicator className="flex items-center justify-center">
                        <IconCheck className="size-3" stroke={3} />
                    </RadioPrimitive.Indicator>
                </span>
            </span>
            {children && (
                <span className={cn("flex min-w-0 flex-col gap-1 text-sm", icon && "pl-11")}>
                    {children}
                </span>
            )}
        </RadioPrimitive.Root>
    );
}

export { RadioCard, RadioCards };
