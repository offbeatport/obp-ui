import {
    IconAdjustmentsHorizontal,
    IconCheck,
    IconDeviceFloppy,
    IconGauge,
    IconPlus,
    IconRobot,
    IconRocket,
    IconShieldCheck,
    IconSparkles,
    IconTrash,
} from "@tabler/icons-react";
import {
    Badge,
    Busy,
    Button,
    Card,
    CardAction,
    CardContent,
    CardDescription,
    CardFooter,
    CardHeader,
    CardTitle,
    Checkbox,
    CheckboxField,
    CheckboxSelect,
    type CheckedState,
    ColorField,
    ColorPicker,
    Dialog,
    DialogClose,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
    DialogTrigger,
    DropZone,
    DropdownMenu,
    DropdownMenuCheckboxItem,
    DropdownMenuContent,
    DropdownMenuGroup,
    DropdownMenuItem,
    DropdownMenuLabel,
    DropdownMenuPortal,
    DropdownMenuRadioGroup,
    DropdownMenuRadioItem,
    DropdownMenuSeparator,
    DropdownMenuShortcut,
    DropdownMenuSub,
    DropdownMenuSubContent,
    DropdownMenuSubTrigger,
    DropdownMenuTrigger,
    Field,
    FieldGroup,
    InfoTip,
    Input,
    Kbd,
    KbdHint,
    Label,
    Popover,
    PopoverContent,
    PopoverTrigger,
    RadioCard,
    RadioCards,
    RadioGroup,
    RadioGroupItem,
    ScrollArea,
    ScrollBar,
    SearchInput,
    Select,
    SelectContent,
    SelectGroup,
    SelectItem,
    SelectLabel,
    SelectSeparator,
    SelectTrigger,
    SelectValue,
    Separator,
    Skeleton,
    StatusDot,
    type StatusDotSize,
    type StatusDotState,
    Switch,
    Table,
    TableBody,
    TableCaption,
    TableCell,
    TableFooter,
    TableHead,
    TableHeader,
    TableRow,
    Tabs,
    TabsContent,
    TabsList,
    TabsTrigger,
    Textarea,
    ToastProvider,
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
    contrastRatio,
    readableOn,
} from "obp-ui";
import { useToast } from "obp-ui";
import { Fragment, useState } from "react";
import { Api, Cell, Note, Row, Spec } from "../kit";
import { ChipInputDemo } from "./chip-input-demo";
import { CodeBlockDemo } from "./code-block-demo";
import { JsonEditorDemo } from "./json-editor-demo";
import { MarkdownEditorDemo } from "./markdown-editor-demo";
import { NumberFieldDemo } from "./number-field-demo";
import { OptionalNumberFieldDemo, SliderDemo } from "./optional-number-field-demo";
import { PickDialogDemo, SearchListDemo } from "./search-list-demo";
import { SearchMenuDemo } from "./search-menu-demo";
import { SettingsRowDemo } from "./settings-row-demo";
import { CollapsibleDemo, SheetDemo } from "./sheet-demo";
import { SqlEditorDemo } from "./sql-editor-demo";
import { StepperDemo } from "./stepper-demo";
import { TabbedSearchListDemo } from "./tabbed-search-list-demo";
import { TagInputDemo } from "./tag-input-demo";

function ToastDemo() {
    const toast = useToast();
    return (
        <Row>
            <Button
                variant="outline"
                onClick={() =>
                    toast({
                        title: "Model added",
                        description: "Qwen3 1.7B is downloading.",
                        tone: "success",
                    })
                }
            >
                Success
            </Button>
            <Button
                variant="outline"
                onClick={() =>
                    toast({
                        title: "Disk is 90% full",
                        description: "Training pauses at 95%.",
                        tone: "warning",
                    })
                }
            >
                Warning
            </Button>
            <Button
                variant="outline"
                onClick={() =>
                    toast({
                        title: "The model was not added",
                        description: "The download stopped at 41%: connection reset by peer.",
                        tone: "destructive",
                    })
                }
            >
                Error
            </Button>
            <Button
                variant="outline"
                onClick={() =>
                    toast({
                        title: "Deleted support-triage",
                        action: {
                            label: "Undo",
                            onClick: () => toast({ title: "Restored support-triage" }),
                        },
                    })
                }
            >
                With undo
            </Button>
        </Row>
    );
}

const BUTTON_VARIANTS = [
    "default",
    "success",
    "outline",
    "secondary",
    "ghost",
    "destructive",
    "link",
] as const;

const BUTTON_SIZES = [
    "xs",
    "sm",
    "default",
    "lg",
    "icon-xs",
    "icon-sm",
    "icon",
    "icon-lg",
] as const;

const BADGE_VARIANTS = [
    "default",
    "secondary",
    "outline",
    "ghost",
    "link",
    "destructive",
    "success",
    "warning",
    "info",
    "approval",
    "neutral",
    "accent",
] as const;

const STATUS_DOT_SIZES: StatusDotSize[] = ["sm", "md", "lg", "xl", "2xl"];

