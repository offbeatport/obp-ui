"use client";

import { IconCheck, IconChevronDown } from "@tabler/icons-react";
import { Fragment, type ReactNode, useState } from "react";

import { cn } from "../lib/cn";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "./dialog";
import { Popover, PopoverContent, PopoverTrigger } from "./popover";
import { SearchList } from "./search-list";
import {
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
    selectTriggerVariants,
} from "./select";

const PICK_SEARCH_PAST = 50;

type PickOption = {
    value: string;
    label: ReactNode;
    meta?: ReactNode;
    icon?: ReactNode;
    description?: ReactNode;
    disabled?: boolean;
    separated?: boolean;
    group?: string;
    text?: string;
};

type Section = { group?: string; options: PickOption[] };

function sectionsOf(options: PickOption[]): Section[] {
    const sections: Section[] = [];
    for (const option of options) {
        const last = sections.at(-1);
        if (last && last.group === option.group) {
            last.options.push(option);
        } else {
            sections.push({ group: option.group, options: [option] });
        }
    }
    return sections;
}

function pickItem(option: PickOption, large: boolean | undefined) {
    return (
        <SelectItem
            key={option.value}
            value={option.value}
            disabled={option.disabled}
            icon={option.icon}
            description={option.description}
            className={
                large
                    ? "gap-3 py-2.5 pl-3 [&_[data-slot=select-item-icon]]:size-5 [&_[data-slot=select-item-icon]_svg]:size-5"
                    : undefined
            }
        >
            <span className="truncate">{option.label}</span>
            {option.meta && (
                <span
                    data-pick-meta
                    className="ml-auto truncate pl-4 text-sm text-muted-foreground tabular-nums"
                >
                    {option.meta}
                </span>
            )}
        </SelectItem>
    );
}

function words(node: ReactNode): string {
    return typeof node === "string" || typeof node === "number" ? String(node) : "";
}

function optionText(option: PickOption): string {
    return [
        option.text ?? words(option.label),
        words(option.meta),
        words(option.description),
        option.group,
    ]
        .filter(Boolean)
        .join(" ");
}

function SearchChoice({ option, current }: { option: PickOption; current?: boolean }) {
    return (
        <span
            aria-disabled={option.disabled || undefined}
            className={cn(
                "flex min-w-0 flex-1 items-center gap-3",
                option.disabled && "text-muted-foreground",
            )}
        >
            {option.icon && (
                <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground">
                    {option.icon}
                </span>
            )}
            <span className="flex min-w-0 flex-1 flex-col">
                <span className="truncate">{option.label}</span>
                {(option.description || option.group) && (
                    <span className="truncate text-sm text-muted-foreground">
                        {option.description ?? option.group}
                    </span>
                )}
            </span>
            {option.meta && (
                <span className="shrink-0 truncate text-sm text-muted-foreground tabular-nums">
                    {option.meta}
                </span>
            )}
            {current !== undefined && (
                <span className="flex size-4 shrink-0 items-center justify-center text-primary">
                    {current && <IconCheck aria-hidden="true" className="size-4" />}
                    {current && <span className="sr-only">Current choice</span>}
                </span>
            )}
        </span>
    );
}

function PickTriggerContent({
    selected,
    placeholder,
}: {
    selected: PickOption | undefined;
    placeholder?: ReactNode;
}) {
    if (!selected) {
        return <span className="min-w-0 truncate text-faint">{placeholder}</span>;
    }
    return (
        <span className="flex min-w-0 flex-1 items-center gap-2">
            {selected.icon && (
                <span className="flex size-4 shrink-0 items-center justify-center text-muted-foreground">
                    {selected.icon}
                </span>
            )}
            <span className="min-w-0 truncate">{selected.label}</span>
        </span>
    );
}

function PickDialog({
    id,
    title,
    ariaLabel,
    value,
    options,
    onChange,
    placeholder,
    invalid,
    disabled,
    actions,
    empty = "Nothing matches.",
    trigger,
    className,
}: {
    id: string;
    title: string;
    ariaLabel?: string;
    value: string | null;
    options: PickOption[];
    onChange: (value: string) => void;
    placeholder?: ReactNode;
    invalid?: boolean;
    disabled?: boolean;
    actions?: ReactNode | ((close: () => void) => ReactNode);
    empty?: ReactNode;
    trigger?: ReactNode;
    className?: string;
}) {
    const [open, setOpen] = useState(false);
    const selected = options.find((option) => option.value === value);
    const close = () => setOpen(false);
    return (
        <Dialog open={open} onOpenChange={setOpen}>
            <DialogTrigger asChild>
                <button
                    type="button"
                    id={id}
                    disabled={disabled}
                    aria-label={ariaLabel}
                    aria-invalid={invalid || undefined}
                    aria-haspopup="dialog"
                    data-slot="pick-dialog-trigger"
                    className={cn(
                        trigger
                            ? "inline-flex items-center gap-1.5 rounded-md outline-none focus-visible:ring-2 focus-visible:ring-ring disabled:cursor-not-allowed disabled:opacity-50"
                            : cn(selectTriggerVariants(), "w-full min-w-0 text-left"),
                        className,
                    )}
                >
                    {trigger ?? (
                        <>
                            <PickTriggerContent selected={selected} placeholder={placeholder} />
                            <IconChevronDown aria-hidden="true" className="size-4 opacity-60" />
                        </>
                    )}
                </button>
            </DialogTrigger>
            <DialogContent className="flex h-[min(36rem,calc(100%-2rem))] flex-col sm:max-w-xl">
                <DialogHeader className="flex-row flex-wrap items-center justify-between gap-x-4 gap-y-2 pr-9">
                    <DialogTitle className="pr-0">{title}</DialogTitle>
                    {typeof actions === "function" ? actions(close) : actions}
                </DialogHeader>
                <SearchList
                    items={options}
                    itemKey={(option) => option.value}
                    itemText={optionText}
                    renderItem={(option) => (
                        <SearchChoice option={option} current={option.value === value} />
                    )}
                    onPick={(option) => {
                        if (!option.disabled) {
                            onChange(option.value);
                            close();
                        }
                    }}
                    label={`Search: ${title}`}
                    placeholder="Search"
                    empty={empty}
                    className="min-h-0 flex-1"
                    listClassName="max-h-none"
                />
            </DialogContent>
        </Dialog>
    );
}

