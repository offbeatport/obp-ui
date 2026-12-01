import {
    Field,
    MarkdownContents,
    MarkdownDiff,
    MarkdownEditor,
    type MarkdownEditorHandle,
    markdownOutline,
} from "obp-ui";
import { useMemo, useRef, useState } from "react";
import { Api, Note, Spec } from "../kit";

const LIMIT = 4000;

const ORIGINAL = `You are the support assistant for Acme Billing. Answer in two or three sentences.

## Tone

- Be direct and friendly.
- Never promise a refund; say a person will review it.

## Answers

Quote the invoice number when the customer gives one, as \`INV-1042\`.

## Escalation

Hand over to a person when the customer is angry or asks for one.

### Hours

Monday to Friday, 9:00 to 17:00 UTC.

## Format

Plain text. No headings, no tables.`;

const EDITED = `You are the support assistant for Acme Billing. Answer in **two short sentences**.

## Tone

- Be direct and friendly.
- Never promise a refund; say a person will review it.
- Use the customer's name once.

## Answers

Quote the invoice number when the customer gives one, as \`INV-1042\`.

## Escalation

Hand over to a person when the customer is angry, mentions a lawyer, or asks for one.

### Hours

Monday to Friday, 9:00 to 17:00 UTC.

## Format

Plain text. No headings, no tables.

\`\`\`json
{ "reply": "string", "handover": false }
\`\`\``;

export function MarkdownEditorDemo() {
    const [text, setText] = useState(EDITED);
    const [note, setNote] = useState("");
    const [topLine, setTopLine] = useState(1);
    const editor = useRef<MarkdownEditorHandle>(null);
    const headings = useMemo(() => markdownOutline(text), [text]);
    return (
        <>
            <Spec
                name="MarkdownEditor"
                note="Prose in Markdown (a system prompt, a description): soft-wrapped Public Sans with the marks muted, headings in weight, code in mono. Sections fold by heading from the gutter or Cmd/Ctrl+Alt+[ and ], Cmd/Ctrl+F searches, Cmd/Ctrl+Z undoes. markdownOutline(text) lists the headings for a MarkdownContents beside it; ref.scrollToLine(line) jumps there and opens a fold around it."
            >
                <div className="grid gap-x-8 gap-y-5 lg:grid-cols-[14rem_minmax(0,1fr)]">
                    <MarkdownContents
                        headings={headings}
                        topLine={topLine}
                        onSelect={(heading) => editor.current?.scrollToLine(heading.line)}
                    />
                    <div className="flex h-96 flex-col gap-1.5">
                        <MarkdownEditor
                            ref={editor}
                            aria-label="Instructions"
                            value={text}
                            onValueChange={setText}
                            onTopLineChange={setTopLine}
                            maxLength={LIMIT}
                            fill
                        />
                        <Note>
                            {text.length} / {LIMIT} characters, {headings.length} headings
                        </Note>
                    </div>
                    <Field
                        id="markdown-short"
                        label="Growing with the text"
                        className="lg:col-start-2"
                    >
                        <MarkdownEditor
                            id="markdown-short"
                            value={note}
                            onValueChange={setNote}
                            placeholder="Describe what this model is for."
                            maxLines={8}
                        />
                    </Field>
                </div>
                <div className="mt-5">
                    <Api
                        items={[
                            {
                                name: "value / onValueChange, maxLength",
                                note: "Controlled text. maxLength cuts a paste to fit, like a textarea.",
                            },
                            {
                                name: "fill / minLines, maxLines",
                                note: "fill takes the parent's height and scrolls past the end; otherwise it grows with the text, then scrolls.",
                                value: "3 / 16",
                            },
                            {
                                name: "onTopLineChange",
                                note: "The first line in view, for MarkdownContents' topLine.",
                            },
                            {
                                name: "ref",
                                note: "focus(), insert(text), replace(text) and scrollToLine(line).",
                            },
                            {
                                name: "lineNumbers, autoFocus, placeholder, aria-*",
                                note: "No line numbers by default.",
                            },
                        ]}
                    />
                </div>
            </Spec>
            <Spec
                name="MarkdownDiff"
                note="What changed between two texts, read-only: added lines on --success-soft with the new words on a stronger tint, removed lines on --destructive-soft, an edit inside a line shown in place beside an --info bar, and long unchanged stretches collapsed to a row that opens on click."
            >
                <MarkdownDiff
                    aria-label="Changes to the instructions"
                    original={ORIGINAL}
                    value={text}
                    maxLines={24}
                />
                <div className="mt-5">
                    <Api
                        items={[
                            { name: "original / value", note: "The baseline and the new text." },
                            {
                                name: "collapseUnchanged",
                                note: "Keeps two lines around each change.",
                                value: "true",
                            },
                            {
                                name: "fill / minLines, maxLines",
                                note: "The editor's sizing.",
                            },
                        ]}
                    />
                </div>
            </Spec>
        </>
    );
}
