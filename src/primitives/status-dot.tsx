import * as React from "react";

import { cn } from "../lib/cn";
import { Tooltip, TooltipContent, TooltipTrigger, useInsideTooltipTrigger } from "./tooltip";

export type StatusDotTone = "success" | "warning" | "destructive" | "info" | "neutral" | "muted";

export type StatusDotState =
    | "working"
    | "live"
    | "ready"
    | "queued"
    | "paused"
    | "failed"
    | "stopped";

export type StatusDotSize = "sm" | "md" | "lg" | "xl" | "2xl";

const TONE: Record<StatusDotTone, string> = {
    success: "[--tone:var(--success)]",
    warning: "[--tone:var(--warning)]",
    destructive: "[--tone:var(--destructive)]",
    info: "[--tone:var(--info)]",
    neutral: "[--tone:var(--neutral)]",
    muted: "[--tone:var(--faint)]",
};

const STATE_TONE: Record<StatusDotState, StatusDotTone> = {
    working: "info",
    live: "success",
    ready: "success",
    queued: "muted",
    paused: "info",
    failed: "destructive",
    stopped: "muted",
};

const STATE_WORD: Record<StatusDotState, string> = {
    working: "Working",
    live: "Live",
    ready: "Ready",
    queued: "Queued",
    paused: "Paused",
    failed: "Failed",
    stopped: "Stopped",
};

const ONGOING: ReadonlySet<StatusDotState> = new Set(["working", "live", "queued", "paused"]);

const SIZE: Record<StatusDotSize, string> = {
    sm: "size-3.5",
    md: "size-4",
    lg: "size-5",
    xl: "size-7",
    "2xl": "size-10",
};

type Shape = {
    ring: number;
    track: number;
    trackFade: string;
    readyDot: number;
    progressCore: number;
    queuedDots: number;
    queuedStroke: number;
    failedStroke: number;
    bangStroke: number;
    bangDot: number;
    stoppedStroke: number;
    comet: string;
    core: string;
    heavy: boolean;
};

const FINE: Shape = {
    ring: 9,
    track: 3.2,
    trackFade: "opacity-35",
    readyDot: 4.6,
    progressCore: 4.1,
    queuedDots: 8,
    queuedStroke: 2.4,
    failedStroke: 2.2,
    bangStroke: 2.6,
    bangDot: 1.5,
    stoppedStroke: 3,
    comet: "status-comet",
    core: "inset-[33%]",
    heavy: false,
};

const HEAVY: Shape = {
    ring: 8.6,
    track: 4.2,
    trackFade: "opacity-40",
    readyDot: 5.2,
    progressCore: 4.6,
    queuedDots: 6,
    queuedStroke: 3.6,
    failedStroke: 2.8,
    bangStroke: 3.2,
    bangDot: 1.8,
    stoppedStroke: 4,
    comet: "status-comet-heavy",
    core: "inset-[30%]",
    heavy: true,
};

const SHAPE: Record<StatusDotSize, Shape> = {
    sm: HEAVY,
    md: HEAVY,
    lg: FINE,
    xl: FINE,
    "2xl": FINE,
};

const SETTLE_MS = 300;
const FAILED_RING = 8.9;
const TEXT_LINE = "before:h-[0.68em] before:w-0 before:shrink-0 before:content-['']";
const LAYER = "absolute inset-0 size-full";
const FADE_IN = "motion-safe:animate-[status-dot-in_300ms_ease-out_both]";
const FADE_OUT = "motion-reduce:hidden motion-safe:animate-[status-dot-out_300ms_ease-in_both]";
const SETTLE = "motion-reduce:hidden motion-safe:animate-[status-comet-settle_300ms_ease-out_both]";

type StatusDotProps = Omit<React.ComponentProps<"span">, "children"> & {
    state?: StatusDotState;
    tone?: StatusDotTone;
    active?: boolean;
    waiting?: boolean;
    progress?: number | null;
    size?: StatusDotSize;
    label?: string;
    since?: Date | string | number | null;
    detail?: string | null;
};

