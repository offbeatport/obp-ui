"use client";

import { Suspense, lazy } from "react";

import { cn } from "../lib/cn";
import {
    type CodeEditorHandle,
    CodeEditorLoading,
    type CodeEditorProps,
} from "./code-editor-frame";

type MarkdownEditorHandle = CodeEditorHandle;

type MarkdownEditorProps = CodeEditorProps;

const MarkdownEditorView = lazy(() =>
    import("./markdown-editor-view").then((module) => ({ default: module.MarkdownEditorView })),
);

function MarkdownEditor(props: MarkdownEditorProps) {
    return (
        <Suspense
            fallback={
                <CodeEditorLoading
                    slot="markdown-editor"
                    {...props}
                    className={cn("font-sans", props.className)}
                />
            }
        >
            <MarkdownEditorView {...props} />
        </Suspense>
    );
}

export { MarkdownEditor, type MarkdownEditorHandle, type MarkdownEditorProps };
