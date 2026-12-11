"use client";

import { closeBrackets, closeBracketsKeymap } from "@codemirror/autocomplete";
import { defaultKeymap, history, historyKeymap, indentWithTab } from "@codemirror/commands";
import {
    bracketMatching,
    codeFolding,
    foldGutter,
    foldKeymap,
    foldedRanges,
    syntaxHighlighting,
    unfoldEffect,
} from "@codemirror/language";
import { type Diagnostic, forceLinting, lintGutter, lintKeymap, linter } from "@codemirror/lint";
import { highlightSelectionMatches, search, searchKeymap } from "@codemirror/search";
import {
    Annotation,
    ChangeSet,
    type ChangeSpec,
    Compartment,
    EditorState,
    type Extension,
    Prec,
    StateEffect,
    StateField,
    Transaction,
} from "@codemirror/state";
import {
    EditorView,
    type KeyBinding,
    drawSelection,
    highlightActiveLine,
    highlightActiveLineGutter,
    keymap,
    lineNumbers,
    placeholder as placeholderText,
    rectangularSelection,
} from "@codemirror/view";
import {
    type ReactNode,
    useCallback,
    useEffect,
    useImperativeHandle,
    useRef,
    useState,
} from "react";
import { kitSearchPanel } from "./code-editor-search";

import { Button } from "./button";
import {
    type Formatter,
    chevron,
    foldedPlaceholder,
    formatKeys,
    isFormatKey,
    mappedCursor,
    runnableText,
    shortError,
    starterHint,
    starterKeymap,
} from "./code-editor-commands";
import {
    type CodeDiagnostic,
    type CodeEditorProps,
    EDITOR_LINES,
    FOOTER_HEIGHT,
    TOOLBOX_HEIGHT,
    editorFrame,
} from "./code-editor-frame";
import { editorTheme, sizeTheme } from "./code-editor-theme";
import { codeHighlighter } from "./code-highlight";
import { Kbd } from "./kbd";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

type CodeEditorViewProps = CodeEditorProps & {
    slot: string;
    language: Extension;
    languageKey: string;
    extensions?: Extension;
    keys?: readonly KeyBinding[];
    onRun?: (value: string) => void;
    formatter?: Formatter;
    prose?: boolean;
    folds?: boolean;
};

const external = Annotation.define<boolean>();

const languagePart = new Compartment();
const readOnlyPart = new Compartment();
const placeholderPart = new Compartment();
const sizePart = new Compartment();
const attributesPart = new Compartment();
const gutterPart = new Compartment();

const setExternal = StateEffect.define<readonly Diagnostic[]>();

const externalDiagnostics = StateField.define<readonly Diagnostic[]>({
    create: () => [],
    update(list, tr) {
        for (const effect of tr.effects) {
            if (effect.is(setExternal)) return effect.value;
        }
        if (!tr.docChanged || list.length === 0) return list;
        return list.map((item) => {
            const from = tr.changes.mapPos(item.from, 1);
            return { ...item, from, to: Math.max(from, tr.changes.mapPos(item.to, -1)) };
        });
    },
});

const externalLint: Extension = [
    externalDiagnostics,
    linter((view) => [...view.state.field(externalDiagnostics)], {
        needsRefresh: (update) =>
            update.transactions.some((tr) => tr.effects.some((effect) => effect.is(setExternal))),
    }),
];

type Attributes = Record<string, string>;

type Settings = {
    languageKey: string;
    readOnly: boolean;
    placeholder: string;
    starter: string;
    minLines: number;
    maxLines: number;
    fill: boolean;
    lineNumbers: boolean;
    attributes: Attributes;
};

function configured(settings: Settings) {
    return {
        readOnly: EditorState.readOnly.of(settings.readOnly),
        placeholder: settings.starter
            ? placeholderText(starterHint(settings.starter))
            : settings.placeholder
              ? placeholderText(settings.placeholder)
              : [],
        size: sizeTheme(settings.minLines, settings.maxLines, settings.fill),
        attributes: EditorView.contentAttributes.of(settings.attributes),
        gutter: settings.lineNumbers ? lineNumbers() : [],
    };
}

