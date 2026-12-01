import type * as React from "react";

import { cn } from "../lib/cn";
import { Label } from "./label";

type FieldProps = {
    id: string;
    label: React.ReactNode;
    action?: React.ReactNode;
    hint?: React.ReactNode;
    error?: React.ReactNode;
    className?: string;
    children: React.ReactNode;
};

function Field({ id, label, action, hint, error, className, children }: FieldProps) {
    return (
        <div data-slot="field" className={cn("flex flex-col gap-label", className)}>
            {action ? (
                <div className="flex items-baseline justify-between gap-3">
                    <Label htmlFor={id}>{label}</Label>
                    {action}
                </div>
            ) : (
                <Label htmlFor={id}>{label}</Label>
            )}
            {children}
            {hint && <p className="text-sm text-muted-foreground">{hint}</p>}
            {error && <p className="text-sm text-destructive">{error}</p>}
        </div>
    );
}

function FieldGroup({ className, ...props }: React.ComponentProps<"div">) {
    return (
        <div
            data-slot="field-group"
            className={cn("flex flex-col gap-field", className)}
            {...props}
        />
    );
}

export { Field, FieldGroup, type FieldProps };
