import { markdown, markdownLanguage } from "@codemirror/lang-markdown";
import { foldNodeProp, syntaxHighlighting } from "@codemirror/language";
import type { Extension } from "@codemirror/state";
import { EditorView } from "@codemirror/view";
import { tagHighlighter, tags } from "@lezer/highlight";

const markdownHighlighter = tagHighlighter([
    { tag: tags.heading, class: "font-semibold" },
    { tag: tags.strong, class: "font-semibold" },
    { tag: tags.emphasis, class: "italic" },
    { tag: tags.strikethrough, class: "line-through" },
    { tag: [tags.processingInstruction, tags.contentSeparator], class: "text-syntax-punctuation" },
    { tag: tags.monospace, class: "font-mono text-syntax-string" },
    { tag: tags.url, class: "text-syntax-function" },
    { tag: tags.labelName, class: "text-syntax-property" },
    { tag: tags.quote, class: "text-muted-foreground" },
]);

const noFold = () => null;

const markdownSupport = markdown({
    base: markdownLanguage,
    completeHTMLTags: false,
    extensions: {
        props: [foldNodeProp.add((type) => (type.name === "FencedCode" ? undefined : noFold))],
    },
});

const proseTheme = EditorView.theme({
    ".cm-gutters": { borderRight: "none" },
    ".cm-foldGutter .cm-gutterElement": { paddingLeft: "0.25rem" },
});

const markdownSetup: Extension = [syntaxHighlighting(markdownHighlighter), proseTheme];

const ADDED = "color-mix(in srgb, var(--success) 24%, transparent)";
const REMOVED = "color-mix(in srgb, var(--destructive) 24%, transparent)";

const diffTheme = EditorView.theme({
    "&.cm-editor.cm-merge-b .cm-changedLine": { backgroundColor: "var(--success-soft)" },
    "&.cm-editor.cm-merge-b .cm-inlineChangedLine": { backgroundColor: "transparent" },
    "&.cm-editor.cm-merge-b .cm-deletedChunk": {
        backgroundColor: "var(--destructive-soft)",
        paddingLeft: "0.375rem",
    },
    "&.cm-editor.cm-merge-b .cm-changedText": { background: ADDED, borderRadius: "1px" },
    "&.cm-editor.cm-merge-b .cm-deletedChunk .cm-deletedText, &.cm-editor.cm-merge-b .cm-deletedText":
        {
            background: REMOVED,
            borderRadius: "1px",
        },
    "&.cm-editor.cm-merge-b .cm-deletedLine": { paddingRight: "0.625rem" },
    "&.cm-editor.cm-merge-b .cm-changeGutter": { width: "3px", paddingLeft: "0" },
    "&.cm-editor.cm-merge-b .cm-changedLineGutter": { background: "var(--success)" },
    "&.cm-editor.cm-merge-b .cm-deletedLineGutter": { background: "var(--destructive)" },
    "&.cm-editor.cm-merge-b .cm-inlineChangedLineGutter": { background: "var(--info)" },
    "&.cm-editor.cm-merge-b .cm-collapsedLines": {
        padding: "0.25rem 0.625rem",
        borderBlock: "1px solid var(--border-soft)",
        background: "var(--muted)",
        color: "var(--muted-foreground)",
        fontFamily: "var(--font-sans)",
        fontSize: "var(--type-sm)",
        lineHeight: "var(--type-sm-leading)",
        cursor: "pointer",
    },
    "&.cm-editor.cm-merge-b .cm-collapsedLines:before, &.cm-editor.cm-merge-b .cm-collapsedLines:after":
        {
            content: "none",
        },
    "&.cm-editor.cm-merge-b .cm-collapsedLines:hover": { color: "var(--foreground)" },
});

export { diffTheme, markdownSetup, markdownSupport };