function clampPercent(value: number): number {
    return Math.min(100, Math.max(0, value));
}

function legacyState(tone: StatusDotTone | undefined, active: boolean, waiting: boolean) {
    if (waiting) {
        return "queued";
    }
    if (active) {
        return tone === "success" ? "live" : "working";
    }
    if (tone === "muted") {
        return "stopped";
    }
    if (tone === "destructive") {
        return "failed";
    }
    return "ready";
}

function resolveState(
    state: StatusDotState | undefined,
    tone: StatusDotTone | undefined,
    active: boolean,
    waiting: boolean,
    progress: number | null,
): StatusDotState {
    if (state) {
        return state;
    }
    if (progress !== null && !waiting) {
        return "working";
    }
    return legacyState(tone, active, waiting);
}

function spokenLabel(label: string | undefined, progress: number | null): string | undefined {
    if (!label) {
        return undefined;
    }
    return progress === null ? label : `${label}, ${Math.round(progress)}%`;
}

function elapsedText(from: number, now: number): string {
    const seconds = Math.max(0, Math.round((now - from) / 1000));
    if (seconds < 60) {
        return `${seconds} s`;
    }
    const minutes = Math.floor(seconds / 60);
    if (minutes < 60) {
        return `${minutes} min`;
    }
    const hours = Math.floor(minutes / 60);
    if (hours < 48) {
        return `${hours} h`;
    }
    return `${Math.floor(hours / 24)} d`;
}

function sinceTime(since: StatusDotProps["since"]): number | null {
    if (since === null || since === undefined || since === "") {
        return null;
    }
    const time = since instanceof Date ? since.getTime() : new Date(since).getTime();
    return Number.isNaN(time) ? null : time;
}

function statusDotTip({
    state,
    label,
    progress,
    since,
    detail,
    now = Date.now(),
}: {
    state: StatusDotState;
    label?: string;
    progress?: number | null;
    since?: StatusDotProps["since"];
    detail?: string | null;
    now?: number;
}): string {
    const name = label || STATE_WORD[state];
    const head =
        progress === null || progress === undefined ? name : `${name} ${Math.round(progress)}%`;
    const from = sinceTime(since);
    const elapsed = from === null ? null : elapsedText(from, now);
    const timed =
        elapsed === null ? head : `${head} · ${elapsed}${ONGOING.has(state) ? "" : " ago"}`;
    return detail ? `${timed}: ${detail}` : timed;
}

function hasTransition(from: StatusDotState, to: StatusDotState): boolean {
    return (from === "queued" && to === "working") || (from === "working" && to === "ready");
}

function usePreviousState(state: StatusDotState): StatusDotState | null {
    const [from, setFrom] = React.useState<StatusDotState | null>(null);
    const previous = React.useRef(state);
    React.useEffect(() => {
        const before = previous.current;
        previous.current = state;
        if (!hasTransition(before, state)) {
            setFrom(null);
            return;
        }
        setFrom(before);
        const timer = window.setTimeout(() => setFrom(null), SETTLE_MS);
        return () => window.clearTimeout(timer);
    }, [state]);
    return from;
}

function arcPair(radius: number, halfAngle: number) {
    const angle = (halfAngle * Math.PI) / 180;
    const dx = Number((radius * Math.cos(angle)).toFixed(2));
    const dy = Number((radius * Math.sin(angle)).toFixed(2));
    const right = Number((12 + dx).toFixed(2));
    const left = Number((12 - dx).toFixed(2));
    const top = Number((12 - dy).toFixed(2));
    const bottom = Number((12 + dy).toFixed(2));
    return [
        `M ${right} ${top} A ${radius} ${radius} 0 0 1 ${right} ${bottom}`,
        `M ${left} ${bottom} A ${radius} ${radius} 0 0 1 ${left} ${top}`,
    ];
}

const BROADCAST_HEAVY = arcPair(8.2, 44);
const BROADCAST_INNER = arcPair(6.8, 42);
const BROADCAST_OUTER = arcPair(10.2, 46);
const ARC = "fill-none stroke-[var(--tone)]";