function SearchPick({
    id,
    ariaLabel,
    value,
    options,
    onChange,
    placeholder,
    invalid,
    disabled,
}: {
    id: string;
    ariaLabel?: string;
    value: string | null;
    options: PickOption[];
    onChange: (value: string) => void;
    placeholder?: string;
    invalid?: boolean;
    disabled?: boolean;
}) {
    const [open, setOpen] = useState(false);
    const selected = options.find((option) => option.value === value);
    const items = options.filter((option) => option.value !== value);
    return (
        <Popover open={open} onOpenChange={setOpen}>
            <PopoverTrigger asChild>
                <button
                    type="button"
                    id={id}
                    disabled={disabled}
                    aria-label={ariaLabel}
                    aria-invalid={invalid || undefined}
                    aria-haspopup="dialog"
                    className={cn(selectTriggerVariants(), "w-full")}
                >
                    <span className={cn("min-w-0 truncate", !selected && "text-muted-foreground")}>
                        {selected ? selected.label : placeholder}
                    </span>
                    <IconChevronDown aria-hidden="true" className="size-4 opacity-60" />
                </button>
            </PopoverTrigger>
            <PopoverContent align="start" className="w-(--anchor-width) min-w-96 p-2">
                <SearchList
                    items={items}
                    itemKey={(option) => option.value}
                    itemText={optionText}
                    renderItem={(option) => <SearchChoice option={option} />}
                    onPick={(option) => {
                        if (!option.disabled) {
                            onChange(option.value);
                            setOpen(false);
                        }
                    }}
                    label="Search choices"
                    placeholder="Search"
                    empty="Nothing matches."
                />
            </PopoverContent>
        </Popover>
    );
}

function PickSelect({
    id,
    ariaLabel,
    value,
    options,
    onChange,
    placeholder,
    invalid,
    disabled,
    compact,
    menuClassName,
    large,
    searchPast = PICK_SEARCH_PAST,
}: {
    id: string;
    ariaLabel?: string;
    value: string | null;
    options: PickOption[];
    onChange: (value: string) => void;
    placeholder?: string;
    invalid?: boolean;
    disabled?: boolean;
    compact?: boolean;
    menuClassName?: string;
    large?: boolean;
    searchPast?: number;
}) {
    if (options.length > searchPast) {
        return (
            <SearchPick
                id={id}
                ariaLabel={ariaLabel}
                value={value}
                options={options}
                onChange={onChange}
                placeholder={placeholder}
                invalid={invalid}
                disabled={disabled}
            />
        );
    }
    const selected = large ? options.find((option) => option.value === value) : undefined;
    return (
        <Select
            value={value}
            disabled={disabled}
            onValueChange={(next) => next !== null && onChange(String(next))}
        >
            <SelectTrigger
                id={id}
                aria-label={ariaLabel}
                aria-invalid={invalid || undefined}
                className={cn(
                    "w-full",
                    large && "h-auto min-h-12 px-3 py-1.5",
                    compact ? "[&_[data-pick-meta]]:hidden" : "max-sm:[&_[data-pick-meta]]:hidden",
                )}
            >
                {selected ? (
                    <span className="flex min-w-0 items-center gap-2.5">
                        {selected.icon && (
                            <span className="flex size-5 shrink-0 items-center justify-center text-muted-foreground [&_svg]:size-5">
                                {selected.icon}
                            </span>
                        )}
                        <span className="flex min-w-0 flex-col text-left">
                            <span className="truncate">{selected.label}</span>
                            {selected.description && (
                                <span className="truncate text-sm text-muted-foreground">
                                    {selected.description}
                                </span>
                            )}
                        </span>
                    </span>
                ) : (
                    <SelectValue placeholder={placeholder} />
                )}
            </SelectTrigger>
            <SelectContent className={menuClassName}>
                {sectionsOf(options).map((section, index) =>
                    section.group ? (
                        <Fragment key={`group:${section.group}`}>
                            {index > 0 && <SelectSeparator />}
                            <SelectGroup>
                                <SelectLabel>{section.group}</SelectLabel>
                                {section.options.map((option) => pickItem(option, large))}
                            </SelectGroup>
                        </Fragment>
                    ) : (
                        section.options.map((option) => (
                            <Fragment key={option.value}>
                                {option.separated && <SelectSeparator />}
                                {pickItem(option, large)}
                            </Fragment>
                        ))
                    ),
                )}
            </SelectContent>
        </Select>
    );
}

export { PICK_SEARCH_PAST, PickDialog, PickSelect, type PickOption };
