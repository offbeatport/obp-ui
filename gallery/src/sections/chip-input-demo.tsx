import { ChipInput, Field } from "obp-ui";
import { useState } from "react";
import { Api, Note, Spec } from "../kit";

export function ChipInputDemo() {
    const [labels, setLabels] = useState(["billing", "bug", "refund"]);
    const [empty, setEmpty] = useState<string[]>([]);
    return (
        <Spec
            name="ChipInput"
            note="A list of short values, such as labels or tags: each one a chip with an ×. Enter or a comma adds what was typed, a paste of a, b, c adds three, Backspace in the empty input removes the last chip."
        >
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2 lg:grid-cols-3">
                <Field id="ci-labels" label="Labels">
                    <ChipInput id="ci-labels" value={labels} onValueChange={setLabels} />
                </Field>
                <Field
                    id="ci-empty"
                    label="Empty and invalid"
                    error={empty.length < 2 ? "Add at least two labels." : undefined}
                >
                    <ChipInput
                        id="ci-empty"
                        value={empty}
                        invalid={empty.length < 2}
                        placeholder="billing, bug, refund"
                        onValueChange={setEmpty}
                    />
                </Field>
                <Field id="ci-disabled" label="Disabled">
                    <ChipInput
                        id="ci-disabled"
                        value={["hr", "finance"]}
                        disabled
                        onValueChange={() => undefined}
                    />
                </Field>
            </div>
            <div className="mt-4">
                <Note>
                    value: <span className="font-mono">{JSON.stringify(labels)}</span>
                </Note>
            </div>
            <div className="mt-5 border-t border-border-soft pt-4">
                <Api
                    items={[
                        {
                            name: "value · onValueChange",
                            note: "The chips, in order. A value already there is not added twice; what is still typed is added on blur.",
                        },
                        {
                            name: "invalid",
                            note: "Marks the edge in --destructive and sets aria-invalid on the input.",
                        },
                        {
                            name: "removeLabel",
                            note: "Names each × button. Default Remove <chip>.",
                        },
                        {
                            name: "keys",
                            note: "Arrow left from the start of the input moves onto the chips; arrows move between them, Backspace or Delete removes one, Escape returns to the input.",
                        },
                        {
                            name: "splitChips(text)",
                            note: "The same split on commas and new lines, for an app that stores the list as text.",
                        },
                    ]}
                />
            </div>
        </Spec>
    );
}
