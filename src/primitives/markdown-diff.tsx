"use client";

import { Suspense, lazy } from "react";

import { cn } from "../lib/cn";
import {
    type CodeEditorHandle,
    CodeEditorLoading,
    type CodeEditorProps,
} from "./code-editor-frame";

type MarkdownDiffHandle = CodeEditorHandle;

type MarkdownDiffProps = Pick<
    CodeEditorProps,
    | "minLines"
    | "maxLines"
    | "fill"
    | "lineNumbers"
    | "id"
    | "className"
    | "aria-label"
    | "aria-labelledby"
    | "aria-describedby"
    | "ref"
> & {
    original: string;
    value: string;
    collapseUnchanged?: boolean;
};

const MarkdownDiffView = lazy(() =>
    import("./markdown-diff-view").then((module) => ({ default: module.MarkdownDiffView })),
);

function MarkdownDiff(props: MarkdownDiffProps) {
    return (
        <Suspense
            fallback={
                <CodeEditorLoading
                    slot="markdown-diff"
                    {...props}
                    className={cn("font-sans", props.className)}
                />
            }
        >
            <MarkdownDiffView {...props} />
        </Suspense>
    );
}

export { MarkdownDiff, type MarkdownDiffHandle, type MarkdownDiffProps };