const MINUTE = 60_000;

const STATUS_DOT_STATES: {
    state: StatusDotState;
    text: string;
    since: Date;
    detail?: string;
}[] = [
    { state: "working", text: "Training v2", since: new Date(Date.now() - 4 * MINUTE) },
    { state: "live", text: "Deployed v1 on local", since: new Date(Date.now() - 190 * MINUTE) },
    { state: "ready", text: "v1 ready", since: new Date(Date.now() - 30 * MINUTE) },
    { state: "queued", text: "Waiting for a GPU", since: new Date(Date.now() - 2 * MINUTE) },
    { state: "paused", text: "Training paused", since: new Date(Date.now() - 12 * MINUTE) },
    {
        state: "failed",
        text: "Failed: out of memory",
        since: new Date(Date.now() - 2 * MINUTE),
        detail: "out of memory",
    },
    { state: "stopped", text: "Not deployed", since: new Date(Date.now() - 3 * 1440 * MINUTE) },
];

const TRANSITION_STEPS: StatusDotState[] = ["queued", "working", "ready"];

function StatusDotTransitionDemo() {
    const [step, setStep] = useState(0);
    const state = TRANSITION_STEPS[step];
    return (
        <>
            <span className="inline-flex items-center gap-2 text-base">
                <StatusDot state={state} size="lg" />
                {state}
            </span>
            <Button
                variant="outline"
                size="sm"
                onClick={() => setStep((step + 1) % TRANSITION_STEPS.length)}
            >
                Next state
            </Button>
        </>
    );
}

const ROWS = [
    { slice: "landing-page", state: "shipped", cost: "$0.71" },
    { slice: "checkout", state: "building", cost: "$1.40" },
    { slice: "email-capture", state: "queued", cost: "-" },
];

const CHANNELS = [
    { id: "email", label: "Email", description: "The daily burn digest, 08:00 local." },
    { id: "slack", label: "Slack", description: "Only when a run is waiting on you." },
    { id: "sms", label: "SMS", description: "Kill switches and hard failures." },
];

const PROFILES = [
    { id: "ruthless", label: "Ruthless operator", description: "Kills anything without a buyer." },
    {
        id: "builder",
        label: "Patient builder",
        description: "Gives a thesis nine slices to prove itself.",
    },
    {
        id: "auditor",
        label: "Compliance auditor",
        description: "Ships nothing that leaks a secret.",
    },
];

