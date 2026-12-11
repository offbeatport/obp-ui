"use client";

import { Suspense, lazy } from "react";

import {
    type CodeDiagnostic,
    type CodeEditorHandle,
    CodeEditorLoading,
    type CodeEditorProps,
} from "./code-editor-frame";

type SqlColumn = {
    name: string;
    type?: string;
    samples?: readonly string[];
};

type SqlSchema = Readonly<Record<string, readonly (string | SqlColumn)[]>>;

type SqlCompletion = {
    label: string;
    kind?: "function" | "keyword";
    signature?: string;
    description?: string;
};

type SqlDiagnostic = CodeDiagnostic;

type SqlEditorHandle = CodeEditorHandle;

type SqlEditorProps = CodeEditorProps & {
    onRun?: (value: string) => void;
    schema?: SqlSchema;
    completions?: readonly SqlCompletion[];
    onCompletingChange?: (open: boolean) => void;
};

const SqlEditorView = lazy(() =>
    import("./sql-editor-view").then((module) => ({ default: module.SqlEditorView })),
);

function SqlEditor(props: SqlEditorProps) {
    return (
        <Suspense
            fallback={
                <CodeEditorLoading
                    slot="sql-editor"
                    {...props}
                    footer={!props.readOnly && props.footer !== false}
                />
            }
        >
            <SqlEditorView {...props} />
        </Suspense>
    );
}

export {
    SqlEditor,
    type SqlColumn,
    type SqlCompletion,
    type SqlDiagnostic,
    type SqlEditorHandle,
    type SqlEditorProps,
    type SqlSchema,
};
