"use client";

import { Tooltip as TooltipPrimitive } from "@base-ui/react/tooltip";
import * as React from "react";

import {
    type StringClassName,
    asChildProps,
    asChildRender,
    asChildVoid,
    collisionAvoidanceFor,
    stickyFor,
} from "../lib/base-ui-compat";
import { cn } from "../lib/cn";

const TooltipDelayContext = React.createContext<number | undefined>(undefined);
const TooltipDisableHoverableContext = React.createContext<boolean | undefined>(undefined);
const TooltipSkipDelayContext = React.createContext<number | undefined>(undefined);
const TooltipCloseDelayContext = React.createContext<number | undefined>(undefined);
const InsideTooltipTriggerContext = React.createContext(false);

function useInsideTooltipTrigger(): boolean {
    return React.useContext(InsideTooltipTriggerContext);
}

type TooltipProviderProps = Omit<
    React.ComponentProps<typeof TooltipPrimitive.Provider>,
    "delay" | "timeout"
> & {
    delayDuration?: number;
    skipDelayDuration?: number;
    disableHoverableContent?: boolean;
};

function TooltipProvider({
    delayDuration = 0,
    skipDelayDuration = 300,
    disableHoverableContent,
    closeDelay,
    children,
    ...props
}: TooltipProviderProps) {
    return (
        <TooltipPrimitive.Provider
            data-slot="tooltip-provider"
            delay={delayDuration}
            timeout={skipDelayDuration}
            closeDelay={closeDelay}
            {...props}
        >
            <TooltipDisableHoverableContext.Provider value={disableHoverableContent}>
                <TooltipSkipDelayContext.Provider value={skipDelayDuration}>
                    <TooltipCloseDelayContext.Provider value={closeDelay}>
                        {children}
                    </TooltipCloseDelayContext.Provider>
                </TooltipSkipDelayContext.Provider>
            </TooltipDisableHoverableContext.Provider>
        </TooltipPrimitive.Provider>
    );
}

type TooltipProps = React.ComponentProps<typeof TooltipPrimitive.Root> & {
    delayDuration?: number;
    disableHoverableContent?: boolean;
};

function Tooltip({ delayDuration, disableHoverableContent, children, ...props }: TooltipProps) {
    const providerDisableHoverableContent = React.useContext(TooltipDisableHoverableContext);
    const providerSkipDelayDuration = React.useContext(TooltipSkipDelayContext);
    const providerCloseDelay = React.useContext(TooltipCloseDelayContext);

    const root = (
        <TooltipPrimitive.Root
            data-slot="tooltip"
            disableHoverablePopup={disableHoverableContent ?? providerDisableHoverableContent}
            {...props}
        >
            {children}
        </TooltipPrimitive.Root>
    );

    return (
        <TooltipDelayContext.Provider value={delayDuration}>
            {delayDuration === undefined ? (
                root
            ) : (
                <TooltipPrimitive.Provider
                    delay={delayDuration}
                    timeout={providerSkipDelayDuration}
                    closeDelay={providerCloseDelay}
                >
                    {root}
                </TooltipPrimitive.Provider>
            )}
        </TooltipDelayContext.Provider>
    );
}

type TooltipTriggerProps = StringClassName<
    React.ComponentProps<typeof TooltipPrimitive.Trigger>
> & {
    asChild?: boolean;
};

function TooltipTrigger({ asChild = false, children, ...props }: TooltipTriggerProps) {
    const delay = React.useContext(TooltipDelayContext);

    if (asChildVoid(asChild, children)) {
        return null;
    }

    return (
        <InsideTooltipTriggerContext.Provider value={true}>
            <TooltipPrimitive.Trigger
                data-slot="tooltip-trigger"
                delay={delay}
                {...props}
                {...asChildProps(asChild, children)}
            />
        </InsideTooltipTriggerContext.Provider>
    );
}

type TooltipContentProps = StringClassName<React.ComponentProps<typeof TooltipPrimitive.Popup>> &
    Pick<
        React.ComponentProps<typeof TooltipPrimitive.Positioner>,
        | "align"
        | "alignOffset"
        | "anchor"
        | "arrowPadding"
        | "collisionAvoidance"
        | "collisionBoundary"
        | "collisionPadding"
        | "disableAnchorTracking"
        | "positionMethod"
        | "side"
        | "sideOffset"
    > & {
        asChild?: boolean;
        forceMount?: boolean;
        avoidCollisions?: boolean;
        sticky?: boolean | "partial" | "always";
    };

function TooltipContent({
    className,
    sideOffset = 6,
    side,
    align,
    alignOffset,
    anchor,
    arrowPadding,
    avoidCollisions,
    collisionAvoidance,
    collisionBoundary,
    collisionPadding,
    disableAnchorTracking,
    positionMethod,
    sticky,
    forceMount,
    asChild = false,
    children,
    ...props
}: TooltipContentProps) {
    const render = asChildRender(asChild, children);

    if (asChildVoid(asChild, children)) {
        return null;
    }

    return (
        <TooltipPrimitive.Portal keepMounted={forceMount}>
            <TooltipPrimitive.Positioner
                className="z-50"
                side={side}
                sideOffset={sideOffset}
                align={align}
                alignOffset={alignOffset}
                anchor={anchor}
                arrowPadding={arrowPadding}
                collisionAvoidance={collisionAvoidanceFor(avoidCollisions, collisionAvoidance)}
                collisionBoundary={collisionBoundary}
                collisionPadding={collisionPadding}
                disableAnchorTracking={disableAnchorTracking}
                positionMethod={positionMethod}
                sticky={stickyFor(sticky)}
            >
                <TooltipPrimitive.Popup
                    data-slot="tooltip-content"
                    className={cn(
                        "relative w-fit rounded-md border border-tooltip-border bg-tooltip px-2 py-1 text-sm text-balance text-tooltip-foreground",
                        "transition-opacity duration-100 data-ending-style:opacity-0 data-instant:transition-none data-starting-style:opacity-0",
                        "data-[side=bottom]:data-starting-style:-translate-y-2 data-[side=left]:data-starting-style:translate-x-2 data-[side=right]:data-starting-style:-translate-x-2 data-[side=top]:data-starting-style:translate-y-2",
                        className,
                    )}
                    {...props}
                    {...(render ? { render } : {})}
                >
                    {render ? undefined : (
                        <>
                            {children}
                            <TooltipPrimitive.Arrow className="z-50 size-2.5 rotate-45 rounded-[2px] border-tooltip-border bg-tooltip data-[side=bottom]:top-[-4px] data-[side=bottom]:border-t data-[side=bottom]:border-l data-[side=left]:right-[-4px] data-[side=left]:border-t data-[side=left]:border-r data-[side=right]:left-[-4px] data-[side=right]:border-b data-[side=right]:border-l data-[side=top]:bottom-[-4px] data-[side=top]:border-r data-[side=top]:border-b" />
                        </>
                    )}
                </TooltipPrimitive.Popup>
            </TooltipPrimitive.Positioner>
        </TooltipPrimitive.Portal>
    );
}

export { Tooltip, TooltipTrigger, TooltipContent, TooltipProvider, useInsideTooltipTrigger };