export function PrimitivesSection() {
    const [brandColor, setBrandColor] = useState("#c8643c");
    const [query, setQuery] = useState("overdue");
    const [statuses, setStatuses] = useState<string[]>(["failed"]);
    const [inkColor, setInkColor] = useState("#2c2926");
    const [plan, setPlan] = useState("scale");
    const [autopilot, setAutopilot] = useState(true);
    const [cadence, setCadence] = useState("daily");
    const [showCosts, setShowCosts] = useState(true);
    const [sort, setSort] = useState("recent");
    const [dialogOpen, setDialogOpen] = useState(false);
    const [unattended, setUnattended] = useState<CheckedState>(true);
    const [channels, setChannels] = useState<string[]>(["email"]);
    const [profile, setProfile] = useState("ruthless");
    const [provider, setProvider] = useState("anthropic");
    const [runtime, setRuntime] = useState("node");

    const allChannels = channels.length === CHANNELS.length;
    const someChannels = channels.length > 0 && !allChannels;

    return (
        <TooltipProvider>
            <Spec name="Button" note="Seven variants, eight sizes.">
                <Row>
                    {BUTTON_VARIANTS.map((v) => (
                        <Button key={v} variant={v}>
                            {v}
                        </Button>
                    ))}
                </Row>
                <Row className="mt-5">
                    {BUTTON_SIZES.map((s) => (
                        <Cell key={s} label={s}>
                            {s.startsWith("icon") ? (
                                <Button size={s} aria-label={`New company (${s})`}>
                                    <IconPlus />
                                </Button>
                            ) : (
                                <Button size={s}>
                                    <IconRocket /> Ship it
                                </Button>
                            )}
                        </Cell>
                    ))}
                </Row>
                <Row className="mt-5">
                    <Button disabled>disabled</Button>
                    <Button variant="outline" disabled>
                        disabled
                    </Button>
                    <Button loading>
                        <IconDeviceFloppy />
                        Save changes
                    </Button>
                    <Button variant="outline" loading>
                        loading
                    </Button>
                    <Button variant="destructive" loading>
                        Delete
                    </Button>
                </Row>
            </Spec>

            <Spec name="Badge" note="Chips. The last six carry status.">
                <Row>
                    {BADGE_VARIANTS.map((v) => (
                        <Badge key={v} variant={v}>
                            {v}
                        </Badge>
                    ))}
                </Row>
                <Row className="mt-4">
                    <Badge variant="success">
                        <IconCheck /> with a glyph
                    </Badge>
                    <Badge variant="link" asChild>
                        <a href="#primitives">asChild anchor</a>
                    </Badge>
                </Row>
            </Spec>

            <Spec
                name="StatusDot"
                note="Status is a dot plus text. Seven states, each its own shape: only Working and Live move, and only state changes animate. Hover a dot for its tooltip."
            >
                <div className="grid grid-cols-[6rem_auto_1fr] items-center gap-x-6 gap-y-4 text-base">
                    {STATUS_DOT_STATES.map(({ state, text, since, detail }) => (
                        <Fragment key={state}>
                            <span className="text-muted-foreground">{state}</span>
                            <span className="inline-flex items-center gap-5">
                                {STATUS_DOT_SIZES.map((size) => (
                                    <StatusDot
                                        key={size}
                                        state={state}
                                        size={size}
                                        since={since}
                                        detail={detail}
                                    />
                                ))}
                            </span>
                            <span className="inline-flex items-center gap-2">
                                <StatusDot state={state} since={since} detail={detail} />
                                {text}
                            </span>
                        </Fragment>
                    ))}
                </div>
                <Row className="mt-6">
                    {[0, 12, 37, 64, 100].map((value) => (
                        <span key={value} className="inline-flex items-center gap-2 text-base">
                            <StatusDot state="working" progress={value} label="Training" />
                            <span className="tabular-nums">{`Training ${value}%`}</span>
                        </span>
                    ))}
                    <span className="inline-flex items-center gap-2 text-base">
                        <StatusDot state="paused" tone="warning" />
                        Paused, warning tone
                    </span>
                </Row>
                <Row className="mt-4">
                    <StatusDotTransitionDemo />
                </Row>
            </Spec>

            <Spec
                name="Skeleton"
                note="Data on its way: bars shaped like it, shown after 300 ms, inside a Busy region that names what loads."
            >
                <Busy label="Loading invoices" className="flex max-w-md flex-col gap-3">
                    {["w-3/5", "w-4/5", "w-2/5"].map((width) => (
                        <div key={width} className="flex items-center gap-3">
                            <Skeleton className="size-8 shrink-0" />
                            <div className="flex flex-1 flex-col">
                                <div className="flex h-lh items-center">
                                    <Skeleton className={`h-[0.75em] ${width}`} />
                                </div>
                                <div className="flex h-lh items-center text-sm">
                                    <Skeleton className="h-[0.75em] w-1/3" />
                                </div>
                            </div>
                        </div>
                    ))}
                </Busy>
            </Spec>

            <Spec name="Card" note="Header · Title · Description · Action · Content · Footer.">
                <Card className="max-w-md">
                    <CardHeader>
                        <CardTitle>Ledgerly</CardTitle>
                        <CardDescription>Invoice chasing for freelancers.</CardDescription>
                        <CardAction>
                            <Badge variant="info">building</Badge>
                        </CardAction>
                    </CardHeader>
                    <CardContent>
                        <p className="text-base text-muted-foreground">
                            Slice 4 of 9 is in flight. The agent is waiting on a Stripe key before
                            it can wire checkout.
                        </p>
                    </CardContent>
                    <CardFooter className="gap-2 border-t">
                        <Button size="sm">Open</Button>
                        <Button size="sm" variant="ghost">
                            Pause
                        </Button>
                    </CardFooter>
                </Card>
            </Spec>

            <Spec
                name="Field · FieldGroup · Input · Textarea"
                note="Field is a label over its control, with an optional hint or error, 6px apart. FieldGroup stacks fields 20px apart; side-by-side fields share a grid with the same gap."
            >
                <FieldGroup className="max-w-md">
                    <Field id="g-name" label="Company name">
                        <Input id="g-name" placeholder="Ledgerly" defaultValue="Ledgerly" />
                    </Field>
                    <Field id="g-thesis" label="Thesis" hint="One or two sentences.">
                        <Textarea
                            id="g-thesis"
                            rows={3}
                            defaultValue="Freelancers lose 3 weeks a year chasing invoices."
                        />
                    </Field>
                    <Field id="g-disabled" label="Disabled">
                        <Input id="g-disabled" disabled placeholder="not editable" />
                    </Field>
                    <Field id="g-search" label="SearchInput">
                        <SearchInput
                            id="g-search"
                            placeholder="Search invoices"
                            value={query}
                            onValueChange={setQuery}
                        />
                    </Field>
                </FieldGroup>
            </Spec>

            <SqlEditorDemo />

            <JsonEditorDemo />

            <MarkdownEditorDemo />

            <CodeBlockDemo />

            <NumberFieldDemo />

            <ChipInputDemo />
            <TagInputDemo />
            <StepperDemo />

            <SliderDemo />

            <OptionalNumberFieldDemo />

            <SettingsRowDemo />

            <SearchListDemo />

            <PickDialogDemo />

            <SearchMenuDemo />

            <TabbedSearchListDemo />

            <Spec
                name="CheckboxSelect"
                note="A filter that takes several values: the trigger matches Select, the menu is checkboxes with counts. None ticked means all."
            >
                <CheckboxSelect
                    label="Status"
                    allLabel="All statuses"
                    noun="statuses"
                    value={statuses}
                    onValueChange={setStatuses}
                    options={[
                        { value: "failed", label: "Failed", count: 3 },
                        { value: "running", label: "Running", count: 12 },
                        { value: "queued", label: "Queued", count: 4 },
                        { value: "done", label: "Done", count: 230 },
                    ]}
                />
            </Spec>

            <Spec name="Select" note="Three heights matching Button.">
                <Row className="gap-6">
                    <Cell label='size="sm"'>
                        <Select value={sort} onValueChange={setSort}>
                            <SelectTrigger size="sm" className="w-44">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="recent">Most recent</SelectItem>
                                <SelectItem value="mrr">Highest MRR</SelectItem>
                                <SelectItem value="risk">Most at risk</SelectItem>
                            </SelectContent>
                        </Select>
                    </Cell>
                    <Cell label='size="default"'>
                        <Select value={plan} onValueChange={setPlan}>
                            <SelectTrigger className="w-56">
                                <SelectValue placeholder="Pick a plan" />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectGroup>
                                    <SelectLabel>Self-host</SelectLabel>
                                    <SelectItem value="solo">Solo</SelectItem>
                                    <SelectItem value="studio">Studio</SelectItem>
                                </SelectGroup>
                                <SelectSeparator />
                                <SelectGroup>
                                    <SelectLabel>Hosted</SelectLabel>
                                    <SelectItem value="scale">Scale</SelectItem>
                                    <SelectItem value="fleet" disabled>
                                        Fleet (waitlist)
                                    </SelectItem>
                                </SelectGroup>
                            </SelectContent>
                        </Select>
                    </Cell>
                    <Cell label='size="lg"'>
                        <Select value={runtime} onValueChange={setRuntime}>
                            <SelectTrigger size="lg" className="w-52">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="node">Node 22</SelectItem>
                                <SelectItem value="bun">Bun 1.2</SelectItem>
                                <SelectItem value="deno">Deno 2</SelectItem>
                            </SelectContent>
                        </Select>
                    </Cell>
                    <Cell label="disabled">
                        <Select value="solo" disabled>
                            <SelectTrigger className="w-40">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="solo">Solo</SelectItem>
                            </SelectContent>
                        </Select>
                    </Cell>
                </Row>
                <Row className="mt-6 gap-6">
                    <Cell label="description={…}">
                        <Select value={profile} onValueChange={setProfile}>
                            <SelectTrigger className="w-60">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-w-[22rem]">
                                {PROFILES.map((p) => (
                                    <SelectItem key={p.id} value={p.id} description={p.description}>
                                        {p.label}
                                    </SelectItem>
                                ))}
                            </SelectContent>
                        </Select>
                    </Cell>
                    <Cell label="icon={…}">
                        <Select value={provider} onValueChange={setProvider}>
                            <SelectTrigger className="w-56">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                                <SelectItem value="anthropic" icon={<IconSparkles />}>
                                    Claude
                                </SelectItem>
                                <SelectItem value="openrouter" icon={<IconRobot />}>
                                    OpenRouter
                                </SelectItem>
                                <SelectItem
                                    value="local"
                                    icon={<IconShieldCheck />}
                                    description="Never leaves the machine."
                                >
                                    Local (Ollama)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </Cell>
                    <Cell label="icon + description">
                        <Select value={cadence} onValueChange={setCadence}>
                            <SelectTrigger className="w-60">
                                <SelectValue />
                            </SelectTrigger>
                            <SelectContent className="max-w-[22rem]">
                                <SelectItem
                                    value="daily"
                                    icon={<IconGauge />}
                                    description="One mail a day, every day."
                                >
                                    Daily burn
                                </SelectItem>
                                <SelectItem
                                    value="weekly"
                                    icon={<IconRocket />}
                                    description="Monday morning, everything at once."
                                >
                                    Weekly digest
                                </SelectItem>
                                <SelectItem
                                    value="never"
                                    icon={<IconAdjustmentsHorizontal />}
                                    description="You will have to come looking."
                                    disabled
                                >
                                    Never (locked)
                                </SelectItem>
                            </SelectContent>
                        </Select>
                    </Cell>
                </Row>
                <Note>
                    picked: <span className="font-mono">{plan}</span> ·{" "}
                    <span className="font-mono">{sort}</span> ·{" "}
                    <span className="font-mono">{runtime}</span> ·{" "}
                    <span className="font-mono">{profile}</span> ·{" "}
                    <span className="font-mono">{provider}</span> ·{" "}
                    <span className="font-mono">{cadence}</span>. `icon` and `description` are drawn
                    outside ItemText on purpose - the trigger keeps showing the label alone.
                </Note>
            </Spec>

            <Spec name="Checkbox" note="Two sizes, every state. The tick is drawn.">
                <Row className="gap-8">
                    <Cell label='size="sm" (default, 16px)'>
                        <Row className="gap-4">
                            <Checkbox aria-label="Unchecked" />
                            <Checkbox defaultChecked aria-label="Checked" />
                            <Checkbox checked="indeterminate" aria-label="Indeterminate" />
                        </Row>
                    </Cell>
                    <Cell label='size="lg" (20px)'>
                        <Row className="gap-4">
                            <Checkbox size="lg" aria-label="Unchecked, large" />
                            <Checkbox size="lg" defaultChecked aria-label="Checked, large" />
                            <Checkbox
                                size="lg"
                                checked="indeterminate"
                                aria-label="Indeterminate, large"
                            />
                        </Row>
                    </Cell>
                    <Cell label="disabled">
                        <Row className="gap-4">
                            <Checkbox disabled aria-label="Disabled" />
                            <Checkbox disabled defaultChecked aria-label="Disabled, checked" />
                        </Row>
                    </Cell>
                    <Cell label="aria-invalid">
                        <Row className="gap-4">
                            <Checkbox aria-invalid aria-label="Invalid" />
                            <Checkbox aria-invalid defaultChecked aria-label="Invalid, checked" />
                        </Row>
                    </Cell>
                </Row>
            </Spec>

            <Spec name="CheckboxField" note="Checkbox, label, description as one hit target.">
                <div className="grid gap-6 lg:grid-cols-2">
                    <div className="grid gap-4">
                        <CheckboxField
                            label="Run unattended"
                            description="The agent ships slices without stopping for approval, up to the budget cap."
                            checked={unattended}
                            onCheckedChange={setUnattended}
                        />
                        <CheckboxField
                            size="sm"
                            label="Include costs in the digest"
                            description='size="sm", for dense rows.'
                            defaultChecked
                        />
                        <CheckboxField
                            label="Sell to enterprises"
                            description="Locked until the company has a signed DPA."
                            disabled
                            defaultChecked
                        />
                        <CheckboxField
                            label="I accept the guardrails"
                            description="Required before the first real-money run."
                            error="Accept the guardrails to continue."
                        />
                    </div>

                    <div>
                        <CheckboxField
                            label="All channels"
                            description="A parent row reports indeterminate while the list is split."
                            checked={allChannels ? true : someChannels ? "indeterminate" : false}
                            onCheckedChange={(v) =>
                                setChannels(v === true ? CHANNELS.map((c) => c.id) : [])
                            }
                        />
                        <div className="mt-3 grid gap-3 border-l border-border-soft pl-4">
                            {CHANNELS.map((c) => (
                                <CheckboxField
                                    key={c.id}
                                    size="sm"
                                    label={c.label}
                                    description={c.description}
                                    checked={channels.includes(c.id)}
                                    onCheckedChange={(v) =>
                                        setChannels((prev) =>
                                            v === true
                                                ? [...prev, c.id]
                                                : prev.filter((id) => id !== c.id),
                                        )
                                    }
                                />
                            ))}
                        </div>
                        <div className="mt-3">
                            <Note>
                                on:{" "}
                                <span className="font-mono">{channels.join(" · ") || "none"}</span>
                            </Note>
                        </div>
                    </div>
                </div>
            </Spec>

            <Spec
                name="Switch · RadioGroup"
                note="both sizes of the switch; a radio group with a disabled row."
            >
                <Row className="gap-8">
                    <Cell label='size="default"'>
                        <div className="flex items-center gap-2">
                            <Switch
                                id="g-autopilot"
                                checked={autopilot}
                                onCheckedChange={setAutopilot}
                            />
                            <Label htmlFor="g-autopilot">Autopilot</Label>
                        </div>
                    </Cell>
                    <Cell label='size="sm"'>
                        <Switch size="sm" defaultChecked aria-label="Small switch" />
                    </Cell>
                    <Cell label="RadioGroup">
                        <RadioGroup value={cadence} onValueChange={setCadence}>
                            <div className="flex items-center gap-2">
                                <RadioGroupItem value="daily" id="g-daily" />
                                <Label htmlFor="g-daily">Daily burn</Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <RadioGroupItem value="weekly" id="g-weekly" />
                                <Label htmlFor="g-weekly">Weekly digest</Label>
                            </div>
                            <div className="flex items-center gap-2">
                                <RadioGroupItem value="never" id="g-never" disabled />
                                <Label htmlFor="g-never">Never (locked)</Label>
                            </div>
                        </RadioGroup>
                    </Cell>
                </Row>
            </Spec>

            <Spec
                name="RadioCards"
                note="one choice among a few that need a sentence each: icon, title, badge, description and facts; a disabled card says why."
            >
                <RadioCards defaultValue="adapter" className="max-w-2xl">
                    <RadioCard
                        value="adapter"
                        icon={<IconSparkles />}
                        title="Adapter"
                        badge={<Badge variant="outline">Recommended</Badge>}
                        description="Trains a small add-on to the base. The usual first step."
                    >
                        <span className="text-muted-foreground tabular-nums">
                            Needs examples · 1× time
                        </span>
                    </RadioCard>
                    <RadioCard
                        value="full"
                        icon={<IconRocket />}
                        title="Every weight"
                        description="Learns more from large datasets; needs several times the memory."
                    >
                        <span className="text-muted-foreground tabular-nums">
                            Needs examples · ≈3× memory
                        </span>
                    </RadioCard>
                    <RadioCard
                        value="locked"
                        icon={<IconShieldCheck />}
                        title="Locked option"
                        description="Shown, but not available here."
                        disabled
                    >
                        <span className="text-warning">Needs a larger GPU</span>
                    </RadioCard>
                    <RadioCard
                        value="none"
                        icon={<IconCheck />}
                        title="No training"
                        description="Changes only the instructions."
                    />
                </RadioCards>
            </Spec>

            <Spec
                name="Tabs"
                note="two list variants - the filled default and the underlined line - square, 36px, with a 32px size sm."
            >
                <div className="grid gap-8 lg:grid-cols-2">
                    <Tabs defaultValue="build">
                        <TabsList>
                            <TabsTrigger value="build">Build</TabsTrigger>
                            <TabsTrigger value="grow">Grow</TabsTrigger>
                            <TabsTrigger value="run">Run</TabsTrigger>
                        </TabsList>
                        <TabsContent value="build" className="pt-3 text-base text-muted-foreground">
                            variant="default" - the filled list.
                        </TabsContent>
                        <TabsContent value="grow" className="pt-3 text-base text-muted-foreground">
                            Growth loops, channels, spend.
                        </TabsContent>
                        <TabsContent value="run" className="pt-3 text-base text-muted-foreground">
                            Support, incidents, cost.
                        </TabsContent>
                    </Tabs>
                    <Tabs defaultValue="spec">
                        <TabsList variant="line">
                            <TabsTrigger value="spec">Spec</TabsTrigger>
                            <TabsTrigger value="code">Source</TabsTrigger>
                            <TabsTrigger value="log">Build log</TabsTrigger>
                        </TabsList>
                        <TabsContent value="spec" className="pt-3 text-base text-muted-foreground">
                            variant="line" - underlined, no fill.
                        </TabsContent>
                        <TabsContent value="code" className="pt-3 text-base text-muted-foreground">
                            The repo the agent writes into.
                        </TabsContent>
                        <TabsContent value="log" className="pt-3 text-base text-muted-foreground">
                            Every run, every cost.
                        </TabsContent>
                    </Tabs>
                    <Tabs defaultValue="build">
                        <TabsList size="sm">
                            <TabsTrigger value="build">Build</TabsTrigger>
                            <TabsTrigger value="grow">Grow</TabsTrigger>
                            <TabsTrigger value="run">Run</TabsTrigger>
                        </TabsList>
                        <TabsContent value="build" className="pt-3 text-base text-muted-foreground">
                            size="sm" - 32px, for dense toolbars.
                        </TabsContent>
                    </Tabs>
                    <Tabs defaultValue="spec">
                        <TabsList variant="line" size="sm">
                            <TabsTrigger value="spec">Spec</TabsTrigger>
                            <TabsTrigger value="code">Source</TabsTrigger>
                            <TabsTrigger value="log">Build log</TabsTrigger>
                        </TabsList>
                        <TabsContent value="spec" className="pt-3 text-base text-muted-foreground">
                            variant="line" size="sm".
                        </TabsContent>
                    </Tabs>
                </div>
            </Spec>

            <Spec
                name="Dialog"
                note="modal; opens on the trigger, closes on Esc, the ✕ or a DialogClose."
            >
                <Row>
                    <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
                        <DialogTrigger asChild>
                            <Button variant="outline">Open dialog</Button>
                        </DialogTrigger>
                        <DialogContent className="sm:max-w-md">
                            <DialogHeader>
                                <DialogTitle>Raise the budget cap?</DialogTitle>
                                <DialogDescription>
                                    Ledgerly has spent $18.40 of its $20 cap this week. Raising it
                                    lets the agent finish slice 4.
                                </DialogDescription>
                            </DialogHeader>
                            <DialogFooter>
                                <DialogClose asChild>
                                    <Button variant="outline">Not now</Button>
                                </DialogClose>
                                <Button onClick={() => setDialogOpen(false)}>Raise to $40</Button>
                            </DialogFooter>
                        </DialogContent>
                    </Dialog>
                    <Note>open: {String(dialogOpen)}</Note>
                </Row>
            </Spec>

            <SheetDemo />

            <CollapsibleDemo />

            <Spec name="DropdownMenu" note="Items, submenu, shortcut, destructive row.">
                <Row>
                    <DropdownMenu>
                        <DropdownMenuTrigger asChild>
                            <Button variant="outline">
                                <IconAdjustmentsHorizontal /> Company actions
                            </Button>
                        </DropdownMenuTrigger>
                        <DropdownMenuContent align="start" className="w-60">
                            <DropdownMenuLabel>Ledgerly</DropdownMenuLabel>
                            <DropdownMenuGroup>
                                <DropdownMenuItem>
                                    Open workspace
                                    <DropdownMenuShortcut>⌘O</DropdownMenuShortcut>
                                </DropdownMenuItem>
                                <DropdownMenuCheckboxItem
                                    checked={showCosts}
                                    onCheckedChange={setShowCosts}
                                >
                                    Show costs
                                </DropdownMenuCheckboxItem>
                            </DropdownMenuGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuLabel>Digest</DropdownMenuLabel>
                            <DropdownMenuRadioGroup value={cadence} onValueChange={setCadence}>
                                <DropdownMenuRadioItem value="daily">Daily</DropdownMenuRadioItem>
                                <DropdownMenuRadioItem value="weekly">Weekly</DropdownMenuRadioItem>
                            </DropdownMenuRadioGroup>
                            <DropdownMenuSeparator />
                            <DropdownMenuSub>
                                <DropdownMenuSubTrigger>Move to…</DropdownMenuSubTrigger>
                                <DropdownMenuPortal>
                                    <DropdownMenuSubContent>
                                        <DropdownMenuItem>Portfolio</DropdownMenuItem>
                                        <DropdownMenuItem>Archive</DropdownMenuItem>
                                    </DropdownMenuSubContent>
                                </DropdownMenuPortal>
                            </DropdownMenuSub>
                            <DropdownMenuSeparator />
                            <DropdownMenuItem variant="destructive">
                                <IconTrash /> Kill company
                            </DropdownMenuItem>
                        </DropdownMenuContent>
                    </DropdownMenu>
                    <Note>
                        costs: {String(showCosts)} · digest:{" "}
                        <span className="font-mono">{cadence}</span>
                    </Note>
                </Row>
            </Spec>

            <Spec name="Popover" note="Floating panel, no menu semantics.">
                <Row>
                    <Popover>
                        <PopoverTrigger asChild>
                            <Button variant="outline">Open a popover</Button>
                        </PopoverTrigger>
                        <PopoverContent align="start">
                            <p className="text-base font-semibold">Anything goes in here</p>
                            <p className="mt-1 text-base text-muted-foreground">
                                Same border, surface, elevation and entrance as SelectContent, so
                                the two read as one object when opened side by side.
                            </p>
                            <div className="mt-3 flex gap-2">
                                <Input placeholder="Type freely" />
                                <Button size="sm">Save</Button>
                            </div>
                        </PopoverContent>
                    </Popover>
                    <Note>arrow keys, typing and focus all behave normally inside.</Note>
                </Row>
            </Spec>

            <Spec name="ColorPicker" note="Field, hue rail, hex, presets, eyedropper.">
                <div className="flex flex-wrap items-start gap-8">
                    <div className="w-64">
                        <ColorPicker
                            value={brandColor}
                            onChange={setBrandColor}
                            swatches={[
                                "#c8643c",
                                "#1e85cb",
                                "#349150",
                                "#9d6cbf",
                                "#a77d00",
                                "#2c2926",
                            ]}
                        />
                    </div>
                    <div className="space-y-3">
                        <Note>
                            Live value: <span className="font-mono">{brandColor}</span>
                        </Note>
                        <div className="flex items-center gap-2">
                            <span
                                className="grid size-16 place-items-center rounded-lg border border-border font-medium"
                                style={{ background: brandColor, color: readableOn(brandColor) }}
                            >
                                Aa
                            </span>
                            <Note>
                                readableOn() picks the label colour;
                                <br />
                                contrast{" "}
                                {contrastRatio(brandColor, readableOn(brandColor)).toFixed(2)}
                                :1
                            </Note>
                        </div>
                        <Note>
                            Drag saturation to zero and the hue rail stays where you left it - hue
                            is undefined for grey, so the picker remembers it rather than
                            re-deriving it.
                        </Note>
                    </div>
                </div>
            </Spec>

            <Spec name="ColorField" note="Labelled swatch opening the picker.">
                <div className="grid max-w-lg gap-2 sm:grid-cols-2">
                    <ColorField label="Brand" value={brandColor} onChange={setBrandColor} />
                    <ColorField label="Ink" value={inkColor} onChange={setInkColor} />
                </div>
            </Spec>

            <Spec
                name="Kbd"
                note="A key or shortcut, in mono on the muted fill. Inside a Button it takes the button's ink. KbdHint pairs keys with what they do, for a hint line under a toolbar."
            >
                <Row>
                    <Button>
                        Accept <Kbd>A</Kbd>
                    </Button>
                    <Button variant="outline">
                        Fix and accept <Kbd>F</Kbd>
                    </Button>
                    <Button variant="ghost">
                        Reject <Kbd>R</Kbd>
                    </Button>
                </Row>
                <Row>
                    <KbdHint keys={["J"]}>Next</KbdHint>
                    <KbdHint keys={["K"]}>Previous</KbdHint>
                    <KbdHint keys={["Ctrl", "Enter"]}>Save</KbdHint>
                </Row>
            </Spec>

            <Spec
                name="InfoTip"
                note="An info icon whose note opens on hover and on click or tap; Escape or a click outside closes it."
            >
                <Row>
                    <span className="flex items-center gap-1 text-base">
                        Fits this machine
                        <InfoTip label="About hardware fit">
                            Shows models that fit, or fit with limited headroom, on this machine: 12
                            GB GPU-usable unified memory.
                        </InfoTip>
                    </span>
                </Row>
            </Spec>

            <Spec
                name="Toast"
                note="Wrap the app once in ToastProvider; call useToast() to show one. Bottom right, newest nearest the corner, three at most. Closes after 5 s, on Dismiss or on a swipe right or down; an error stays until dismissed. action adds one button that closes the toast."
            >
                <ToastProvider>
                    <ToastDemo />
                </ToastProvider>
            </Spec>

            <Spec name="DropZone" note="Drop files, or choose them with the button.">
                <DropZoneDemo />
            </Spec>

            <Spec name="Tooltip" note="Wrap once in TooltipProvider.">
                <Row>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="outline">Hover me</Button>
                        </TooltipTrigger>
                        <TooltipContent>The agent last ran 4 minutes ago.</TooltipContent>
                    </Tooltip>
                    <Tooltip>
                        <TooltipTrigger asChild>
                            <Button variant="ghost" size="icon" aria-label="Settings">
                                <IconAdjustmentsHorizontal />
                            </Button>
                        </TooltipTrigger>
                        <TooltipContent side="right">Settings</TooltipContent>
                    </Tooltip>
                </Row>
            </Spec>

            <Spec name="Table" note="Header · Body · Footer · Caption.">
                <Table>
                    <TableCaption>Slices in the current build.</TableCaption>
                    <TableHeader>
                        <TableRow>
                            <TableHead>Slice</TableHead>
                            <TableHead>State</TableHead>
                            <TableHead className="text-right">Cost</TableHead>
                        </TableRow>
                    </TableHeader>
                    <TableBody>
                        {ROWS.map((r) => (
                            <TableRow key={r.slice}>
                                <TableCell className="font-mono">{r.slice}</TableCell>
                                <TableCell>{r.state}</TableCell>
                                <TableCell className="text-right font-mono">{r.cost}</TableCell>
                            </TableRow>
                        ))}
                    </TableBody>
                    <TableFooter>
                        <TableRow>
                            <TableCell colSpan={2}>Total</TableCell>
                            <TableCell className="text-right font-mono">$2.11</TableCell>
                        </TableRow>
                    </TableFooter>
                </Table>
            </Spec>

            <Spec
                name="Separator · ScrollArea"
                note="a hairline in both orientations, and a scroll box with a styled bar."
            >
                <div className="grid gap-6 lg:grid-cols-2">
                    <div>
                        <p className="text-base text-muted-foreground">above</p>
                        <Separator className="my-3" />
                        <p className="text-base text-muted-foreground">below</p>
                        <div className="mt-4 flex h-8 items-center gap-3 text-base">
                            <span>spec</span>
                            <Separator orientation="vertical" />
                            <span>build</span>
                            <Separator orientation="vertical" />
                            <span>ship</span>
                        </div>
                    </div>
                    <ScrollArea className="h-40 rounded-lg border border-border p-3">
                        <div className="space-y-1.5">
                            {Array.from({ length: 14 }, (_, i) => (
                                <p key={`line-${i + 1}`} className="font-mono text-base">
                                    {String(i + 1).padStart(2, "0")} · the log keeps going
                                </p>
                            ))}
                        </div>
                        <ScrollBar orientation="vertical" />
                    </ScrollArea>
                </div>
            </Spec>

            <Spec
                name="Parts you compose with"
                note="Drawn by their parent, plus the cva functions."
                bare
            >
                <Api
                    items={[
                        {
                            name: "buttonVariants · badgeVariants · tabsListVariants · checkboxVariants · selectTriggerVariants",
                            note: "the cva functions. Need a new look? Add a variant here - never restyle inline, never fork the file (DESIGN.md rule 2).",
                        },
                        {
                            name: "CheckedState",
                            note: "The checkbox's tri-state value: true | false | \"indeterminate\". Type a parent row's state with it.",
                        },
                        {
                            name: "DialogPortal · DialogOverlay",
                            note: "DialogContent renders both; exported so a dialog with unusual layering can compose them itself.",
                        },
                        {
                            name: "SelectScrollUpButton · SelectScrollDownButton",
                            note: "SelectContent renders them automatically once the option list is taller than the viewport.",
                        },
                    ]}
                />
            </Spec>
        </TooltipProvider>
    );
}

function DropZoneDemo() {
    const [names, setNames] = useState<string[]>([]);
    return (
        <DropZone
            multiple
            accept=".csv,.parquet"
            description="CSV or Parquet. Nothing leaves this page."
            onFiles={(files) => setNames(files.map((file) => file.name))}
        >
            {names.length > 0 && (
                <p className="text-base text-muted-foreground">{`Picked ${names.join(", ")}`}</p>
            )}
        </DropZone>
    );
}
