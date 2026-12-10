import {
    SearchQuery,
    closeSearchPanel,
    findNext,
    findPrevious,
    getSearchQuery,
    replaceAll,
    replaceNext,
    setSearchQuery,
} from "@codemirror/search";
import type { EditorState } from "@codemirror/state";
import type { EditorView, Panel } from "@codemirror/view";
import { IconArrowDown, IconArrowUp, IconX } from "@tabler/icons-react";
import { type KeyboardEvent, useEffect, useId, useRef, useState } from "react";
import { type Root, createRoot } from "react-dom/client";
import { Button } from "./button";
import { Checkbox } from "./checkbox";
import { Input } from "./input";

const COUNT_LIMIT = 1000;

type Query = { search: string; replace: string; caseSensitive: boolean };

function matchCount(state: EditorState, query: SearchQuery): number {
    if (!query.valid) {
        return 0;
    }
    const cursor = query.getCursor(state);
    let found = 0;
    while (found < COUNT_LIMIT && !cursor.next().done) {
        found += 1;
    }
    return found;
}

function countText(found: number, search: string): string {
    if (!search) {
        return "";
    }
    if (found === 0) {
        return "No matches";
    }
    const shown = found >= COUNT_LIMIT ? `${COUNT_LIMIT}+` : String(found);
    return `${shown} ${found === 1 ? "match" : "matches"}`;
}

function SearchBar({ view }: { view: EditorView }) {
    const [query, setQuery] = useState<Query>(() => {
        const current = getSearchQuery(view.state);
        return {
            search: current.search,
            replace: current.replace,
            caseSensitive: current.caseSensitive,
        };
    });
    const searchRef = useRef<HTMLInputElement>(null);
    const caseId = useId();
    const editable = !view.state.readOnly;
    const live = new SearchQuery(query);
    const found = matchCount(view.state, live);

    useEffect(() => {
        searchRef.current?.focus();
        searchRef.current?.select();
    }, []);

    const change = (next: Partial<Query>) => {
        const merged = { ...query, ...next };
        setQuery(merged);
        view.dispatch({ effects: setSearchQuery.of(new SearchQuery(merged)) });
    };
    const close = () => {
        closeSearchPanel(view);
        view.focus();
    };
    const onKeys = (event: KeyboardEvent<HTMLInputElement>, onEnter: () => void) => {
        if (event.key === "Escape") {
            event.preventDefault();
            event.stopPropagation();
            close();
        } else if (event.key === "Enter") {
            event.preventDefault();
            event.stopPropagation();
            onEnter();
        }
    };

    return (
        <div className="flex flex-col gap-2 p-2">
            <div className="flex items-center gap-2">
                <Input
                    ref={searchRef}
                    aria-label="Find"
                    placeholder="Find"
                    className="h-7 max-w-72"
                    value={query.search}
                    onChange={(event) => change({ search: event.target.value })}
                    onKeyDown={(event) =>
                        onKeys(event, () => (event.shiftKey ? findPrevious(view) : findNext(view)))
                    }
                />
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Previous match"
                    title="Previous match (Shift+Enter)"
                    onClick={() => findPrevious(view)}
                >
                    <IconArrowUp />
                </Button>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Next match"
                    title="Next match (Enter)"
                    onClick={() => findNext(view)}
                >
                    <IconArrowDown />
                </Button>
                <span
                    className="shrink-0 whitespace-nowrap text-sm text-muted-foreground tabular-nums"
                    aria-live="polite"
                >
                    {countText(found, query.search)}
                </span>
                <span className="ml-auto flex shrink-0 items-center gap-1.5">
                    <Checkbox
                        id={caseId}
                        checked={query.caseSensitive}
                        onCheckedChange={(checked) => change({ caseSensitive: checked === true })}
                    />
                    <label
                        htmlFor={caseId}
                        className="whitespace-nowrap text-sm text-muted-foreground"
                    >
                        Match case
                    </label>
                </span>
                <Button
                    type="button"
                    variant="ghost"
                    size="icon-sm"
                    aria-label="Close find"
                    title="Close (Escape)"
                    onClick={close}
                >
                    <IconX />
                </Button>
            </div>
            {editable && (
                <div className="flex items-center gap-2">
                    <Input
                        aria-label="Replace with"
                        placeholder="Replace with"
                        className="h-7 max-w-72"
                        value={query.replace}
                        onChange={(event) => change({ replace: event.target.value })}
                        onKeyDown={(event) => onKeys(event, () => replaceNext(view))}
                    />
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => replaceNext(view)}
                    >
                        Replace
                    </Button>
                    <Button
                        type="button"
                        variant="outline"
                        size="sm"
                        onClick={() => replaceAll(view)}
                    >
                        Replace all
                    </Button>
                </div>
            )}
        </div>
    );
}

export function kitSearchPanel(view: EditorView): Panel {
    const dom = document.createElement("div");
    dom.className = "cm-kit-search";
    let root: Root | null = null;
    return {
        dom,
        top: true,
        mount() {
            root = createRoot(dom);
            root.render(<SearchBar view={view} />);
        },
        destroy() {
            const mounted = root;
            root = null;
            queueMicrotask(() => mounted?.unmount());
        },
    };
}