function Arcs({ paths, width, className }: { paths: string[]; width: number; className?: string }) {
    return (
        <>
            {paths.map((path) => (
                <path
                    key={path}
                    d={path}
                    strokeWidth={width}
                    strokeLinecap="round"
                    className={cn(ARC, className)}
                />
            ))}
        </>
    );
}

function Broadcast({ shape, className }: { shape: Shape; className?: string }) {
    if (shape.heavy) {
        return (
            <svg
                viewBox="0 0 24 24"
                className={cn(LAYER, className)}
                aria-hidden="true"
                data-broadcast="heavy"
            >
                <g className="[transform-box:fill-box] origin-center motion-reduce:hidden motion-safe:animate-[status-broadcast-wave_2.6s_ease-out_infinite]">
                    <Arcs paths={BROADCAST_HEAVY} width={2.2} />
                </g>
                <Arcs paths={BROADCAST_HEAVY} width={2.8} className="opacity-90" />
                <circle cx="12" cy="12" r={4} className="fill-[var(--tone)]" />
            </svg>
        );
    }
    return (
        <svg
            viewBox="0 0 24 24"
            className={cn(LAYER, className)}
            aria-hidden="true"
            data-broadcast="fine"
        >
            <g className="[transform-box:fill-box] origin-center motion-reduce:opacity-45 motion-safe:animate-[status-broadcast-outer_2.6s_ease-out_infinite]">
                <Arcs paths={BROADCAST_OUTER} width={2} />
            </g>
            <g className="motion-reduce:opacity-95 motion-safe:animate-[status-broadcast-inner_2.6s_ease-in-out_infinite]">
                <Arcs paths={BROADCAST_INNER} width={2.2} />
            </g>
            <circle cx="12" cy="12" r={3.4} className="fill-[var(--tone)]" />
        </svg>
    );
}

function Comet({
    state,
    shape,
    className,
}: { state: "working" | "paused"; shape: Shape; className?: string }) {
    const paint =
        state === "paused"
            ? "[--paint:color-mix(in_srgb,var(--tone)_45%,transparent)]"
            : "[--paint:var(--tone)]";
    return (
        <span className={cn(LAYER, paint, className)}>
            <span
                data-comet={state}
                className={cn(
                    shape.comet,
                    "absolute inset-0 rounded-full",
                    state === "paused" && "-rotate-60",
                    state === "working" &&
                        "motion-safe:animate-[status-comet-spin_1.2s_linear_infinite]",
                )}
            />
            <span className={cn("absolute rounded-full bg-[var(--paint)]", shape.core)} />
        </span>
    );
}

function Glyph({
    state,
    progress,
    shape,
    className,
}: { state: StatusDotState; progress: number | null; shape: Shape; className?: string }) {
    if (state === "working" && progress !== null) {
        const around = 2 * Math.PI * shape.ring;
        return (
            <svg viewBox="0 0 24 24" className={cn(LAYER, className)} aria-hidden="true">
                <circle
                    cx="12"
                    cy="12"
                    r={shape.ring}
                    strokeWidth={shape.track}
                    className={cn("fill-none stroke-[var(--tone)]", shape.trackFade)}
                />
                {progress > 0 && (
                    <circle
                        cx="12"
                        cy="12"
                        r={shape.ring}
                        strokeWidth={shape.track}
                        strokeLinecap="round"
                        strokeDasharray={`${(around * progress) / 100} ${around}`}
                        transform="rotate(-90 12 12)"
                        className="fill-none stroke-[var(--tone)]"
                    />
                )}
                <circle cx="12" cy="12" r={shape.progressCore} className="fill-[var(--tone)]" />
            </svg>
        );
    }
    if (state === "live") {
        return <Broadcast shape={shape} className={className} />;
    }
    if (state === "working" || state === "paused") {
        return <Comet state={state} shape={shape} className={className} />;
    }
    return (
        <svg viewBox="0 0 24 24" className={cn(LAYER, className)} aria-hidden="true">
            <StillMark state={state} shape={shape} />
        </svg>
    );
}

