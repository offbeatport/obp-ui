"use client";

import { IconDeviceDesktop, IconMoon, IconSun } from "@tabler/icons-react";
import { useEffect, useState } from "react";
import type { IconComponent } from "./icons";
import { cn } from "./lib/cn";
import { type ThemePref, getThemePref, onThemeChange, setThemePref } from "./lib/theme";

const MODES: { value: ThemePref; label: string; Icon: IconComponent }[] = [
    { value: "system", label: "System theme", Icon: IconDeviceDesktop },
    { value: "light", label: "Light theme", Icon: IconSun },
    { value: "dark", label: "Dark theme", Icon: IconMoon },
];

export function ThemeSwitch({ className }: { className?: string }) {
    const [pref, setPref] = useState<ThemePref>("system");
    useEffect(() => {
        setPref(getThemePref());
        return onThemeChange(() => setPref(getThemePref()));
    }, []);
    return (
        <fieldset
            aria-label="Theme"
            className={cn(
                "inline-flex gap-0.5 rounded-md border border-border bg-tabs-background p-0.5",
                className,
            )}
        >
            {MODES.map(({ value, label, Icon }) => (
                <button
                    key={value}
                    type="button"
                    aria-label={label}
                    title={label}
                    aria-pressed={pref === value}
                    onClick={() => setThemePref(value)}
                    className="grid size-7 place-items-center rounded-sm text-muted-foreground outline-hidden hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background aria-pressed:bg-tabs-active aria-pressed:text-accent-foreground"
                >
                    <Icon className="size-4" />
                </button>
            ))}
        </fieldset>
    );
}
