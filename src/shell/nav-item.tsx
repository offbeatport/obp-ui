"use client";

import { IconLock } from "@tabler/icons-react";
import type { ReactNode } from "react";
import type { IconComponent } from "../icons";
import { cn } from "../lib/cn";
import { Link } from "../nav/link";
import { useIsActive } from "../nav/ui-provider";
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip";
import { railFade, useRailCollapsed } from "./rail-context";

export type NavItemProps = {
    icon: IconComponent;
    label: ReactNode;
    href?: string;
    active?: boolean;
    locked?: boolean;
    count?: number;
    collapsed?: boolean;
    tint?: boolean;
    iconStyle?: "tile" | "plain";
    onClick?: () => void;
    title?: string;
    ariaLabel?: string;
    expanded?: boolean;
    className?: string;
};

const MOST_COUNTED = 99;

export function NavItem({
    icon: Icon,
    label,
    href,
    active,
    locked,
    count,
    collapsed: collapsedProp,
    tint,
    iconStyle = "tile",
    onClick,
    title,
    ariaLabel,
    expanded,
    className,
}: NavItemProps) {
    const railCollapsed = useRailCollapsed();
    const collapsed = collapsedProp ?? railCollapsed;
    const autoActive = useIsActive(href ?? "");
    const isActive = active ?? autoActive;
    const counted = count !== undefined && count > 0;
    const shownCount = counted && count > MOST_COUNTED ? `${MOST_COUNTED}+` : count;

    const inner = (
        <>
            <span
                className={cn(
                    "relative grid flex-none place-items-center",
                    iconStyle === "tile" ? "size-8 rounded-md bg-accent text-primary" : "size-5",
                    tint && "newco-ic",
                )}
            >
                <Icon className="size-4" />
                {collapsed && counted && (
                    <span
                        aria-hidden="true"
                        className="absolute -top-0.5 -right-0.5 size-2 rounded-full bg-primary ring-2 ring-background"
                    />
                )}
            </span>
            <span className={cn("min-w-0 flex-1 truncate", railFade(collapsed))}>{label}</span>
            {!collapsed && counted && (
                <span className="flex-none text-sm font-medium text-primary tabular-nums">
                    {shownCount}
                </span>
            )}
            {!collapsed && locked && <IconLock className="size-3.5 flex-none text-faint" />}
        </>
    );
    const cls = cn(
        "group mb-1 flex w-full items-center gap-2.5 overflow-hidden rounded-sm py-2 text-left text-base font-semibold transition",
        iconStyle === "plain" ? "px-3 py-1.5" : "px-1.5",
        isActive && "bg-nav-active text-accent-foreground",
        !locked && !isActive && "text-muted-foreground hover:bg-secondary hover:text-foreground",
        locked && "cursor-default text-muted-foreground opacity-40",
        tint && "nav-newco mb-1.5",
        className,
    );
    const item = href ? (
        <Link
            href={href}
            title={collapsed ? undefined : title}
            aria-label={ariaLabel}
            className={cls}
        >
            {inner}
        </Link>
    ) : (
        <button
            type="button"
            onClick={onClick}
            disabled={locked}
            aria-disabled={locked}
            aria-label={ariaLabel}
            aria-expanded={expanded}
            title={collapsed ? undefined : title}
            className={cls}
        >
            {inner}
        </button>
    );
    if (!collapsed) {
        return item;
    }
    return (
        <Tooltip>
            <TooltipTrigger asChild>{item}</TooltipTrigger>
            <TooltipContent side="right" sideOffset={12}>
                {title ?? label}
            </TooltipContent>
        </Tooltip>
    );
}