function toDiagnostics(state: EditorState, list: readonly CodeDiagnostic[]): Diagnostic[] {
    return list.map((item) => {
        const line = state.doc.line(Math.min(Math.max(item.line, 1), state.doc.lines));
        const from = Math.min(line.from + Math.max(item.column, 1) - 1, line.to);
        const word = state.wordAt(from);
        const length = item.length ?? (word && word.from === from ? word.to - from : 1);
        return {
            from,
            to: Math.min(from + Math.max(length, 1), line.to),
            severity: item.severity ?? "error",
            message: item.message,
        };
    });
}

function attributes(props: CodeEditorProps, labelledBy: string | undefined, invalid: boolean) {
    const named = props["aria-labelledby"] ?? (props["aria-label"] ? undefined : labelledBy);
    const entries: [string, string | undefined][] = [
        ["id", props.id],
        ["aria-label", props["aria-label"]],
        ["aria-labelledby", named],
        ["aria-describedby", props["aria-describedby"]],
        ["aria-invalid", invalid ? "true" : undefined],
        ["aria-readonly", props.readOnly ? "true" : undefined],
    ];
    const found: Attributes = {};
    for (const [name, value] of entries) {
        if (value) found[name] = value;
    }
    return found;
}

function changedRange(before: string, after: string) {
    let start = 0;
    const shorter = Math.min(before.length, after.length);
    while (start < shorter && before[start] === after[start]) start++;
    let end = 0;
    while (
        end < shorter - start &&
        before[before.length - 1 - end] === after[after.length - 1 - end]
    ) {
        end++;
    }
    return {
        from: start,
        to: before.length - end,
        insert: after.slice(start, after.length - end),
    };
}

const sentenceCase = EditorState.phrases.of({
    next: "Next",
    previous: "Previous",
    all: "All",
    "match case": "Match case",
    regexp: "Regexp",
    "by word": "By word",
    replace: "Replace",
    "replace all": "Replace all",
    close: "Close",
});

const multipleCursors: Extension = [
    EditorState.allowMultipleSelections.of(true),
    drawSelection(),
    rectangularSelection({ eventFilter: (event) => event.altKey && event.shiftKey }),
    EditorView.clickAddsSelectionRange.of(
        (event) => event.altKey || event.metaKey || event.ctrlKey,
    ),
    highlightSelectionMatches(),
];

const folding: Extension = [
    codeFolding({ placeholderDOM: foldedPlaceholder }),
    foldGutter({ markerDOM: chevron }),
];

function lengthLimit(read: () => number | undefined): Extension {
    return EditorState.transactionFilter.of((tr) => {
        const max = read();
        const before = tr.startState.doc.length;
        if (max === undefined || !tr.docChanged || tr.annotation(external)) return tr;
        if (tr.newDoc.length <= max || tr.newDoc.length <= before) return tr;
        let room = max - before;
        const kept: ChangeSpec[] = [];
        tr.changes.iterChanges((from, to, _fromB, _toB, inserted) => {
            room += to - from;
            const text = inserted.toString().slice(0, Math.max(0, room));
            room -= text.length;
            kept.push({ from, to, insert: text });
        });
        const changes = ChangeSet.of(kept, before);
        return {
            changes,
            selection: tr.startState.selection.map(changes, 1),
            effects: tr.effects,
            scrollIntoView: tr.scrollIntoView,
            userEvent: tr.annotation(Transaction.userEvent),
        };
    });
}

function keepHandledEscape(event: KeyboardEvent) {
    if (event.key === "Escape" && event.defaultPrevented) event.stopPropagation();
}

function topLineOf(view: EditorView) {
    const top = view.scrollDOM.getBoundingClientRect().top - view.documentTop;
    const block = view.lineBlockAtHeight(Math.max(0, top) + view.defaultLineHeight);
    return view.state.doc.lineAt(block.from).number;
}

