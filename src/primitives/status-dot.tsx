import * as React from "react";

import { cn } from "../lib/cn";
import { Tooltip, TooltipContent, TooltipTrigger } from "./tooltip";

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
    sm: "size-3",
    md: "size-3.5",
    lg: "size-5",
    xl: "size-7",
    "2xl": "size-10",
};

const SETTLE_MS = 300;
const RING = 9;
const CIRCUMFERENCE = 2 * Math.PI * RING;
const QUEUED_GAP = CIRCUMFERENCE / 8;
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

function Comet({ state, className }: { state: "working" | "live" | "paused"; className?: string }) {
    const paint =
        state === "paused"
            ? "[--paint:color-mix(in_srgb,var(--tone)_45%,transparent)]"
            : "[--paint:var(--tone)]";
    return (
        <span className={cn(LAYER, paint, className)}>
            <span
                data-comet={state}
                className={cn(
                    "status-comet absolute inset-0 rounded-full",
                    state === "paused" && "-rotate-60",
                    state === "live" && "rotate-180",
                    state === "working" &&
                        "motion-safe:animate-[status-comet-spin_1.2s_linear_infinite]",
                    state === "live" &&
                        "motion-safe:animate-[status-comet-spin_3s_linear_infinite]",
                )}
            />
            <span className="absolute inset-[33%] rounded-full bg-[var(--paint)]" />
        </span>
    );
}

function Glyph({
    state,
    progress,
    className,
}: { state: StatusDotState; progress: number | null; className?: string }) {
    if (state === "working" && progress !== null) {
        return (
            <svg viewBox="0 0 24 24" className={cn(LAYER, className)} aria-hidden="true">
                <circle
                    cx="12"
                    cy="12"
                    r={RING}
                    strokeWidth="3.2"
                    className="fill-none stroke-[var(--tone)] opacity-35"
                />
                {progress > 0 && (
                    <circle
                        cx="12"
                        cy="12"
                        r={RING}
                        strokeWidth="3.2"
                        strokeLinecap="round"
                        strokeDasharray={`${(CIRCUMFERENCE * progress) / 100} ${CIRCUMFERENCE}`}
                        transform="rotate(-90 12 12)"
                        className="fill-none stroke-[var(--tone)]"
                    />
                )}
                <circle cx="12" cy="12" r="4.1" className="fill-[var(--tone)]" />
            </svg>
        );
    }
    if (state === "working" || state === "live" || state === "paused") {
        return <Comet state={state} className={className} />;
    }
    return (
        <svg viewBox="0 0 24 24" className={cn(LAYER, className)} aria-hidden="true">
            <StillMark state={state} />
        </svg>
    );
}

function StillMark({ state }: { state: "ready" | "queued" | "failed" | "stopped" }) {
    if (state === "queued") {
        return (
            <circle
                cx="12"
                cy="12"
                r={RING}
                strokeWidth="2.4"
                strokeLinecap="round"
                strokeDasharray={`0.01 ${QUEUED_GAP - 0.01}`}
                transform="rotate(-90 12 12)"
                className="fill-none stroke-[var(--tone)]"
            />
        );
    }
    if (state === "failed") {
        return (
            <>
                <circle
                    cx="12"
                    cy="12"
                    r={RING}
                    strokeWidth="2.4"
                    className="fill-none stroke-[var(--tone)] opacity-35"
                />
                <path
                    d="M12 7.2v6"
                    strokeWidth="2.8"
                    strokeLinecap="round"
                    className="fill-none stroke-[var(--tone)]"
                />
                <circle cx="12" cy="16.6" r="1.6" className="fill-[var(--tone)]" />
            </>
        );
    }
    if (state === "stopped") {
        return (
            <circle
                cx="12"
                cy="12"
                r={RING}
                strokeWidth="3"
                className="fill-none stroke-[var(--tone)]"
            />
        );
    }
    return (
        <>
            <circle
                cx="12"
                cy="12"
                r={RING}
                strokeWidth="3.2"
                className="fill-none stroke-[var(--tone)] opacity-35"
            />
            <circle cx="12" cy="12" r="4.6" className="fill-[var(--tone)]" />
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
    return (
        <Tooltip>
            <TooltipTrigger asChild>
                <span
                    data-slot="status-dot"
                    data-state={state}
                    data-tone={tone}
                    data-progress={percent ?? undefined}
                    role={spoken ? "img" : undefined}
                    aria-label={spoken}
                    aria-hidden={spoken ? undefined : true}
                    className={cn(
                        "relative inline-block shrink-0",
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
                            className={outgoing}
                        />
                    )}
                    <Glyph
                        key={state}
                        state={state}
                        progress={percent}
                        className={from ? FADE_IN : undefined}
                    />
                </span>
            </TooltipTrigger>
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
