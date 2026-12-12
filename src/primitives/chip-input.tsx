"use client";

import { IconX } from "@tabler/icons-react";
import {
    type ChangeEvent,
    type ClipboardEvent,
    type KeyboardEvent,
    type MouseEvent,
    type ReactNode,
    useId,
    useRef,
    useState,
} from "react";

import { cn } from "../lib/cn";

const SEPARATOR = /[,\n]/;

function splitChips(text: string): string[] {
    return text
        .split(SEPARATOR)
        .map((chip) => chip.trim())
        .filter(Boolean);
}

const SHOWN_SUGGESTIONS = 8;

function withChips(value: string[], added: string[], max: number): string[] {
    const next = [...value];
    const seen = new Set(value.map((chip) => chip.toLowerCase()));
    for (const chip of added) {
        if (chip && !seen.has(chip.toLowerCase()) && next.length < max) {
            next.push(chip);
            seen.add(chip.toLowerCase());
        }
    }
    return next;
}

function matching(suggestions: readonly string[], value: string[], draft: string): string[] {
    const taken = new Set(value.map((chip) => chip.toLowerCase()));
    const needle = draft.trim().toLowerCase();
    return suggestions
        .filter((item) => !taken.has(item.toLowerCase()) && item.toLowerCase().includes(needle))
        .slice(0, SHOWN_SUGGESTIONS);
}

function same(chip: string): string {
    return chip;
}

type ChipInputProps = {
    id?: string;
    value: string[];
    onValueChange: (value: string[]) => void;
    placeholder?: string;
    disabled?: boolean;
    invalid?: boolean;
    className?: string;
    removeLabel?: (chip: string) => string;
    suggestions?: readonly string[];
    renderChip?: (chip: string) => ReactNode;
    normalize?: (chip: string) => string;
    max?: number;
    "aria-label"?: string;
    "aria-labelledby"?: string;
    "aria-describedby"?: string;
};

