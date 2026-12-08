"use client";

import { Menu as MenuPrimitive } from "@base-ui/react/menu";
import { IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";
import { Fragment, type ReactNode, useEffect, useState } from "react";
import type { IconComponent } from "../icons";
import { cn } from "../lib/cn";
import { type ThemePref, getThemePref, onThemeChange, setThemePref } from "../lib/theme";
import { Link } from "../nav/link";
import {
    DropdownMenu,
    DropdownMenuContent,
    DropdownMenuItem,
    DropdownMenuSeparator,
    DropdownMenuTrigger,
} from "../primitives";

export type AccountMenuItem = {
    key?: string;
    kind?: "item" | "theme" | "note";
    icon?: ReactNode;
    label: ReactNode;
    href?: string;
    onSelect?: () => void;
    destructive?: boolean;
    disabled?: boolean;
    separatorBefore?: boolean;
};

export type AccountMenuProps = {
    trigger: ReactNode;
    header?: ReactNode;
    items: AccountMenuItem[];
    align?: "start" | "center" | "end";
    side?: "top" | "right" | "bottom" | "left";
    spacing?: "compact" | "comfortable";
    className?: string;
};

const THEME_PREFS: { value: ThemePref; label: string; Icon: IconComponent }[] = [
    { value: "light", label: "Light", Icon: IconSun },
    { value: "dark", label: "Dark", Icon: IconMoon },
    { value: "system", label: "System", Icon: IconDeviceDesktop },
];

function isThemePref(value: unknown): value is ThemePref {
    return value === "light" || value === "dark" || value === "system";
}

function ThemeRow({
    icon,
    label,
    className,
}: { icon?: ReactNode; label: ReactNode; className?: string }) {
    const [pref, setPref] = useState<ThemePref>(getThemePref);
    useEffect(() => onThemeChange(() => setPref(getThemePref())), []);
    return (
        <div
            className={cn(
                "flex items-center gap-2 px-2 py-0 text-base [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4 [&_svg:not([class*='text-'])]:text-muted-foreground",
                className,
            )}
        >
            {icon}
            <span className="flex-1">{label}</span>
            <MenuPrimitive.RadioGroup
                value={pref}
                onValueChange={(value) => {
                    if (isThemePref(value)) setThemePref(value);
                }}
                aria-label="Theme"
                className="flex gap-0.5 rounded-md border border-border bg-tabs-background p-0.5"
            >
                {THEME_PREFS.map((option) => (
                    <MenuPrimitive.RadioItem
                        key={option.value}
                        value={option.value}
                        closeOnClick={false}
                        aria-label={option.label}
                        title={option.label}
                        className="grid size-7 cursor-default place-items-center rounded-sm text-muted-foreground outline-hidden select-none data-highlighted:text-foreground data-checked:bg-tabs-active data-checked:text-accent-foreground"
                    >
                        <option.Icon className="size-4 text-current" />
                    </MenuPrimitive.RadioItem>
                ))}
            </MenuPrimitive.RadioGroup>
        </div>
    );
}

export function AccountMenuHeader({
    avatar,
    name,
    badge,
    detail,
}: {
    avatar?: ReactNode;
    name: ReactNode;
    badge?: ReactNode;
    detail?: ReactNode;
}) {
    return (
        <div data-slot="account-menu-header" className="flex items-center gap-2.5 px-2 py-1.5">
            {avatar}
            <div className="flex min-w-0 flex-1 flex-col">
                <span className="flex min-w-0 items-center gap-2">
                    <span className="truncate font-semibold">{name}</span>
                    {badge}
                </span>
                {detail && <span className="truncate text-sm text-muted-foreground">{detail}</span>}
            </div>
        </div>
    );
}

export function AccountMenu({
    trigger,
    header,
    items,
    align = "start",
    side = "top",
    spacing = "compact",
    className,
}: AccountMenuProps) {
    const rows = items.map((item, i) => ({ item, key: item.key ?? item.href ?? `item-${i}` }));
    const comfortable = spacing === "comfortable";
    const rowClass = comfortable ? "gap-2.5 px-3 py-2" : undefined;
    return (
        <DropdownMenu>
            <DropdownMenuTrigger asChild>{trigger}</DropdownMenuTrigger>
            <DropdownMenuContent
                align={align}
                side={side}
                className={cn(
                    "w-[max(15rem,var(--anchor-width))]",
                    comfortable && "p-1.5",
                    className,
                )}
            >
                {header && (
                    <>
                        <div className={comfortable ? "px-1" : undefined}>{header}</div>
                        <DropdownMenuSeparator className={comfortable ? "my-1.5" : undefined} />
                    </>
                )}
                {rows.map(({ item, key }) => {
                    const cls = cn(
                        rowClass,
                        item.destructive &&
                            "text-destructive focus:bg-destructive-soft focus:text-destructive",
                    );
                    return (
                        <Fragment key={key}>
                            {item.separatorBefore && (
                                <DropdownMenuSeparator
                                    className={comfortable ? "my-1.5" : undefined}
                                />
                            )}
                            {item.kind === "note" ? (
                                <div
                                    data-slot="account-menu-note"
                                    className={cn(
                                        "flex items-center gap-2 px-2 py-1.5 text-sm text-muted-foreground [&_svg]:size-4 [&_svg]:shrink-0",
                                        rowClass,
                                    )}
                                >
                                    {item.icon}
                                    {item.label}
                                </div>
                            ) : item.kind === "theme" ? (
                                <ThemeRow
                                    icon={item.icon}
                                    label={item.label}
                                    className={cn(cls, comfortable && "py-1")}
                                />
                            ) : item.href ? (
                                <DropdownMenuItem asChild disabled={item.disabled} className={cls}>
                                    <Link href={item.href}>
                                        {item.icon}
                                        {item.label}
                                    </Link>
                                </DropdownMenuItem>
                            ) : (
                                <DropdownMenuItem
                                    onSelect={item.onSelect}
                                    disabled={item.disabled}
                                    className={cls}
                                >
                                    {item.icon}
                                    {item.label}
                                </DropdownMenuItem>
                            )}
                        </Fragment>
                    );
                })}
            </DropdownMenuContent>
        </DropdownMenu>
    );
}
