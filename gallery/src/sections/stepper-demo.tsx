import { Stepper, StepperItem } from "obp-ui";
import { Api, Spec } from "../kit";

export function StepperDemo() {
    return (
        <Spec
            name="Stepper"
            note="Steps in order: a numbered circle per step joined by a line, the title and its summary beside it, and the step's own content open below. The circle says the state: filled when the step is on, plain when off, a tick when done, amber or red when it needs a look."
        >
            <div className="max-w-md">
                <Stepper>
                    <StepperItem
                        index={1}
                        title="Rows"
                        summary="Skips rows without an answer"
                        state="on"
                    >
                        <p className="text-sm text-muted-foreground">The step's form goes here.</p>
                    </StepperItem>
                    <StepperItem index={2} title="Labels" summary="As they are" />
                    <StepperItem index={3} title="Text" summary="Strips HTML" state="done" />
                    <StepperItem
                        index={4}
                        title="Personal data"
                        summary="Two patterns do not compile"
                        state="error"
                    />
                </Stepper>
            </div>
            <div className="mt-5 border-t border-border-soft pt-4">
                <Api
                    items={[
                        {
                            name: "index · title · summary",
                            note: "The number in the circle, the step's name and one line on what it does now.",
                        },
                        {
                            name: "state",
                            note: "on, off, done, warning or error; colours the circle and the summary.",
                        },
                        {
                            name: "action",
                            note: "A control on the right of the title, such as a switch.",
                        },
                    ]}
                />
            </div>
        </Spec>
    );
}
