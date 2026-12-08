import type * as React from "react";

import { cn } from "../lib/cn";
import { Button } from "./button";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

const REVEAL = cn(
    "opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100",
    "has-data-popup-open:opacity-100 [@media(hover:none)]:opacity-100",
);

function RowActions({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="row-actions"
            className={cn("flex shrink-0 items-center gap-0.5", REVEAL, className)}
            {...props}
        />
    );
}

type RowActionProps = Omit<React.ComponentProps<typeof Button>, "children" | "size" | "variant"> & {
    label: string;
    icon: React.ReactNode;
    blocked?: string | null;
    destructive?: boolean;
};

function RowAction({
    label,
    icon,
    blocked,
    destructive,
    className,
    onClick,
    ...props
}: RowActionProps) {
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <Button
                    variant="ghost"
                    size="icon-sm"
                    aria-label={label}
                    aria-disabled={blocked ? true : undefined}
                    onClick={blocked ? (event) => event.preventDefault() : onClick}
                    className={cn(
                        "text-muted-foreground hover:text-foreground",
                        destructive && !blocked && "hover:text-destructive",
                        blocked && "cursor-not-allowed opacity-50 hover:bg-transparent",
                        className,
                    )}
                    {...props}
                >
                    {icon}
                </Button>
            </TooltipTrigger>
            <TooltipContent className="max-w-xs whitespace-normal">
                {blocked ? `${label}: ${blocked}` : label}
            </TooltipContent>
        </Tooltip>
    );
}

export { RowAction, type RowActionProps, RowActions };
