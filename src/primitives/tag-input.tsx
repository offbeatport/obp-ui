"use client";

import { cn } from "../lib/cn";
import { ChipInput, type ChipInputProps } from "./chip-input";

const TAG_TONES = [
    "text-syntax-property",
    "text-syntax-function",
    "text-syntax-string",
    "text-syntax-number",
    "text-syntax-keyword",
];

function tagKey(tag: string): string | null {
    const colon = tag.indexOf(":");
    return colon > 0 ? tag.slice(0, colon) : null;
}

function tagTone(tag: string): string {
    let hash = 0;
    for (const char of (tagKey(tag) ?? tag).toLowerCase()) {
        hash = (hash * 31 + char.charCodeAt(0)) >>> 0;
    }
    return TAG_TONES[hash % TAG_TONES.length] ?? "text-muted-foreground";
}

function normalTag(tag: string): string {
    const text = tag.split(/\s+/).filter(Boolean).join(" ");
    const colon = text.indexOf(":");
    if (colon < 0) {
        return text;
    }
    return `${text.slice(0, colon).trim().toLowerCase()}:${text.slice(colon + 1).trim()}`;
}

function TagChip({ tag, className }: { tag: string; className?: string }) {
    const key = tagKey(tag);
    const value = key === null ? tag : tag.slice(key.length + 1);
    return (
        <span data-slot="tag" className={cn("flex min-w-0 items-center gap-1.5", className)}>
            <span
                aria-hidden="true"
                className={cn("size-2 shrink-0 rounded-full bg-current", tagTone(tag))}
            />
            <span className="truncate">
                {key !== null && <span className="text-muted-foreground">{`${key}:`}</span>}
                {value}
            </span>
        </span>
    );
}

type TagInputProps = Omit<ChipInputProps, "renderChip" | "normalize">;

function TagInput({
    placeholder = "Add a tag",
    removeLabel = (tag) => `Remove tag ${tag}`,
    ...props
}: TagInputProps) {
    return (
        <ChipInput
            {...props}
            placeholder={placeholder}
            removeLabel={removeLabel}
            normalize={normalTag}
            renderChip={(tag) => <TagChip tag={tag} />}
        />
    );
}

export { TagChip, TagInput, normalTag, type TagInputProps };
