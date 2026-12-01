"use client";

import { unifiedMergeView } from "@codemirror/merge";

import { cn } from "../lib/cn";
import { CodeEditorView } from "./code-editor-view";
import type { MarkdownDiffProps } from "./markdown-diff";
import { diffTheme, markdownSetup, markdownSupport } from "./markdown-editor-setup";

const UNCHANGED_MARGIN = 2;
const UNCHANGED_MIN = 4;

function MarkdownDiffView({
    original,
    value,
    collapseUnchanged = true,
    className,
    ...props
}: MarkdownDiffProps) {
    const merge = unifiedMergeView({
        original,
        mergeControls: false,
        allowInlineDiffs: true,
        collapseUnchanged: collapseUnchanged
            ? { margin: UNCHANGED_MARGIN, minSize: UNCHANGED_MIN }
            : undefined,
    });
    return (
        <CodeEditorView
            {...props}
            key={`${collapseUnchanged}:${original}`}
            value={value}
            readOnly
            slot="markdown-diff"
            className={cn("font-sans", className)}
            language={markdownSupport}
            languageKey="markdown-diff"
            extensions={[markdownSetup, merge, diffTheme]}
            prose
            folds={false}
        />
    );
}

export { MarkdownDiffView };