function ChipInput({
    id,
    value,
    onValueChange,
    placeholder,
    disabled = false,
    invalid = false,
    className,
    removeLabel = (chip) => `Remove ${chip}`,
    suggestions,
    renderChip,
    normalize = same,
    max = Number.POSITIVE_INFINITY,
    "aria-label": ariaLabel,
    "aria-labelledby": ariaLabelledBy,
    "aria-describedby": ariaDescribedBy,
}: ChipInputProps) {
    const [draft, setDraft] = useState("");
    const [open, setOpen] = useState(false);
    const [active, setActive] = useState(-1);
    const listId = useId();
    const input = useRef<HTMLInputElement>(null);
    const removers = useRef<(HTMLButtonElement | null)[]>([]);
    const offered = suggestions && value.length < max ? matching(suggestions, value, draft) : [];
    const showing = open && offered.length > 0;
    const add = (chips: string[]) => {
        const next = withChips(value, chips.map(normalize), max);
        if (next.length !== value.length) {
            onValueChange(next);
        }
    };
    const pick = (chip: string) => {
        add([chip]);
        setDraft("");
        setActive(-1);
    };
    const commit = () => {
        const chips = splitChips(draft);
        setDraft("");
        add(chips);
    };
    const focusChip = (index: number) => {
        if (index >= value.length || index < 0) {
            input.current?.focus();
            return;
        }
        removers.current[index]?.focus();
    };
    const remove = (index: number, refocus: boolean) => {
        onValueChange(value.filter((_, at) => at !== index));
        if (refocus) {
            window.requestAnimationFrame(() =>
                index < value.length - 1 ? focusChip(index) : input.current?.focus(),
            );
        }
    };
    const typed = (event: ChangeEvent<HTMLInputElement>) => {
        const text = event.target.value;
        setOpen(true);
        setActive(-1);
        if (!SEPARATOR.test(text)) {
            setDraft(text);
            return;
        }
        const parts = text.split(SEPARATOR);
        const rest = parts.pop() ?? "";
        add(splitChips(parts.join(",")));
        setDraft(rest.trimStart());
    };
    const pasted = (event: ClipboardEvent<HTMLInputElement>) => {
        const text = event.clipboardData.getData("text");
        if (!SEPARATOR.test(text)) {
            return;
        }
        event.preventDefault();
        setDraft("");
        add(splitChips(`${draft},${text}`));
    };
    const keyed = (event: KeyboardEvent<HTMLInputElement>) => {
        if (event.nativeEvent.isComposing) {
            return;
        }
        if ((event.key === "ArrowDown" || event.key === "ArrowUp") && offered.length > 0) {
            event.preventDefault();
            setOpen(true);
            const step = event.key === "ArrowDown" ? 1 : -1;
            setActive((at) => (at + step + offered.length) % offered.length);
            return;
        }
        const chosen = showing ? offered[active] : undefined;
        if (event.key === "Enter" && chosen !== undefined) {
            event.preventDefault();
            pick(chosen);
            return;
        }
        if (event.key === "Escape" && showing) {
            event.preventDefault();
            setOpen(false);
            return;
        }
        if ((event.key === "Enter" || event.key === ",") && draft.trim()) {
            event.preventDefault();
            commit();
            return;
        }
        if (event.key === ",") {
            event.preventDefault();
            return;
        }
        const atStart = event.currentTarget.selectionStart === 0;
        const nothingSelected = event.currentTarget.selectionEnd === 0;
        if (event.key === "Backspace" && draft === "" && value.length > 0) {
            event.preventDefault();
            remove(value.length - 1, false);
            return;
        }
        if (event.key === "ArrowLeft" && atStart && nothingSelected && value.length > 0) {
            event.preventDefault();
            focusChip(value.length - 1);
        }
    };
    const chipKeyed = (event: KeyboardEvent<HTMLButtonElement>, index: number) => {
        if (event.key === "ArrowLeft") {
            event.preventDefault();
            focusChip(Math.max(0, index - 1));
        } else if (event.key === "ArrowRight") {
            event.preventDefault();
            focusChip(index + 1);
        } else if (event.key === "Backspace" || event.key === "Delete") {
            event.preventDefault();
            remove(index, true);
        } else if (event.key === "Escape" || event.key === "End") {
            event.preventDefault();
            input.current?.focus();
        }
    };
    const pressed = (event: MouseEvent<HTMLDivElement>) => {
        if (event.target === event.currentTarget && !disabled) {
            event.preventDefault();
            input.current?.focus();
        }
    };
    return (
        <div className="relative w-full">
            <div
                data-slot="chip-input"
                data-invalid={invalid || undefined}
                data-disabled={disabled || undefined}
                onMouseDown={pressed}
                className={cn(
                    "flex min-h-8 w-full cursor-text flex-wrap items-center gap-1 overflow-y-auto rounded-md border border-input bg-input-background px-1 py-[3px]",
                    "focus-within:border-ring focus-within:ring-1 focus-within:ring-ring",
                    "data-invalid:border-destructive data-invalid:ring-destructive",
                    "data-disabled:cursor-not-allowed data-disabled:opacity-50",
                    className,
                )}
            >
                {value.map((chip, index) => (
                    <span
                        key={chip}
                        data-slot="chip"
                        className="inline-flex h-6 max-w-full min-w-0 items-center gap-0.5 rounded-md border bg-secondary pr-0.5 pl-1.5 text-base text-secondary-foreground"
                    >
                        {renderChip ? renderChip(chip) : <span className="truncate">{chip}</span>}
                        <button
                            ref={(node) => {
                                removers.current[index] = node;
                            }}
                            type="button"
                            tabIndex={-1}
                            disabled={disabled}
                            aria-label={removeLabel(chip)}
                            onClick={() => remove(index, false)}
                            onKeyDown={(event) => chipKeyed(event, index)}
                            className="flex size-5 shrink-0 items-center justify-center rounded-sm text-muted-foreground outline-none hover:bg-background hover:text-foreground focus-visible:ring-2 focus-visible:ring-ring"
                        >
                            <IconX aria-hidden="true" className="size-3.5" />
                        </button>
                    </span>
                ))}
                <input
                    ref={input}
                    id={id}
                    value={draft}
                    disabled={disabled}
                    placeholder={value.length === 0 ? placeholder : undefined}
                    aria-label={ariaLabel}
                    aria-labelledby={ariaLabelledBy}
                    aria-describedby={ariaDescribedBy}
                    aria-invalid={invalid || undefined}
                    enterKeyHint="enter"
                    autoComplete="off"
                    onChange={typed}
                    onPaste={pasted}
                    onKeyDown={keyed}
                    onFocus={() => setOpen(true)}
                    onBlur={() => {
                        commit();
                        setOpen(false);
                        setActive(-1);
                    }}
                    className="h-6 min-w-24 flex-1 bg-transparent px-1.5 text-lg outline-none placeholder:text-faint disabled:cursor-not-allowed md:text-base"
                />
            </div>
            {showing && (
                <div
                    id={listId}
                    className="absolute inset-x-0 top-full z-50 mt-1 flex max-h-60 flex-col overflow-y-auto rounded-lg border border-border bg-popover p-1 text-popover-foreground shadow-e2"
                >
                    {offered.map((chip, index) => (
                        <button
                            key={chip}
                            type="button"
                            tabIndex={-1}
                            data-active={index === active || undefined}
                            onMouseDown={(event) => {
                                event.preventDefault();
                                pick(chip);
                            }}
                            onMouseEnter={() => setActive(index)}
                            className="flex h-8 shrink-0 cursor-pointer items-center rounded-md px-2 text-left text-base outline-none data-active:bg-secondary"
                        >
                            {renderChip ? (
                                renderChip(chip)
                            ) : (
                                <span className="truncate">{chip}</span>
                            )}
                        </button>
                    ))}
                </div>
            )}
        </div>
    );
}

export { ChipInput, splitChips, type ChipInputProps };