function StillMark({
    state,
    shape,
}: { state: "ready" | "queued" | "failed" | "stopped"; shape: Shape }) {
    if (state === "queued") {
        const gap = (2 * Math.PI * shape.ring) / shape.queuedDots;
        return (
            <g className="origin-[12px_12px] motion-safe:animate-[status-comet-spin_9s_linear_infinite]">
                <circle
                    cx="12"
                    cy="12"
                    r={shape.ring}
                    strokeWidth={shape.queuedStroke}
                    strokeLinecap="round"
                    strokeDasharray={`0.01 ${gap - 0.01}`}
                    transform="rotate(-90 12 12)"
                    className="fill-none stroke-[var(--tone)]"
                />
            </g>
        );
    }
    if (state === "failed") {
        return (
            <>
                <circle
                    cx="12"
                    cy="12"
                    r={FAILED_RING}
                    strokeWidth={shape.failedStroke}
                    className="fill-none stroke-[var(--tone)]"
                />
                <path
                    d="M12 7v6"
                    strokeWidth={shape.bangStroke}
                    strokeLinecap="round"
                    className="fill-none stroke-[var(--tone)]"
                />
                <circle cx="12" cy="16.8" r={shape.bangDot} className="fill-[var(--tone)]" />
            </>
        );
    }
    if (state === "stopped") {
        return (
            <circle
                cx="12"
                cy="12"
                r={shape.ring}
                strokeWidth={shape.stoppedStroke}
                className="fill-none stroke-[var(--tone)]"
            />
        );
    }
    return (
        <>
            <circle
                cx="12"
                cy="12"
                r={shape.ring}
                strokeWidth={shape.track}
                className={cn("fill-none stroke-[var(--tone)]", shape.trackFade)}
            />
            <circle cx="12" cy="12" r={shape.readyDot} className="fill-[var(--tone)]" />
        </>
    );
}

function StatusDot({
    state: stateProp,
    tone: toneProp,
    active = false,
    waiting = false,
    progress = null,
    size = "md",
    label,
    since,
    detail,
    className,
    ...props
}: StatusDotProps) {
    const state = resolveState(stateProp, toneProp, active, waiting, progress);
    const percent = progress === null || state !== "working" ? null : clampPercent(progress);
    const tone = toneProp ?? STATE_TONE[state];
    const spoken = spokenLabel(label, percent);
    const from = usePreviousState(state);
    const outgoing = from === "working" ? SETTLE : FADE_OUT;
    const insideTip = useInsideTooltipTrigger();
    const shape = SHAPE[size];
    const dot = (
        <span
            data-slot="status-dot"
            data-state={state}
            data-tone={tone}
            data-progress={percent ?? undefined}
            role={spoken ? "img" : undefined}
            aria-label={spoken}
            aria-hidden={spoken ? undefined : true}
            className={cn(
                "relative inline-flex shrink-0 items-center",
                TEXT_LINE,
                SIZE[size],
                TONE[tone],
                className,
            )}
            {...props}
        >
            {from && (
                <Glyph
                    key={`from-${from}`}
                    state={from}
                    progress={null}
                    shape={shape}
                    className={outgoing}
                />
            )}
            <Glyph
                key={state}
                state={state}
                progress={percent}
                shape={shape}
                className={from ? FADE_IN : undefined}
            />
        </span>
    );
    if (insideTip) {
        return dot;
    }
    return (
        <Tooltip>
            <TooltipTrigger asChild>{dot}</TooltipTrigger>
            <TooltipContent>
                <StatusDotTipText
                    state={state}
                    label={label}
                    progress={percent}
                    since={since}
                    detail={detail}
                />
            </TooltipContent>
        </Tooltip>
    );
}

function StatusDotTipText(props: Parameters<typeof statusDotTip>[0]) {
    return statusDotTip(props);
}

export { StatusDot, statusDotTip, type StatusDotProps };
