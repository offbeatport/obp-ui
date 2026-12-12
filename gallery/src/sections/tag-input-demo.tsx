import { Field, TagInput } from "obp-ui";
import { useState } from "react";
import { Api, Note, Spec } from "../kit";

const IN_USE = ["team:fraud", "team:support", "region:eu", "pii", "gold", "draft", "owner:ana"];

export function TagInputDemo() {
    const [tags, setTags] = useState(["team:fraud", "region:eu", "gold"]);
    return (
        <Spec
            name="TagInput"
            note="Tags on top of ChipInput: each tag has a dot in a colour of its own, the same colour for every tag with the same key, and key:value tags show the key in grey. Typing offers the tags already in use; arrows move through them and Enter takes one."
        >
            <div className="grid gap-x-8 gap-y-5 sm:grid-cols-2">
                <Field id="ti-tags" label="Tags">
                    <TagInput
                        id="ti-tags"
                        value={tags}
                        suggestions={IN_USE}
                        max={20}
                        onValueChange={setTags}
                    />
                </Field>
            </div>
            <div className="mt-4">
                <Note>
                    value: <span className="font-mono">{JSON.stringify(tags)}</span>
                </Note>
            </div>
            <div className="mt-5 border-t border-border-soft pt-4">
                <Api
                    items={[
                        {
                            name: "suggestions",
                            note: "Tags to offer as the user types, such as the tags already in use. Tags already added are left out.",
                        },
                        {
                            name: "max",
                            note: "The most tags; the input stops adding at the limit.",
                        },
                        {
                            name: "normalTag(tag)",
                            note: "Collapses spaces and lowercases the key of key:value, as TagInput does on add.",
                        },
                        {
                            name: "TagChip",
                            note: "The same tag look for showing tags outside an input.",
                        },
                    ]}
                />
            </div>
        </Spec>
    );
}
