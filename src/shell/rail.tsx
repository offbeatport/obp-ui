"use client";

import {
    IconChevronLeft,
    IconLayoutSidebarLeftCollapse,
    IconLayoutSidebarLeftExpand,
} from "@tabler/icons-react";
import type { ReactNode } from "react";
import { cn } from "../lib/cn";
import { Link } from "../nav/link";
import { useNav } from "../nav/ui-provider";
import { Tooltip, TooltipContent, TooltipTrigger } from "../primitives/tooltip";
import { railFade, useRail } from "./rail-context";

export type RailProps = {
    brand?: ReactNode;
    brandCollapsed?: ReactNode;
    brandHref?: string;
    brandLabel?: string;
    brandAside?: ReactNode;
    brandAsideAt?: "brand" | "end";
    footer?: ReactNode;
    children?: ReactNode;
    collapsed?: boolean;
    onToggle?: () => void;
    toggleIcon?: "chevron" | "panel";
    togglePlacement?: "edge" | "header";
    expandLabel?: string;
    collapseLabel?: string;
    className?: string;
    bodyClassName?: string;
    footerClassName?: string;
};

export function Rail({
    brand,
    brandCollapsed,
    brandHref,
    brandLabel,
    brandAside,
    brandAsideAt = "brand",
    footer,
    children,
    collapsed: collapsedProp,
    onToggle,
    toggleIcon = "chevron",
    togglePlacement = "edge",
    expandLabel = "Expand sidebar",
    collapseLabel = "Collapse sidebar",
    className,
    bodyClassName,
    footerClassName,
}: RailProps) {
    const rail = useRail();
    const { paths } = useNav();
    const collapsed = collapsedProp ?? rail.collapsed;
    const toggle = onToggle ?? rail.toggle;

    const glyph = (size: string) =>
        toggleIcon === "panel" ? (
            collapsed ? (
                <IconLayoutSidebarLeftExpand className={size} />
            ) : (
                <IconLayoutSidebarLeftCollapse className={size} />
            )
        ) : (
            <IconChevronLeft
                className={cn(size, "transition-transform", collapsed && "rotate-180")}
            />
        );
    const label = collapsed ? expandLabel : collapseLabel;
    const brandLink =
        brand === undefined ? null : (
            <Link
                href={brandHref ?? paths.home()}
                aria-label={brandLabel}
                className={cn(
                    "flex items-center",
                    togglePlacement === "edge" && "px-4 pb-3.5 pt-5",
                    collapsed && "justify-center px-0",
                )}
            >
                {collapsed ? (brandCollapsed ?? brand) : brand}
            </Link>
        );
    const headerBrand =
        brand === undefined ? null : (
            <Link
                href={brandHref ?? paths.home()}
                aria-label={brandLabel}
                aria-hidden={collapsed || undefined}
                tabIndex={collapsed ? -1 : undefined}
                className={cn(
                    "flex min-w-0 items-center overflow-hidden whitespace-nowrap",
                    collapsed && "pointer-events-none",
                )}
            >
                <span className={railFade(collapsed)}>{brand}</span>
            </Link>
        );
    const aside =
        brandAside === undefined || collapsed ? null : (
            <span
                className={cn(
                    "flex-none",
                    brandAsideAt === "end" && "ml-auto mr-1",
                    railFade(collapsed),
                )}
            >
                {brandAside}
            </span>
        );

    return (
        <aside className={cn("relative flex flex-col border-r bg-background", className)}>
            {togglePlacement === "edge" && (
                <button
                    type="button"
                    onClick={toggle}
                    aria-label={label}
                    className="absolute -right-3 top-5 z-10 grid size-6 place-items-center rounded-full border bg-card text-foreground shadow-e2 transition-transform hover:bg-primary hover:text-primary-foreground"
                >
                    {glyph("size-3.5")}
                </button>
            )}

            {togglePlacement === "edge" ? (
                aside ? (
                    <div className="flex items-center gap-2">
                        {brandLink}
                        {aside}
                    </div>
                ) : (
                    brandLink
                )
            ) : (
                <div className="flex items-center px-4 pb-3.5 pt-5">
                    <div className="flex min-w-0 flex-1 items-center gap-2">
                        {headerBrand}
                        {aside}
                    </div>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <button
                                type="button"
                                onClick={toggle}
                                aria-label={label}
                                className="group/toggle grid size-7 flex-none place-items-center rounded-md text-muted-foreground outline-none hover:bg-secondary hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                            >
                                {collapsed && brandCollapsed !== undefined ? (
                                    <>
                                        <span className="col-start-1 row-start-1 grid place-items-center transition-opacity duration-150 group-hover/toggle:opacity-0 group-focus-visible/toggle:opacity-0 motion-reduce:transition-none">
                                            {brandCollapsed}
                                        </span>
                                        <span className="col-start-1 row-start-1 opacity-0 transition-opacity duration-150 group-hover/toggle:opacity-100 group-focus-visible/toggle:opacity-100 motion-reduce:transition-none">
                                            {glyph("size-4.5")}
                                        </span>
                                    </>
                                ) : (
                                    glyph("size-4.5")
                                )}
                            </button>
                        </TooltipTrigger>
                        <TooltipContent side={collapsed ? "right" : "bottom"}>
                            {label}
                        </TooltipContent>
                    </Tooltip>
                </div>
            )}

            <div className={cn("min-h-0 flex-1 overflow-y-auto px-2 pb-4 pt-2", bodyClassName)}>
                {children}
            </div>

            {footer !== undefined && <div className={cn("p-2", footerClassName)}>{footer}</div>}
        </aside>
    );
}