function revealLine(view: EditorView, line: number) {
    const { doc } = view.state;
    const target = doc.line(Math.min(Math.max(line, 1), doc.lines));
    const unfold: StateEffect<unknown>[] = [];
    foldedRanges(view.state).between(0, doc.length, (from, to) => {
        if (from < target.from && to >= target.from) unfold.push(unfoldEffect.of({ from, to }));
    });
    view.dispatch({
        selection: { anchor: target.from },
        effects: [...unfold, EditorView.scrollIntoView(target.from, { y: "start" })],
    });
    view.focus();
}

function topLineReporter(read: () => ((line: number) => void) | undefined): Extension {
    let last = 0;
    let frame = 0;
    const report = (view: EditorView) => {
        const notify = read();
        if (!notify) return;
        const line = topLineOf(view);
        if (line === last) return;
        last = line;
        notify(line);
    };
    return [
        EditorView.domEventHandlers({
            scroll: (_event, view) => {
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(() => report(view));
            },
        }),
        EditorView.updateListener.of((update) => {
            if (update.docChanged || update.geometryChanged || update.viewportChanged) {
                cancelAnimationFrame(frame);
                frame = requestAnimationFrame(() => report(update.view));
            }
        }),
    ];
}

function FormatButton({
    running,
    compact,
    onFormat,
}: {
    running: boolean;
    compact: boolean;
    onFormat: () => void;
}) {
    const button = (
        <Button
            type="button"
            variant="ghost"
            size="sm"
            disabled={running}
            onMouseDown={(event) => event.preventDefault()}
            onClick={onFormat}
        >
            Format
            {!compact && <Kbd>{formatKeys()}</Kbd>}
        </Button>
    );
    if (!compact) {
        return button;
    }
    return (
        <Tooltip>
            <TooltipTrigger asChild>{button}</TooltipTrigger>
            <TooltipContent>
                Format <Kbd>{formatKeys()}</Kbd>
            </TooltipContent>
        </Tooltip>
    );
}

function EditorFooter({
    error,
    running,
    onFormat,
}: {
    error: string | null;
    running: boolean;
    onFormat: () => void;
}) {
    return (
        <div
            className="flex shrink-0 items-center justify-between gap-3 border-t border-border-soft pr-1 pl-2.5 font-sans"
            style={{ height: FOOTER_HEIGHT }}
        >
            <output
                title={error ?? undefined}
                className="min-w-0 truncate text-sm text-destructive"
            >
                {error ? `Could not format: ${error}` : ""}
            </output>
            <FormatButton running={running} compact={false} onFormat={onFormat} />
        </div>
    );
}

function EditorToolbox({
    error,
    running,
    onFormat,
    actions,
}: {
    error: string | null;
    running: boolean;
    onFormat: (() => void) | null;
    actions: ReactNode;
}) {
    return (
        <div
            data-slot="editor-toolbox"
            className="flex shrink-0 items-center gap-2 border-t border-border bg-background px-3 font-sans"
            style={{ height: TOOLBOX_HEIGHT }}
        >
            <div className="flex min-w-0 flex-1 items-center gap-2">{actions}</div>
            {error && (
                <output title={error} className="max-w-48 truncate text-sm text-destructive">
                    Could not format: {error}
                </output>
            )}
            {onFormat && <FormatButton running={running} compact onFormat={onFormat} />}
        </div>
    );
}

function useLabelFor(id: string | undefined, focus: () => void) {
    const [labelId, setLabelId] = useState<string>();
    useEffect(() => {
        if (!id) return;
        const label = document.querySelector<HTMLLabelElement>(`label[for="${CSS.escape(id)}"]`);
        if (!label) return;
        if (!label.id) label.id = `${id}-label`;
        setLabelId(label.id);
        label.addEventListener("click", focus);
        return () => label.removeEventListener("click", focus);
    }, [id, focus]);
    return labelId;
}

