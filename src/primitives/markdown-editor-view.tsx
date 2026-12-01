"use client";

import type { Extension } from "@codemirror/state";
import { scrollPastEnd } from "@codemirror/view";

import { cn } from "../lib/cn";
import { CodeEditorView } from "./code-editor-view";
import type { MarkdownEditorProps } from "./markdown-editor";
import { markdownSetup, markdownSupport } from "./markdown-editor-setup";

const filled: Extension = [markdownSetup, scrollPastEnd()];

function MarkdownEditorView({ className, ...props }: MarkdownEditorProps) {
    return (
        <CodeEditorView
            {...props}
            slot="markdown-editor"
            className={cn("font-sans", className)}
            language={markdownSupport}
            languageKey="markdown"
            extensions={props.fill ? filled : markdownSetup}
            prose
        />
    );
}

export { MarkdownEditorView };
