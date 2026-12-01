"use client";

import { cn } from "../lib/cn";
import type { MarkdownHeading } from "./markdown-outline";

const DEPTH_PADDING = ["pl-3", "pl-6", "pl-9", "pl-12", "pl-15", "pl-18"];

function currentHeading(headings: readonly MarkdownHeading[], topLine: number | undefined) {
    if (topLine === undefined) return undefined;
    let found: MarkdownHeading | undefined;
    for (const heading of headings) {
        if (heading.line <= topLine) found = heading;
    }
    return found;
}

function MarkdownContents({
    headings,
    topLine,
    onSelect,
    title = "Outline",
    label = "Outline",
    className,
}: {
    headings: readonly MarkdownHeading[];
    topLine?: number;
    onSelect: (heading: MarkdownHeading) => void;
    title?: string | null;
    label?: string;
    className?: string;
}) {
    const top = Math.min(...headings.map((heading) => heading.level));
    const current = currentHeading(headings, topLine);
    return (
        <nav
            data-slot="markdown-contents"
            aria-label={label}
            className={cn("flex min-h-0 flex-col gap-2", className)}
        >
            {title && <p className="text-sm text-muted-foreground">{title}</p>}
            <ul className="flex min-h-0 flex-col overflow-y-auto border-l">
                {headings.map((heading) => {
                    const on = heading === current;
                    return (
                        <li key={heading.line} className="flex">
                            <button
                                type="button"
                                aria-current={on ? "location" : undefined}
                                title={heading.title}
                                onClick={() => onSelect(heading)}
                                className={cn(
                                    "-ml-px flex min-h-8 min-w-0 flex-1 items-center border-l-2 py-1 pr-2 text-left text-base outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-inset",
                                    DEPTH_PADDING[heading.level - top] ?? DEPTH_PADDING[0],
                                    on
                                        ? "border-primary font-medium text-foreground"
                                        : "border-transparent text-muted-foreground hover:text-foreground",
                                )}
                            >
                                <span className="truncate">{heading.title}</span>
                            </button>
                        </li>
                    );
                })}
            </ul>
        </nav>
    );
}

export { MarkdownContents };
