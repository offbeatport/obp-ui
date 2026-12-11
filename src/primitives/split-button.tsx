"use client";

import { IconChevronDown } from "@tabler/icons-react";
import type { ReactNode } from "react";

import { cn } from "../lib/cn";
import { Button } from "./button";
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from "./dropdown-menu";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

type SplitButtonProps = {
    children: ReactNode;
    menu: ReactNode;
    menuLabel: string;
    onClick: () => void;
    variant?: "default" | "outline" | "secondary";
    size?: "default" | "sm";
    disabled?: boolean;
    tip?: ReactNode;
    className?: string;
};

function SplitButton({
    children,
    menu,
    menuLabel,
    onClick,
    variant = "outline",
    size = "default",
    disabled = false,
    tip,
    className,
}: SplitButtonProps) {
    const action = (
        <Button
            variant={variant}
            size={size}
            disabled={disabled}
            onMouseDown={(event) => event.preventDefault()}
            onClick={onClick}
            className="rounded-r-none"
        >
            {children}
        </Button>
    );
    return (
        <div data-slot="split-button" className={cn("inline-flex shrink-0", className)}>
            {tip ? (
                <Tooltip>
                    <TooltipTrigger asChild>{action}</TooltipTrigger>
                    <TooltipContent>{tip}</TooltipContent>
                </Tooltip>
            ) : (
                action
            )}
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button
                        variant={variant}
                        size={size === "sm" ? "icon-sm" : "icon"}
                        aria-label={menuLabel}
                        className={cn(
                            "-ml-px rounded-l-none",
                            size === "sm" ? "w-6" : "w-7",
                            variant !== "outline" && "border-l border-l-primary-foreground/25",
                        )}
                    >
                        <IconChevronDown />
                    </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="end" className="min-w-56">
                    {menu}
                </DropdownMenuContent>
            </DropdownMenu>
        </div>
    );
}

export { SplitButton, type SplitButtonProps };
