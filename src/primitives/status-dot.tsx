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

function Comet({
    state,
    shape,
    className,
}: { state: "working" | "live" | "paused"; shape: Shape; className?: string }) {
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
                    state === "live" && "rotate-180",
                    state === "working" &&
                        "motion-safe:animate-[status-comet-spin_1.2s_linear_infinite]",
                    state === "live" &&
                        "motion-safe:animate-[status-comet-spin_3s_linear_infinite]",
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
    if (state === "working" || state === "live" || state === "paused") {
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
