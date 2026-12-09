"use client";

import { useRender } from "@base-ui/react/use-render";
import { IconLoader2 } from "@tabler/icons-react";
import { type VariantProps, cva } from "class-variance-authority";
import type * as React from "react";

import { asChildRender, asChildVoid } from "../lib/base-ui-compat";
import { cn } from "../lib/cn";

const buttonVariants = cva(
    "inline-flex shrink-0 items-center justify-center gap-1.5 rounded-md text-base font-medium whitespace-nowrap outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-1 focus-visible:ring-offset-background disabled:pointer-events-none disabled:opacity-50 aria-invalid:border-destructive aria-invalid:ring-destructive [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4",
    {
        variants: {
            variant: {
                default:
                    "button-edge relative bg-primary text-primary-foreground hover:bg-primary/90",
                destructive:
                    "button-edge relative bg-destructive-fill text-destructive-fill-foreground hover:bg-destructive-fill/90 focus-visible:ring-destructive",
                outline: "border border-control-border bg-card text-foreground hover:bg-secondary",
                "destructive-outline":
                    "border border-destructive/50 bg-card text-destructive hover:bg-destructive/10 focus-visible:ring-destructive",
                secondary:
                    "button-edge relative border border-input bg-secondary text-secondary-foreground hover:bg-border-soft",
                success:
                    "button-edge relative bg-success text-success-foreground hover:bg-success/90",
                ghost: "text-foreground hover:bg-secondary",
                link: "text-primary underline-offset-4 hover:underline",
            },
            size: {
                default: "h-8 px-3 has-[>svg,>[data-button-label]>svg]:px-2.5",
                xs: "h-6 gap-1 px-2 text-xs has-[>svg,>[data-button-label]>svg]:px-1.5 [&_svg:not([class*='size-'])]:size-3",
                sm: "h-7 gap-1 px-2.5 has-[>svg,>[data-button-label]>svg]:px-2",
                lg: "h-9 px-4 has-[>svg,>[data-button-label]>svg]:px-3",
                xl: "h-11 px-5 text-lg has-[>svg,>[data-button-label]>svg]:px-4 [&_svg:not([class*='size-'])]:size-5",
                icon: "size-8",
                "icon-xs": "size-6 [&_svg:not([class*='size-'])]:size-3",
                "icon-sm": "size-7",
                "icon-lg": "size-9",
            },
        },
        defaultVariants: {
            variant: "default",
            size: "default",
        },
    },
);

function Button({
    className,
    variant = "default",
    size = "default",
    asChild = false,
    loading = false,
    disabled,
    children,
    ...props
}: React.ComponentProps<"button"> &
    VariantProps<typeof buttonVariants> & {
        asChild?: boolean;
        loading?: boolean;
    }) {
    const spinning = loading && !asChild;
    return useRender({
        defaultTagName: "button",
        render: asChildRender(asChild, children),
        enabled: !asChildVoid(asChild, children),
        props: {
            "data-slot": "button",
            "data-variant": variant,
            "data-size": size,
            "data-loading": loading || undefined,
            "aria-busy": loading || undefined,
            className: cn(
                buttonVariants({ variant, size, className }),
                spinning && "relative disabled:opacity-100",
            ),
            type: props.type,
            disabled: disabled || loading,
            ...props,
            ...(asChild ? {} : { children: spinning ? <Spinning>{children}</Spinning> : children }),
        },
    });
}

function Spinning({ children }: { children: React.ReactNode }) {
    return (
        <>
            <span data-button-label="" className="invisible contents">
                {children}
            </span>
            <span className="absolute inset-0 flex items-center justify-center">
                <IconLoader2 className="animate-spin motion-reduce:animate-none" />
            </span>
        </>
    );
}

export { Button, buttonVariants };