function CodeEditorView(props: CodeEditorViewProps) {
    const {
        value,
        defaultValue,
        onValueChange,
        onRun,
        diagnostics,
        readOnly = false,
        minLines = EDITOR_LINES.min,
        maxLines = EDITOR_LINES.max,
        fill = false,
        placeholder = "",
        starter = "",
        formatter,
        actions,
        className,
        slot,
        language,
        languageKey,
        extensions = [],
        keys = [],
        prose = false,
        folds = true,
        lineNumbers: numbered = !prose,
        ref,
    } = props;
    const host = useRef<HTMLDivElement>(null);
    const view = useRef<EditorView | null>(null);
    const focus = useCallback(() => view.current?.focus(), []);
    const [formatError, setFormatError] = useState<string | null>(null);
    const [formatting, setFormatting] = useState(false);
    const labelId = useLabelFor(props.id, focus);
    const invalid =
        props["aria-invalid"] ?? (diagnostics ?? []).some((item) => item.severity !== "warning");
    const settingsKey = JSON.stringify({
        languageKey,
        readOnly,
        placeholder,
        starter,
        minLines,
        maxLines,
        fill,
        lineNumbers: numbered,
        attributes: attributes(props, labelId, invalid),
    } satisfies Settings);
    const diagnosticsKey = JSON.stringify(diagnostics ?? []);
    const setup = useRef({ extensions, keys, prose, folds, autoFocus: props.autoFocus });
    const latest = useRef({
        onValueChange,
        onRun,
        onTopLineChange: props.onTopLineChange,
        formatter,
        starter,
        readOnly,
        maxLength: props.maxLength,
        language,
        doc: value ?? defaultValue ?? "",
        settingsKey,
    });
    latest.current = {
        onValueChange,
        onRun,
        onTopLineChange: props.onTopLineChange,
        formatter,
        starter,
        readOnly,
        maxLength: props.maxLength,
        language,
        doc: latest.current.doc,
        settingsKey,
    };

    const format = useCallback(async () => {
        const current = view.current;
        const formatText = latest.current.formatter;
        if (!current || !formatText || latest.current.readOnly) return;
        const before = current.state.doc.toString();
        if (!before.trim()) return;
        setFormatting(true);
        try {
            const after = await formatText(before);
            setFormatError(null);
            if (current.state.doc.toString() !== before || after === before) return;
            const head = mappedCursor(before, after, current.state.selection.main.head);
            current.dispatch({
                changes: changedRange(before, after),
                selection: { anchor: head },
                scrollIntoView: true,
                userEvent: "input.format",
            });
        } catch (error) {
            setFormatError(shortError(error));
        } finally {
            setFormatting(false);
            current.focus();
        }
    }, []);

    useImperativeHandle(
        ref,
        () => ({
            focus,
            insert: (text: string) => {
                const current = view.current;
                if (!current) return;
                current.dispatch({
                    ...current.state.replaceSelection(text),
                    scrollIntoView: true,
                    userEvent: "input",
                });
                current.focus();
            },
            replace: async (text: string, options?: { format?: boolean }) => {
                const formatText = latest.current.formatter;
                let next = text;
                if (options?.format && formatText) {
                    try {
                        next = await formatText(text);
                    } catch {
                        next = text;
                    }
                }
                const current = view.current;
                if (!current || latest.current.readOnly) return next;
                const before = current.state.doc.toString();
                if (before !== next) {
                    current.dispatch({
                        changes: changedRange(before, next),
                        selection: { anchor: 0 },
                        scrollIntoView: true,
                        userEvent: "input.replace",
                    });
                }
                current.focus();
                return next;
            },
            format: () => {
                void format();
            },
            scrollToLine: (line: number) => {
                if (view.current) revealLine(view.current, line);
            },
        }),
        [focus, format],
    );

    useEffect(() => {
        if (!host.current) return;
        const parts = configured(JSON.parse(latest.current.settingsKey) as Settings);
        const run = Prec.highest(
            keymap.of([
                {
                    key: "Mod-Enter",
                    preventDefault: true,
                    run: (target) => {
                        const handler = latest.current.onRun;
                        if (!handler) return false;
                        handler(runnableText(target.state));
                        return true;
                    },
                },
            ]),
        );
        const formatKey = Prec.highest(
            EditorView.domEventHandlers({
                keydown: (event) => {
                    if (!isFormatKey(event) || !latest.current.formatter) return false;
                    event.preventDefault();
                    void format();
                    return true;
                },
            }),
        );
        const starterKeys = Prec.highest(starterKeymap(() => latest.current.starter));
        const { prose: plain, folds: foldable } = setup.current;
        const code = plain
            ? []
            : [lintGutter(), closeBrackets(), bracketMatching(), keymap.of(closeBracketsKeymap)];
        const created = new EditorView({
            parent: host.current,
            state: EditorState.create({
                doc: latest.current.doc,
                extensions: [
                    run,
                    formatKey,
                    starterKeys,
                    code,
                    gutterPart.of(parts.gutter),
                    foldable ? folding : [],
                    plain ? [] : highlightActiveLine(),
                    highlightActiveLineGutter(),
                    multipleCursors,
                    history(),
                    search({ top: true, createPanel: kitSearchPanel }),
                    sentenceCase,
                    lengthLimit(() => latest.current.maxLength),
                    topLineReporter(() => latest.current.onTopLineChange),
                    setup.current.extensions,
                    keymap.of([
                        ...defaultKeymap,
                        ...historyKeymap,
                        ...searchKeymap,
                        ...foldKeymap,
                        ...setup.current.keys,
                        ...lintKeymap,
                        indentWithTab,
                    ]),
                    EditorView.lineWrapping,
                    syntaxHighlighting(codeHighlighter),
                    editorTheme,
                    externalLint,
                    languagePart.of(latest.current.language),
                    readOnlyPart.of(parts.readOnly),
                    placeholderPart.of(parts.placeholder),
                    sizePart.of(parts.size),
                    attributesPart.of(parts.attributes),
                    EditorView.updateListener.of((update) => {
                        if (!update.docChanged) return;
                        const doc = update.state.doc.toString();
                        latest.current.doc = doc;
                        setFormatError(null);
                        if (update.transactions.some((tr) => tr.annotation(external))) return;
                        latest.current.onValueChange?.(doc);
                    }),
                ],
            }),
        });
        view.current = created;
        created.dom.addEventListener("keydown", keepHandledEscape);
        if (setup.current.autoFocus) created.focus();
        return () => {
            created.dom.removeEventListener("keydown", keepHandledEscape);
            created.destroy();
            view.current = null;
        };
    }, [format]);

    useEffect(() => {
        const current = view.current;
        if (!current || value === undefined) return;
        const doc = current.state.doc.toString();
        if (doc === value) return;
        current.dispatch({
            changes: changedRange(doc, value),
            annotations: [external.of(true), Transaction.addToHistory.of(false)],
        });
    }, [value]);

    useEffect(() => {
        const parts = configured(JSON.parse(settingsKey) as Settings);
        view.current?.dispatch({
            effects: [
                languagePart.reconfigure(latest.current.language),
                readOnlyPart.reconfigure(parts.readOnly),
                placeholderPart.reconfigure(parts.placeholder),
                sizePart.reconfigure(parts.size),
                attributesPart.reconfigure(parts.attributes),
                gutterPart.reconfigure(parts.gutter),
            ],
        });
    }, [settingsKey]);

    useEffect(() => {
        const current = view.current;
        if (!current) return;
        const list = JSON.parse(diagnosticsKey) as CodeDiagnostic[];
        current.dispatch({ effects: setExternal.of(toDiagnostics(current.state, list)) });
        forceLinting(current);
    }, [diagnosticsKey]);

    const formats = Boolean(formatter) && !readOnly;
    return (
        <div
            data-slot={slot}
            data-invalid={invalid ? "" : undefined}
            className={editorFrame(className, fill)}
        >
            <div ref={host} className="flex min-h-0 flex-1 flex-col rounded-[inherit]" />
            {actions ? (
                <EditorToolbox
                    error={formatError}
                    running={formatting}
                    onFormat={formats ? () => void format() : null}
                    actions={actions}
                />
            ) : (
                formats && (
                    <EditorFooter
                        error={formatError}
                        running={formatting}
                        onFormat={() => void format()}
                    />
                )
            )}
        </div>
    );
}

export { CodeEditorView, type CodeEditorViewProps };
