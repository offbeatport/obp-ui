# Design system - the law for every product built on obp-ui

`obp-ui` is not one app's UI any more. Five independent products are in scope - **cslopslop** (an
agent operator console), **BuyDiff** (a public comparison tool), **WebInvoke** (developer docs +
API), **PicSuper** (a consumer one-screen utility) and the microsaas portfolio - and they are
*supposed* to look different from one another. What they may not do is disagree about tokens,
contrast, or how a variant gets added. Hence three tiers: know which one you are standing in
before you type.

**See it live:** `pnpm ui` → http://localhost:5180 - every export, both themes, all ten theme
presets (and the eighteen palettes their colour axis draws from).

**The default is Instrument**: a working tool, not a landing page - an IDE, a cloud console, a
trading screen. Neutral grey surfaces, one classic blue, Public Sans over Intel One Mono, 14px
controls, 4px corners, hairline borders where other kits put shadows. It exists to stop the five
products reading as generated: the shadcn defaults (soft halos, `py-6` cards, pill badges, 12px+
corners), Space Grotesk headings, uppercase mono eyebrows, glass blur and gradient tiles are the
first things a reader recognises as "an AI made this", and §1.9 bans them.

## 1. Shared law - binding on every product

Binding on everything the root barrel exports: `src/styles/*` · `src/lib/*` · `src/primitives/*` ·
`src/nav/*` · `src/data-display/*`.

1. **Tokens only - never hardcode a colour, radius or shadow.** Use utilities backed by the token
   layer: `bg-background bg-card bg-primary text-muted-foreground border shadow-e1`. No `#hex`,
   no `text-[#…]`, no raw `rgb()` in a component. Literal colour is legal in one kind of file: a
   `tokens.css` - this package's, or a product's override block after the import. (19 hex literals
   survive in components - 14 in `canvas/flavors.ts`, 3 in `nav-ui/`, and two prop defaults in
   `canvas/nodes.tsx` and `theme-picker.tsx`. Verbatim prototype ports, same as the radius debt in
   §2: debt, not licence. `provider-logos.tsx` and `software-logos.tsx` are the real exceptions - a
   third party's mark has to draw in its own colour. The two hexes in `data-display/gradient-mark.tsx` are contrast
   measurements written down in a comment; nothing paints them.)
2. **Compose, don't fork.** Need a variant? Add it to the component's `cva` (see how
   `src/primitives/badge.tsx` gained the status variants). Never restyle inline, never copy the
   file into the app. A product-local `components/ui/` directory is a fork with extra steps.
   The composition prop is **`asChild`**, everywhere, on every wrapper. The headless layer
   underneath is Base UI, which spells it `render`; that rename stops at the package boundary and
   is absorbed by `src/lib/base-ui-compat.ts`. A new primitive that exposes `render` instead has
   forked the API in the one place five products all touch.
3. **Both themes work.** Dark is a real product mode (`.dark` on `<html>`; a nested `.light`
   interrupts it, which is what makes a scoped preview possible). A component that has only been
   looked at in one mode is not finished.
   People pick the mode with the account menu's Theme row, or `<ThemeSwitch />` (System, Light, Dark) where there
   is no menu yet, such as a sign-in page. System is the default. The account menu opens with an
   `AccountMenuHeader` (`AccountMenu`'s `header`): the `AccountAvatar`, the name with a role `Badge`, and the email
   in muted text, over a separator.
4. **Contrast floors**, measured across the eighteen palettes in `src/lib/palette.ts`, both modes.
   There are two ways to declare one, and the floors are the same for both.
   `makePalette({ light: { primary, accent, accentForeground }, dark: { primary,
   accentForeground } })` takes five hexes: the eight neutrals, both `primaryForeground`s,
   `shadowTint` and the dark `accent` wash are derived from the primary's hue against a shared
   lightness ladder, so they cannot drift between palettes. `tint: 0` gives a pure achromatic set
   (Graphite). Nine palettes are generated this way, and a new hue should be too.
   `brandPalette({ light: {…eleven}, dark: {…ten} })` is the escape hatch for a palette whose
   neutrals are the point - a page that must be `#000000` and not the ladder's `#0b0b0b`, or
   GitHub's blue-grey greys. It derives only `primaryForeground`, `shadowTint` and the dark wash.
   Reach for it when you are *quoting* a real product's surfaces, not when you want a new hue.
   Terracotta stays a hand-written literal below both: it is the authored theme and its warm neutrals
   and 3.55:1 primary are deliberate exceptions neither helper must reproduce. Cobalt is the
   second literal: its dark `--accent` is a solid `#111216`, which neither helper's wash can express.
   - `--faint` on `--card` **≥ 4.55:1** (min 4.60, Terracotta light; 4.73 over the brand literals). It
     is the lightest ink the kit ships; it still has to pass AA.
   - `--primary` on `--background` **≥ 4.5:1** (min 4.50 over the nine generated palettes, 4.64
     over the seven brand ones) -
     because `--primary` is the prose-link colour (`markdown.tsx`) and the focus ring at least as
     often as it is a button fill, so it has to work as *text*. Terracotta, the authored theme, is an
     exception at 3.55:1; inherit its warmth, not that number. Cobalt dark is the other, at 4.49:1
     on the page and 4.36:1 on the card. This is also the floor a quoted
     brand hue usually fails: X's `#1d9bf0` is 2.84:1 on white and Supabase's `#3ecf8e` is worse,
     so the brand palettes keep the real hue in dark mode - where the page is near-black and it
     clears 7:1 - and darken it for light. A logo colour is not a link colour.
   - `--input` on `--card` and on `--background` **≥ 3:1** (min 3.05 across every palette but Cobalt dark). It is
     the edge of everything you operate - input, select, textarea, checkbox, radio, outline button,
     tab - and WCAG 1.4.11 asks 3:1 of it. Every palette sets it: `makePalette` derives it from the
     lightness ladder, `brandPalette` takes it as a literal. `--border` and `--border-soft` draw
     structure (panel edges, dividers) and stay quiet; they have no floor.
     `--control-border` draws the outline button's edge and defaults to `--input`; a palette may set
     `controlBorder` softer, as Cobalt light does (`#cdcfd1`), because a button's label and icon identify it and WCAG
     1.4.11 asks 3:1 only of an edge that alone shows a control is there. Fields, selects, checkboxes and radios keep
     `--input`.
     Cobalt dark is the one palette under the floor: its `input` is `#1e222c`, 1.2:1 on the card, as it was before
     2026-12-09. Raised to 3:1 (`#5b6070`) and then to 1.7:1 (`#353945`), fields read too bright beside panel and
     button edges, and on 2026-12-10 the owner, who works in dark mode, asked for the original back. Do not raise it
     to meet the floor, and do not change Cobalt dark's colours without the owner asking.
     `--table-head` fills a table's header row (default `--secondary`) and `--nav-active` the selected sidebar
     item (default `--accent`); Cobalt light sets both paler so the page reads lighter.
     `--raised` fills a panel that floats above the page (the card in light, `--secondary` in dark, so it is
     lighter than the page in both) and `--raised-edge` draws its edge (the border in light, none in dark).
     `--input-background` is the fill behind those controls. It defaults to `--card`, and a palette
     may set `inputBackground` to raise it; `--input` must still clear
     3:1 against the surface around the control.
     `--tabs-background` and `--tabs-active` fill a tab list and its selected tab: the page colour and
     `--accent` by default, so a selected tab reads like every other selection. A palette may override
     them through `tabsBackground` and `tabsActive`.
   - A filled status chip's label **≥ 5.65:1** in dark mode (destructive is the tightest, 6.78 on
     the `#101216` ink; warning reaches 8.73:1), from the matching `-foreground` token and never
     `#fff` - dark inverts these hues, so white lands at 2.2-2.8:1 on them (warning the worst at
     2.15:1) and 1.17:1 on Graphite dark's `--primary`. Light mode's white-on-hue runs 6.0-7.7:1.
   - Status **text** ≥ 4.5:1 on the card, the page and its own `-soft` fill, both modes (min 4.87,
     warning on its soft fill in light). This is why the light hues are the deep 700-ish steps and
     not the raw 600s: `#16a34a` green is 3.3:1 on white and fails as a label.
   - The `--syntax-*` inks **≥ 5:1** on the page, the card and `--muted`, every palette, both modes (min 5.02,
     the light comment on Terracotta's `--muted`). Keyword, string, number, comment, property and function are
     literals per mode, like the status hues; operator and punctuation are `--muted-foreground`. A product may
     re-ink them after the import and owns this floor if it does.
5. **Respect the status language** below. Statuses are vocabulary, not decoration - the six hues
   are deliberately identical in every palette and every preset the kit ships except Cobalt. The *meanings* in the
   table are cslopslop's reading of them; a product with no approval queue maps its own meanings
   onto the same six tokens rather than inventing a seventh hue.
   A product *can* re-hue them - `ThemePreset.status` carries a per-mode override, and the theme
   builder edits them - but it is the last thing to reach for, not the first: two products that
   disagree about what green means have broken the only vocabulary five apps share. If you do it,
   you inherit the chip floor above (a filled label ≥ 5.65:1 in dark) and you own it in both modes.
   The `-soft` fills follow automatically; they are `color-mix()` off the hue, not separate values.
   Cobalt re-hues success and destructive in dark and misses both floors: white on `--success` is
   3.65:1, and `--destructive` as text is 2.89-3.12:1.
6. **Focus stays visible; motion has a stop.** Two solid rings, no translucent halo: a field
   (input, textarea, select trigger) takes `focus-visible:border-ring focus-visible:ring-1
   focus-visible:ring-ring`, everything you press takes `focus-visible:ring-2 focus-visible:ring-ring
   focus-visible:ring-offset-1 focus-visible:ring-offset-background`. Keep the one a primitive
   ships when you add a variant - never remove an outline without replacing it. Anything that
   loops or draws needs a `motion-reduce:` escape at the call site.
7. **Type comes off the scale.** Eight steps - `--type-xs` … `--type-4xl`, mapped onto `text-xs` …
   `text-4xl`. `text-base` (14px) is the **default**: body, every control, menu row, list row,
   table cell, tab, nav item, label and title. `--type-sm` (13px) is for secondary text only -
   hints, captions, muted meta, badges, kbd, counters, tooltips, mono timestamps - and is the
   floor. The one step below it, `text-xs` (12px), belongs to the `xs` button alone. No
   `text-[Npx]`. The literals the scale replaced ran to 15 different sizes between 8px and 16px, and a 9.5px uppercase mono label is unreadable at arm's length. A caption
   is `text-sm text-muted-foreground` in sentence case - not uppercase, not tracked, not mono, not
   smaller. Inputs are `text-lg md:text-base` so iOS does not zoom on focus.
8. **No app in the package.** No router imports, no server functions, no DB, no product domain
   data. Content is a prop. See "What is NOT in here" in `README.md`.
9. **No decoration.** Every rule here is a token or a primitive default already; this is the list
   to hold app code to.
   - **Fonts by role.** Anything a person can click, edit, hover or read as data is `font-sans`
     (Public Sans) or `font-mono` (Intel One Mono). Mono is for IDs, hashes, timestamps, code and
     keys - not whole tables, not headings, not labels. Number columns get `tabular-nums`
     (`<table>`, `<time>`, `<data>`, `<output>` and `TableCell` already have it). `font-serif`
     is for long-form reading only.
   - **Icons are Tabler** (`@tabler/icons-react`, outline, stroke 2), sized by class (`size-4` in a control, or
     the parent's `[&_svg]:size-*`), never by the `size` prop. A prop that takes an icon is typed `IconComponent`
     (any component with `className` and `strokeWidth`), so an app passes Tabler icons or its own marks.
   - **Density.** Controls are 32px (`h-8`), tab rows 36px (`h-9`), menu rows 32px (`text-base`, `py-1.5`), cell padding 8-24px (`px-3
     py-1.5` in `TableCell`, `p-panel` (24px, `--panel-padding`) in `Card`; a table or list inside a card sits edge to edge, unpadded). No
     section padding above `py-12` inside an app, no `gap-6`+ between related controls, no centred hero inside a
     tool. A dialog is the one roomier surface: `p-7`, 24px between header, body and footer, 12px between title and
     description, a `text-2xl` title at normal weight and `text-base` copy. Size it with `sm:max-w-*`; a bare
     `max-w-*` drops the phone gutter.
   - **No light weights.** Titles and text are 400 (normal) or heavier; never `font-light` / 300 or thinner,
     which reads faint at UI sizes. Text keeps the browser's default font smoothing (no `antialiased`).
   - **Forms are `Field`s in a `FieldGroup`.** A label sits 8px over its control (`gap-label`); fields stack 32px apart
     (`gap-field`, `--field-gap`), and side by side they share a grid with `gap-field`. Panels and forms take these
     tokens, never literal `p-5` / `gap-5`, so one change re-spaces every app. Do not hand-roll label spacing.
     A link or button that belongs to one field (Forgot password?) goes in `Field`'s `action`, on the label's row at
     its right end, never under the control.
   - **Numbers are entered with a `NumberField`, never a bare `type="number"`** or a numeric text input. It is minus,
     input and plus in one 32px control: arrows step, Shift and Page Up/Down take `largeStep`, Home and End jump to
     `min` and `max`, a held button repeats, the wheel does nothing, typing clamps to the range. Pass `format` (Intl
     options; `maximumFractionDigits: 0` for whole numbers) rather than parsing text, and a muted `unit` rather than
     a unit in the label. Its hidden input carries `min`, `max` and `step`, so a form that accepts typed values
     between steps takes `noValidate`. The minus and plus are named "Decrease" and "Increase" and skipped by Tab,
     so they carry no tooltip.
   - **A list of short values is a `ChipInput`, never a comma-separated text field.** Labels, tags, access labels: each
     value is a 24px chip (`--secondary` fill, 1px border, 2px corners, `text-base`) with an × named "Remove <value>", in
     one field with the input's edge, fill and focus ring that wraps as it fills. Enter or a comma adds what was typed, a
     paste splits on commas and new lines, a value already there is not added twice, and what is still typed is added on
     blur. Backspace in the empty input removes the last chip; Arrow left from the start of the input moves onto the
     chips, where arrows move, Backspace or Delete removes one and Escape returns. The ×s are skipped by Tab, so a long
     list is one tab stop. `invalid` draws the edge in `--destructive`; an app that stores the list as text joins
     `value` and reads it back with `splitChips`. Give a list that can run long a `max-h-*`: the field then scrolls.
   - **An optional setting is an `OptionalNumberField`.** A number a request may leave out (temperature, top P, max
     tokens) is `null` until a person sets it, and `null` means "not sent, the engine's default applies"; never stand in
     a 0 or a guessed default for it, and never add a checkbox to switch it on. The row is the label (with an `InfoTip`
     when there is `help`), then a compact `NumberField` whose placeholder reads Unset, then, while it holds a value, an
     X named "Unset <label>" with the tooltip Unset. Under it sits a `Slider` when `min` and `max` are both finite, drawn
     muted (no filled range, a `--secondary` thumb) at `fallback` while unset. Typing, a step or moving the slider sets
     it, and the first step from Unset lands on `fallback`; clearing the input or the X unsets it. It fits a 280px panel.
     A bare `Slider` is one thumb on a 4px `--secondary` track with a 1px `--border` edge, the range in `--primary`, a
     14px round thumb on `--card` with an `--input` edge; arrows step, Shift and Page Up/Down take ten steps, Home and
     End jump.
   - **Files are added with a `DropZone`, never a bare `type="file"`.** A dashed 1px `--input` edge on the card with a
     title, an optional description and a "Choose a file" outline button; while files are dragged over it the edge goes
     solid `--ring` and the fill `--secondary`, and the title says what a drop does. No icon, no shadow, no animation.
     The button is the keyboard and click path (the hidden input is skipped by Tab), so a zone is never the only way in.
     `onFiles` gets the files; `multiple` is off by default and then only the first file of a drop arrives. Checks on
     the files (type, size, a name already taken) belong to the app, after the drop, in the same flow as the button.
   - **Settings are `SettingsRow`s in a `SettingsGroup`.** Label and description on the left, the control on the
     right, centred vertically in the row; rows divide with a 1px
     line. A switch or checkbox row is `toggle`: the whole row is its label, so a click anywhere toggles it, hover
     and keyboard focus tint the row with `--secondary`, and the control keeps the only tab stop. Any other control
     (number field, select, input, button) is the only thing on its row that reacts; a click on its label only
     focuses it, and the row stacks with the control under the label when it is narrower than 28rem. Put the control
     first in `control`: extras (a Save button, a locked badge) follow it and grow away from it, so it never moves
     under the pointer. A locked row is `disabled`, with no tint and no pointer, and says why in a `Tooltip`. While a
     change saves, make the control `readOnly`, not `disabled`, so keyboard focus stays on it. Long text controls
     (paths, endpoints, lists) are `wide`: 20rem on the right, full width under the label below 36rem.
     A row a link or a search can land on takes an `anchor` (its own id, never the control's); the landing page
     scrolls to it and sets `data-flash` on it for about a second and a half, which tints the row with `--highlight`
     through a 150ms fade (no fade under reduced motion). `--highlight` is the primary mixed into the page (16% light,
     30% dark), so it reads in every preset, Cobalt's solid dark `--accent` included; `HighlightText` marks search
     matches with it too.
   - **SQL is entered with `SqlEditor`, never a textarea.** Pass `schema` (`{ table: columns[] }`) for table
     and column completion, `onRun` for Cmd/Ctrl+Enter, and the server's error as `diagnostics` (line, column,
     message) when it carries a position; otherwise show it under the editor. It loads CodeMirror on first use.
     A column can be `{ name, type, samples }`: the type sits beside it in the completion list, and the list and a
     hover over the name show up to three sample values. Cmd/Ctrl+Enter runs the selection when there is one, else
     everything. A footer under the text holds Format (also Shift+Alt+F; sql-formatter's DuckDB dialect, loaded on
     first use, the cursor kept on its token) and a parse error until the next edit. `footer={false}` drops it for an editor
     whose page gives it its own toolbar: Format stays on its shortcut and the handle's `format()`, and `onFormatError`
     reports a failed format (or `null` once it clears) for the page's status line. `starter` is a snippet shown in an
     empty editor beside a Tab key, which inserts it. `completions` lists functions and keywords (`{ label, kind, signature,
     description }`): the signature and description show beside the completion list, a function inserts `name()` with the
     cursor inside, and the app owns the list (minibrain's DuckDB functions live in minibrain). `fill` makes the editor take its parent's height (a
     pane of its own) instead of growing with the text. The handle's
     `replace(text, { format })` swaps the whole text
     (formatted first when asked) as one edit that Cmd/Ctrl+Z undoes, for actions that rewrite the query. The focused line takes a faint tint, the gutter folds clauses
     and subqueries, and Alt-click, Cmd/Ctrl+D (next match) and Shift+Alt-drag add cursors.
   - **JSON is entered with `JsonEditor`, never a textarea.** The `SqlEditor` frame and props, with JSON highlighting,
     bracket matching, auto-closed brackets and quotes, indentation and the parse error marked where it falls; an empty
     editor is not an error. Parse the text yourself before sending it, and pass the server's complaint as
     `diagnostics` when it carries a position.
   - **Long Markdown prose is a `MarkdownEditor`; what changed in it is a `MarkdownDiff`.** A system prompt or a
     description too long for a `Textarea` gets the `SqlEditor` frame and props in `font-sans`, soft-wrapped, with no
     line numbers: the marks muted, headings in weight, code in mono, sections folded by heading (gutter, or
     Cmd/Ctrl+Alt+[ and ]), Cmd/Ctrl+F search and `maxLength` cutting a paste to fit. Put a `MarkdownContents` beside a
     `fill` editor: `markdownOutline(text)` gives its headings, `onTopLineChange` its `topLine`, and the handle's
     `scrollToLine(line)` jumps to a section and unfolds around it. `MarkdownDiff` reads `original` against `value`:
     added lines on `--success-soft`, removed lines on `--destructive-soft`, an edit inside a line in place beside an
     `--info` bar, unchanged stretches collapsed to a row that opens on click.
   - **Code is always a `CodeBlock`, never a bare `<pre>`.** Anything a person reads or copies as code - a command,
     a request, a config file, a response - is `code` plus its `language`: `bash` for curl, `.env` and CLI lines,
     `python`, `javascript`, `typescript`, `json`, `yaml`, `sql`, and `text` when it is none of them. The frame is
     `--code-background` with a 1px `--code-border`, `--code-foreground` ink and a `--code-muted` title, `text-base`
     mono and no shadow; long lines scroll sideways unless `wrap`. The four tokens default to `--muted`, `--border`,
     `--foreground` and `--muted-foreground`. A preset with `codeSurface: "dark"` (Cobalt) sets `data-code-surface` on
     the root through `applyPresetStyle`, and every block then draws as a terminal in both modes: the whole dark token
     set applies inside the frame, so the title's controls, the Copy button, the `dark:` logo inks and the
     `--syntax-*` inks read as they do in dark mode (code text 15:1, the faintest syntax ink 6:1). In light mode the
     frame is `#101115` with no visible edge; in dark mode it is `#000000` with a `#2a2c31` edge, so it still parts
     from the card it sits on. A
     `title` (a file name or a caption) takes a row over the code with an outline Copy button on its right; without
     one the button is an icon in the corner with a tooltip, named by `copyLabel`. Copy reads Copied for a second
     and a half. Where the browser has no clipboard API (plain HTTP on an internal address) it copies the selection,
     and if that fails it selects the code and says which keys to press. One snippet in several languages or
     clients is a `CodeTabs`: line tabs over one block, each tab's Copy named after the tab, a tab's own `title`
     over the shared one. Highlighting is the editors' own: the Lezer parsers (CodeMirror's legacy shell mode for
     `bash`) through `codeHighlighter`, so a block and a `SqlEditor` or `JsonEditor` ink the same tokens with the
     same `--syntax-*` colours. Each parser loads on first use from the app's own bundle and never from a network.
     Markdown fences render as a `CodeBlock` too (`codeLanguage` maps `sh`, `py`, `js`, `ts`, `yml`). An
     identifier inside a sentence stays a `font-mono` span.
   - **Rows read as records are a `RecordList`; one JSON value is a `JsonView`.** A record is one 36px line (chevron, row
     number, then its fields in `text-sm` mono, truncated) that opens to the row as JSON inked with the `--syntax-*`
     tokens. Objects and arrays fold level by level from a chevron in the indent; a folded level reads `{…}` with its
     key or item count. The page owns which rows are open and puts a `RecordListToggle` (Expand all / Collapse all)
     over the list; open the first row by default. `marked` puts top-level keys (the input and the answer of a training
     row) on `--highlight`, and `summary` replaces the fields line when one field says more (an input and its label). An
     open record drops its outer braces (`JsonView bare`). A JSON value a person reads but does not edit is a `JsonView`; one they copy whole stays a
     `CodeBlock`.
   - **Process output is a `LogViewer`, never a bare list of lines.** Each line is time, level and message in
     `text-sm` mono on the card; warnings and errors take `--warning` and `--destructive` ink, debug and the
     `quietSource` (library output) stay muted, and the quiet source hides behind a switch while its errors still show.
     A structured event or a traceback is one summary line that opens, by its chevron or a click, to its fields or
     its lines. Above it: a search that marks matches with `--highlight`, a level menu with counts, Follow while
     `live` (scrolling up stops it), the count shown, then Copy (the lines shown) and Download (every line). Rows are
     virtual, so a long run stays fast. The app turns its output into entries; the viewer never parses text.
   - **A conversation with a model is the Instrument set from `obp-ui/chat`.** A `Card` with no padding holds a
     `ChatPanel variant="inset"`: the transcript scrolls with `p-panel`, 20px between turns, and a
     `ChatComposer variant="dock"` sits under a 1px rule. The transcript is `role="log"` and `aria-busy` while an
     answer streams, so a screen reader reads it once it is whole. A turn is a `ChatBubble variant="plain"`, an
     `article` named You or Answer: the person's words sit right in a `--secondary` box with a 1px border and 4px
     corners, keeping their line breaks; the answer runs the full width with no bubble and no avatar, stacked 8px
     apart in this order: `ChatReasoning` (a `Collapsible`, open while it streams, then "Reasoning · N words"; a
     person's toggle wins), the answer (`Markdown`, or a `CodeBlock` when it is JSON), `ChatToolCall`s (the name,
     the call id in mono, the arguments as a JSON `CodeBlock`, then the result titled Result, or the app's result
     form as children while it is pending), a `ChatNotice` (`warning` with a label for a refusal, `destructive`
     for an error), `ChatPending` while nothing has arrived, then `ChatMeta` (model, latency, tokens, finish
     reason on one muted tabular line) and `ChatActions` (a ghost `CopyButton` first, then the app's own). The
     composer is one rounded field that grows with its text up to 12rem, with a round ↑ Send inside its corner that
     becomes a ■ Stop in the same spot while `busy` and `onStop` is given. With `sendOn="mod-enter"` Ctrl or ⌘ Enter
     sends and Enter adds a line (the default `enter` swaps them); the text clears at once. Controls that shape the next
     message go in the composer's `tools` row, under the text and left of Send: a `ChatModelPicker` first (a ghost
     trigger with the provider logo and model name that opens a list grouped by `group`, each model with one muted
     `detail` line such as context and price, a search past six models, a check on the current one, and an optional
     muted `hint` line under the list), then the app's own. A model's `icon` (any 16px mark, such as an app's own
     avatar) replaces its provider logo. A model's `href` adds a → on its row that opens that page instead of picking it
     (`linkLabel` names it in a tooltip; `onLink` takes over for an app's router). The → shows only on the hovered or
     highlighted row (always on touch), so the list reads as models, not links. Keys typed on the trigger never pick a model: they open the list and go into
     its search, which takes focus as soon as it mounts. No avatars, no coloured
     bubbles, no typing dots. `CopyButton` is the `CodeBlock`'s copy on its own: the clipboard API, then the
     selection of `target` (or a scratch field), then "Press ⌘C".
   - **A panel with no room beside the page is a `Sheet`.** A full-height drawer on the Dialog, on the right by default:
     full width on a phone and 24rem from `sm`, `p-panel` inside with its own scroll, a 1px border on its inner edge
     only and no rounding, the Dialog's overlay and close button. It fades in like every overlay and never slides. Use it
     where a settings column stops fitting beside the content, not as a second kind of dialog.
   - **Sections that open in place are a `Collapsible`.** A plain `text-base` trigger with a chevron before the text that
     turns a quarter as it opens, then the content; no height animation, and the content fades. A model's reasoning, an
     Advanced group in a settings panel. It is not navigation: sibling pages are a `TabNav`.
   - **Sibling pages are a `TabNav`.** A page split into sub-pages with their own URLs puts underlined link tabs
     under its header, full width, rather than a side menu; `Tabs` is for state inside one page.
   - **Lists of records are a `DataGrid`.** Sorting and resizable columns are on by default (drag, arrow keys,
     or double-click a column's edge to fit its content), the header sticks, and rows virtualise from 150. Every column with an accessor sorts from its header
     button (a chevron marks the order, `aria-sort` names it, Enter or Space toggles it); give each one
     an accessor that sorts sensibly (numbers as numbers, times as timestamps, statuses by a rank) and
     opt a column out with `enableSorting: false`. Display columns without an accessor, columns without
     a header (icon-only cells), the selection checkboxes and `rowActions` never sort. Give it `onOpen` and `rowLabel` when a row opens
     something (a click anywhere on the row then opens it; once any row is selected, a click or Space toggles the row instead; keep the name a real link for new tabs), `storageKey` to keep a person's column widths and choices, `columnPicker` (with `hiddenColumns` for the
     defaults; show few enough by default that the grid fits, and let it scroll when people add more) when a
     list has more columns than most people need, `rowActions` for one or two buttons per row (pinned to the
     visible right edge, shown at once with no fade on hover, keyboard focus and always on touch; set `--data-grid-surface` to
     `var(--card)` when the grid sits on a card), `DataGridDetail` for a second
     line that compact density hides, `meta.description` on a column to define its header in a `Tooltip` shown on
     hovering or focusing the header (keep `meta.info` for a longer note behind an icon; a hand-built table's header
     takes the same `HeaderTip`), `loading` while its data is on the way (placeholder rows under
     the real header, as tall as real rows through `loadingLines`, named for screen readers by `loadingLabel`
     such as "Loading invoices", not a spinner or a "Loading…" line), `maxHeight` when it shares the page
     with other content. A list that can outgrow one response pages on the server: pass `onLoadMore`, `hasMore`,
     `loadingMore` and `total`, and the grid fetches the next page as the end nears, with placeholder rows while it
     loads and a sticky footer holding "Showing N of M" and a Load more button for keyboard and screen readers; rows
     that arrive above the view (live updates) leave what the reader is looking at in place. Keep
     filters and search on the server too; headers sort only through `sorting` and `onSortingChange`, since sorting
     the loaded rows alone would mislead. Each row is memoised: it redraws only when its record, its selection or
     the grid's view changes, so keep `columns`, `rows`, `rowLabel` and `rowActions` stable (`useMemo`, `useCallback`
     or module-level functions); an inline `rowActions` redraws every row on every render, and selecting a row in a
     list of 100 then takes a visible beat. Plain `Table` is for short static tables (a spec sheet, a diff).
     A hand-built table or grid that sorts from its headers uses `SortButton` (the DataGrid's own header button: a
     chevron on the sorted column only, nothing on the others) and puts `aria-sort={sortAria(direction)}` on the
     `th`; never a local sort header or another icon (arrows, selectors). Its columns resize with
     `useColumnSizing` (on load and when `fitKey` changes every shown column fits its content, room left over is
     shared in proportion, and what does not fit is taken from the widest first; one `flex` column takes what the
     others leave and never goes under its `min`, so a drag, an arrow key or a double-click stops there instead of
     squeezing the others; a column with no cells costs no width; a `storageKey` keeps what a person dragged) and a
     `ColumnResizer` in each `th` (`relative`): drag, arrow keys, double-click to fit, its hint in a `Tooltip`.
     Padding at a row's edges goes on its first and last cells, not on a subgrid row, so a fitted width
     includes it. A CSS grid list works too: `tableRef` takes the grid,
     `width(id)` feeds its `grid-template-columns`, and the header row carries `data-resize-row`. Its 1px separator shows only while the header row is hovered
     or the handle is focused or dragged, so a resting header reads clean. Mark every cell of a column with `data-column`, and
     offer `reset` as "Reset column widths" in the page's view menu.
   - **Side-by-side comparisons are a `CompareTable`.** One column per thing compared, one row per attribute,
     grouped into titled sections. The header sticks to the page's scroller, the attribute column stays pinned
     while columns scroll sideways, and a row that differs carries a 2px `--primary` edge on its label and a
     light `--primary` tint across its cells while matching rows stay muted. The differences switch and its
     count (with `CompareMarker` as the legend) live in `corner`. Mark an objectively best value in its cell
     with a `Badge`; never rank the columns. Pass `onReorder` to let people drag the columns into their own
     order (mouse, touch after a short press, keyboard from the header grip) and keep any move buttons. Pass
     `baseline` (a column id) with per-row `values` to show each other column's signed difference (or Same,
     Different); colour a difference with `better` only where better is objective, and label the baseline column
     in its own header.
   - **The outcome of something a person just did is a toast.** `useToast()` under one `ToastProvider`: a title
     that says what happened, a description only when it adds a fact, and a `tone` that sets the icon - a tick,
     a triangle, a crossed circle or an "i", so the tone reads by shape and not by colour alone.
     Bottom right, newest nearest the corner, three at most; a swipe right or down dismisses one. Success,
     warning and neutral close after 5 s; `destructive` stays until dismissed and interrupts a screen reader,
     because an error read halfway is worse than none. One `action` at most (Undo, Open), and it closes the
     toast. Never toast what the page already shows, and never put a decision in a toast - that is a `Dialog`.
   - **A failure sits where the content would have been.** A page that could not load is an `ErrorPanel` (the
     `plate`: card, centred, at least `min(28rem, 60vh)` tall) under the page's own header and crumbs; a section,
     table body, sheet or dialog that could not load is an `inset` panel inside it, so the frame keeps its height.
     A failed action under a form or in a dialog is an `InlineError` line. The headline is short, the message is
     the server's sentence when it is one, and there is one next action (Try again, Retry, a link). `destructive`
     tone is for real failures; not found and no access are `neutral`. Status, path and request id go in
     `details` - a collapsed Details disclosure with a copy button - never in the headline.
   - **Data on its way is a skeleton shaped like it.** While a page, section or list waits for its data it shows
     `Skeleton` bars where the content will be: rows with the real columns, a label and a value per fact, a chart's
     frame, a card's title and lines. A text bar sits in a box one line tall at the text's own size (`flex h-lh
     items-center`, the bar `h-[0.75em]`), so the placeholder is as tall as what replaces it and nothing moves when
     the data arrives. A bar stays invisible for 300 ms, then fades in over 150 ms and pulses: a fast load shows
     nothing and then the content, never a flash. Under reduced motion it appears after the same 300 ms and stays
     still. Wrap the shapes in `Busy` with a `label` naming what loads ("Loading invoices"): it is `aria-busy`, the
     label is read out, and it fades in on the same 300 ms delay, so a placeholder card's border or a heading bar
     inside it never flashes either. A `Busy` with no label only delays and marks a region that sits inside a
     labelled one. Never a "Loading…" line, a spinner on its own or an empty panel; a button that is working takes
     `loading` instead.
   - **One action with options is a `SplitButton`.** The button does the action (Run); the chevron joined to its right
     opens a menu of settings for it, such as a `DropdownMenuCheckboxItem` for Auto-run. `menuLabel` names the chevron
     for screen readers, and `tip` puts the shortcut in a tooltip on the button.
   - **Actions on a row of a hand-built list are `RowActions` of `RowAction`s.** A settings list of connections,
     keys or routes puts Test, Edit and Delete at the row's right end as ghost icon buttons (`size="icon-sm"`, a
     Tabler icon, the name in `aria-label` and in a `Tooltip`), hidden until the row (`group/row`) is hovered or
     anything in it has keyboard focus, kept while a menu or dialog it opened is up, and always shown on touch.
     It is the one sanctioned hover reveal for row actions, beside the `DataGrid`'s `rowActions` and the `Tree`'s
     `TreeRowMenu`; never hide a row's only way to an action behind hover alone. An action that cannot run now
     takes `blocked` with the reason: it stays focusable, is drawn at half strength and its tooltip says why.
     Destructive ones (`destructive`) go last and turn red on hover; a confirmation is still a `ConfirmDialog`,
     with the `RowAction` as its `trigger`.
   - **Picking one item from a long list is a `SearchList`.** A search field over the list it filters, in a dialog or
     inline: the first match is highlighted, arrows move, Enter or a click picks, Escape clears. Leave already-picked
     items out of `items` rather than disabling them.
   - **A tooltip that may have nothing to say is a `Tip`.** It renders its child alone when `tip` is empty, so callers
     never branch on it. **A page's parents are `Breadcrumbs`** (`Crumb[]`, the current page left out unless it links).
     **A filtered list that shows nothing is `NoMatches`** with its reason and a Clear filters button; `ClearFilters`
     is the same button beside the filters, shown only while a filter is set. `useDebounced(value, ms)` settles typing.
   - **Picking one record from a list that can grow is a `PickDialog`.** Datasets, models, bases, sources: anything
     people add more of. Its trigger looks like a select (the chosen label and icon, or the placeholder, and a
     chevron), and a click opens a dialog with a title and a `SearchList` at any count, never a dropdown, so the
     control is the same with 3 records or 3,000. It takes `PickSelect`'s options (`meta` on the right, `description`
     or `group` under the label, `disabled`), marks the current choice with a check, and holds header `actions` such as
     "Upload new"; a `trigger` swaps the select look for a button. Short fixed lists (formats, methods, presets) stay a
     **`PickSelect`**: a plain `Select` with groups, separators, a muted `meta` on the right and an optional large
     trigger with icon and description, which past 50 choices (`searchPast`) opens a `SearchList` in a popover.
   - **Picking one item that can come from a few places is a `TabbedSearchList`.** One search field over tabs
     (suggested, all, yours, add new): it filters every tab at once, each tab shows its match count, and a tab with
     no matches offers the tabs that have some. Groups label sections inside a tab, `actions` sit at the right end of
     the tab row (a `FilterMenu` when a tab has filters), and a tab can be a form instead of a list. In the field,
     arrows move, Enter picks, Escape clears then closes; Tab reaches the tabs, arrows switch them and Arrow down
     returns to the field. Put it in a dialog of fixed height.
   - **Finding one thing across a whole product is a `SearchMenu`.** A search field (settings, pages, records) whose
     matches drop down under it in groups. The app filters and ranks (name matches first, then section, then
     description and synonyms) and marks the matched terms with `HighlightText` (on `--highlight`); the first match is highlighted,
     arrows move, Enter or a click opens it, Escape clears. Say when nothing matched and suggest a broader word. Bind
     `/` (off in text fields) and Cmd/Ctrl+K to focus it, and show `/` as the field's `shortcut`.
   - **Several filters on one list fold into a `FilterMenu`.** One outline button with the active count; its panel
     has a titled section per filter (checkboxes with counts, or a switch), the number of matches and Clear. Use
     separate `CheckboxSelect`s only when there are one or two filters and room for them. A `CheckboxSelect`
     trigger sizes to what it says, from 8rem to 16rem, and past that truncates with the whole text in a
     `Tooltip`; its list opens under its left edge and grows to its longest option, up to 24rem, and truncates past it.
   - **A filtered list says how much it shows.** `FilterCount` sits after the filters and `ClearFilters`: "3 of 11
     jobs", the same words whether a filter is set or not, so the toolbar never jumps; give `plural` when the noun
     does not take an s. It is an `output`, so a screen reader hears the new count after a filter changes.
   - **Shortcuts are visible `Kbd`s.** A key a screen answers to shows where it acts: a `Kbd` inside the button
     it presses (it takes the button's ink), or a `KbdHint` line, keys then what they do, under the toolbar.
     Single-letter keys stay off while focus is in a text field.
   - **Hierarchies are a `Tree`.** Sources, folders, files, schemas: anything a person opens level by level.
     It is the WAI-ARIA tree (arrows move and open, Enter selects, typing jumps by name) with 32px rows, the
     selected row on `--accent`, a functional icon per node and a muted count on the right. Filter it with
     `filterTree` so matches keep their ancestors; open `ancestorsOf` a node before selecting it from a link.
     Nodes marked `draggable` and `droppable` move by drag and drop when `onMove` is set (mouse after 4px, touch
     after a press); drag is pointer-only, so every movable row also needs a "Move to…" dialog with a folder picker.
     Row commands go in `rowActions`, which returns a `TreeRowMenu`: a … button after the count that shows on hover,
     on keyboard focus and while its menu is open, and always on touch. Its label is "Actions for <name>", every item
     carries an icon, destructive ones come last after a separator. Tab from the focused row reaches its button,
     Shift+F10, the context menu key and a right click open the menu from the row, and nothing pressed inside the
     slot selects, drags or moves the row. A node that is a page of its own carries an `href`: its whole row is then
     a real link, so middle-click, Cmd/Ctrl-click and the browser's link menu ("Open in new tab") work, while a plain
     left click still selects through `onSelect` and never follows the link. On such rows right click is the
     browser's, and the row menu opens from the … button, Shift+F10 and the context menu key. Files show a `FileTypeIcon` (one `--file-*` token per format, at 3:1 or
     more on every palette's page, card, hover and selected fills) and a `FileName` with the extension at 50%
     opacity; pass the plain name as `textValue`.
   - **Borders, not shadows.** In-flow surfaces separate with `border` (1px `--border`); `shadow-e1`
     is `none`. Only floating layers (menu, popover, select, dialog) carry `shadow-e2`, a hairline
     lift. No `shadow-sm/md/lg`, no coloured glow, no `drop-shadow`. `Tooltip` and `InfoTip` take
     `--tooltip`, `--tooltip-foreground` and a 1px `--tooltip-border`: ink on paper in light, a raised
     dark surface with page-ink text in dark, never a light chip on a dark page.
   - **No gradients, blur or glass.** No `bg-gradient-*`, no `backdrop-blur`, no `filter: blur()`
     in motion, no translucent `bg-*/80` over content. A gradient is legal only where it *is* the
     data: the colour picker's hue and saturation fields. One exception: filled and secondary buttons
     carry a 1px top-lit edge (white, 35% light / 20% dark) that fades down the sides, and `StatusDot`'s
     comet draws its tail as a conic fade.
   - **Corners are small and square-ish.** 2px controls, 4px popovers, 6px cards (`--radius:
     0.25rem`). `rounded-full` only for things that are round by convention: switch, radio, a
     slider thumb, a status dot, an avatar. No pill badges, no pill tabs.
   - **Tabs are square.** `Tabs`, `TabNav`, `SegmentedTabs`, `CodeTabs` and `TabbedSearchList` take
     `rounded-none` on the list, every tab, its fill, its indicator and its focus ring, whatever the
     preset's `--radius`. A tab row is 36px (`h-9`, 12-14px side padding, `text-base`) - one step over a 32px
     control so a page's sections read above its toolbar; `size="sm"` drops `Tabs`, `TabNav` and
     `SegmentedTabs` back to 32px (`TabNav`, `TabsList`) or 34px (`SegmentedTabs`) for a dense toolbar or
     a chart header. `TabbedSearchList` keeps its 40px row. A `SegmentedTabs` segment whose label needs
     explaining takes `tip`, a `Tooltip` on that segment alone, and one that a picture helps takes `icon`, a
     16px Tabler icon before its label (give every segment one or none).
   - **A mode switch is not a tab row.** `ModeSwitch` moves one editor between two or three ways of doing
     the same job, such as building rows from picked columns or from SQL. It is a radio group that fills
     its column: a 38px `secondary` track (`input-background` after dark) with 3px inset, and the chosen
     mode a raised `card` segment with a `control-border` edge and its icon in `primary`. Its corners follow
     the preset (`rounded-md` track, `rounded-sm` segment). Use `SegmentedTabs` to switch views of one thing.
   - **Status is coloured text in a 1px outline**, or a dot plus text - not a pastel pill. `-soft`
     fills are for callouts and selected rows. The dot is always `StatusDot`, never a hand-rolled
     `rounded-full` span, so one change restyles every product.
   - **One hover, one selected.** Hover and keyboard highlight fill with `--secondary` everywhere:
     controls, options, menu items, nav items. `--accent` marks what is selected: the current nav
     item, the chosen option. Rails sit on the page colour behind a 1px border. Text on `--accent` takes
     `--accent-foreground`: a selected `TableRow` (and every `DataGrid` row) turns its `text-primary` links to
     it, because `--primary` on `--accent` is 3.4-3.9:1 (Cobalt and Instrument light, 2.8:1 Cobalt dark).
   - **Motion is feedback, not show.** Overlays fade in ≤150ms (a `StatusDot` changing state takes 300ms); no zoom-in, no bounce, no sliding
     pill, no hover lift, no `transition-all`. Buttons and links change state instantly
     (`base.css` zeroes their transitions). The checkbox is the one control that
     animates: its fill grows in over 100ms and its tick draws over 120ms, on inner elements so the button itself
     stays instant, both with a `motion-reduce` escape. The one other moving part is the `Collapsible` chevron, which
     turns over 100ms, none under reduced motion.
   - **A few choices that each need a sentence are cards, not a dropdown.** `RadioCards` with `RadioCard` (icon,
     title, badge, description, then facts as children) in a two-column grid; a disabled card stays visible and says
     why. A dropdown whose options need descriptions grows wider than its trigger and hides the choice behind a click.
   - **A button that is working says so.** While its action runs, a button takes `loading`: it keeps its size and
     colour, its label hides under a centred spinner (still under reduced motion), and it is disabled and
     `aria-busy`. Never only `disabled`, and never a label swapped for "Saving…", which changes the width.

### Status language (use the matching Badge variant / token - don't improvise)
| meaning | token / `<Badge variant>` | colour |
|---|---|---|
| shipped / done / live | `success` | green |
| building / running / info | `info` | blue |
| awaiting **your** approval | `approval` | violet |
| queued / todo / idle | `neutral` | slate |
| at-risk / caution / reject | `warning` | amber |
| blocked / killed / error | `destructive` | red |
| autopilot / brand emphasis | `accent` / `default` | brand |

Each has a `-soft` fill token for callouts and selected rows. Badges are outlined, not filled.

**`StatusDot`** is the dot in "a dot plus text": the comet family, seven states that each have their own shape, so
none depends on colour alone. Pass `state`; `tone` (`success`, `warning`, `destructive`, `info`, `neutral` or
`muted`, which is `--faint`) only re-colours it, and each state has a default tone. Sizes: `md` 16px (default,
beside body text), `sm` 14px (beside secondary text), `lg` 20px, `xl` 28px, `2xl` 40px for headers and cards.
`sm` and `md` draw a heavier version of every shape, so a dot in a list reads at a glance: a thicker ring (r 8.6), a
bigger core (inset 30%), a comet tail that starts at 75°, six Queued dots, bolder strokes. The table gives the fine
version, drawn from 20px up. The owner chose the heavier small sizes on 2026-12-11, after 14px fine dots were hard
to see.

| state | default tone | look |
|---|---|---|
| `working` (training, downloading, starting, scoring) | `info` | a comet orbiting a centre dot: a conic tail (clear 0-200°, the tone at 360°) masked to a band, one turn every 1.2s; the core is inset 33% |
| `live` (serving) | `success` | the same comet, one turn every 3s |
| `ready` | `success` | still: a ring at 35% (r 9, 3.2 on a 24 grid) round a solid dot (r 4.6) |
| `queued` | `muted` | eight round dots on the ring (r 9, 2.4 wide, round caps), no core, the ring turning once every 9s |
| `paused` | `info` | the comet frozen at -60° with its core, in its own tone at 45% |
| `failed` | `destructive` | still: a ring at full strength (r 8.9, 2.2) round an exclamation mark |
| `stopped` | `muted` | still: an empty 3px ring |

With a known share, `progress` (0-100) on `working` swaps the comet for a ring that fills from 12 o'clock over a 35%
track, round caps, core still; the comet means the share is unknown. The old props still work and map onto states:
`waiting` is `queued`, `progress` is `working`, `active` is `live` in `success` and `working` otherwise,
`tone="muted"` alone is `stopped`, `tone="destructive"` alone is `failed`, any other tone alone is `ready`.

Motion says something is going on or has changed, nothing else: Working and Live turn, Queued's ring of dots turns
slowly so waiting reads as alive (the owner's choice on 2026-12-11), and only two changes animate, both 300ms: Queued to Working fades the dots into the comet, Working to Ready lets the comet finish its turn and fade
into Ready's dot. Under `prefers-reduced-motion` the comet is a still arc (Working's head at 12 o'clock, Live's at 6),
Queued's dots stand still and state changes are instant. The comet's tail is the one gradient the kit draws for status, and only because the
fade *is* the motion's direction.

Every dot carries the kit `Tooltip`: the state (or `label`), the percent, how long it has been so (`since`, a date)
and `detail`: "Training 40% · 4 min", "Failed · 2 min ago: out of memory" (ongoing states give a duration, settled
ones "ago"). `statusDotTip()` builds the same string. Inside another `TooltipTrigger` (a `Tip` round the
status words, say) the dot drops its own tooltip so two never open at once; put what it would say in the outer one. The dot is decorative (`aria-hidden`) because the words beside
it say the status; pass `label` only when it stands alone, which gives it `role="img"` and an `aria-label`, with the
percent when there is one. Keep the words in `text-foreground`; the hue carries the status. Never pair it with a
`Badge` for the same status. The muted states clear WCAG 1.4.11's 3:1 against the page and the card in every palette,
both modes: `--faint` is at least 4.22:1, and Queued's dots are 2.4 wide from 20px up and 3.6 wide in the heavier
small sizes, so they render above 4:1 on Default light and dark once anti-aliased.

The dot centres on its line of text in every layout: in a row that centres its items, in one that aligns baselines,
and inline in a sentence. An empty `::before` 0.68em tall gives it a baseline 0.34em under its centre, where the
middle of a capital letter is. Never nudge a dot with a translate or a margin.

## 2. Shared vocabulary - vary it freely

The tokens and the 19 primitives are a *vocabulary*, not a look. A product changes its look by
redeclaring token **values** in its own `tokens.css` after the import - `:root { --primary:
#0c736f; --radius: 0.5rem }` and the same again under `.dark` - never by editing a component.
What is yours to set:

- **Theme preset.** The ten in `src/lib/theme-preset.ts` bundle all four axes below at once, and
  `<ThemePicker />` swaps them at runtime. "Theme" there means the **preset**; `Theme` in
  `src/lib/theme.ts` means `light | dark`, the **mode**. Presets are the cheapest way to vary the
  look, and the default applies by *removing* every override so it cannot drift. Instrument is the
  default and is exactly `tokens.css` (Slate palette, Instrument type, Sharp radius, Default
  space). Terracotta is the original authored theme (called Paper until 2026-10-30) - cream,
  terracotta, the Grotesk type pairing (Inter over Space Grotesk), 12px corners - kept as an opt-in
  preset that needs `obp-ui/fonts-alt.css`. Cobalt is the Mona type pairing (Mona Sans over JetBrains Mono) with Tight 8px/12px corners over cool neutrals and a clear blue, with a black page in dark;
  it needs the same stylesheet. The other seven quote a
  product whose surfaces are widely known - Vercel, Linear,
  GitHub, X, Hyperagent, Supabase, Stripe - so that "make it look like X" is a preset id rather
  than a fresh argument about hexes. They are readings of those interfaces in this kit's
  vocabulary, corrected to §1's floors; they are not those products' design systems, and nothing
  in the kit is branded.
- **Palette.** The eighteen in `src/lib/palette.ts` are the colour axis: achromatic surfaces,
  brand at 90% of the sRGB ceiling solved against 4.5:1 on the page for the nine generated ones,
  and quoted surfaces for the seven brand literals. Ship one, ship the picker, or write your own
  values - a new one has to clear the floors in §1.
- **Fonts.** Nothing in the kit hardcodes a family: `base.css` reads `var(--font-sans)` and
  `var(--font-display)`, and that is the only place a family is named. `obp-ui/fonts.css` loads
  the default three (Public Sans, Intel One Mono, Spectral), self-hosted from `@fontsource` - never
  a Google Fonts `@import`, which a Tauri CSP blocks and which leaks every page view to a third
  party. `obp-ui/fonts-alt.css` loads every other family a preset names (Inter, Space Grotesk,
  JetBrains Mono, Geist, Geist Mono, IBM Plex Sans, Mona Sans, Fraunces, Instrument Serif, Iosevka).
  Iosevka is the one family not on `@fontsource`, whose copy is stuck at v22: v34.9.0 is
  vendored in `src/styles/fonts/iosevka/` (OFL, `LICENSE.md` beside it), Iosevka and Iosevka
  Aile at 400/500/600/700 plus 400/700 italic, subset to latin, latin-ext and a symbols range
  (arrows, box drawing, technical glyphs) with only the standard OpenType features kept, so
  ligatures and `tnum` survive. `obp-ui/fonts-iosevka.css` loads it alone. To move it to a new
  release, unzip `PkgWebFont-Unhinted-Iosevka` and `-IosevkaAile` into one folder and run
  `python3 scripts/subset-iosevka.py <folder>/WOFF2-Unhinted` (needs `fonttools` and `brotli`). `--font-display`
  defaults to `var(--font-sans)`: headings are Public Sans at a heavier weight, not a second
  face. Swap all four, or skip `fonts.css` and take the system stack. A preset's type axis is exactly this override - but it
  only names families, so the app still has to import the stylesheet that loads them
  (`obp-ui/fonts.css`, `obp-ui/fonts-alt.css`) or the token falls silently through to `system-ui`.
- **Type sizes.** The seven `--type-*` values and their `-leading` pairs. Redefine them and the
  whole kit resizes: the 167 type classes in `src` name a *step* (`text-sm`, `text-lg`), never a
  value. What you cannot vary is the number of steps or their nature - seven static rem values, no
  fluid step. See the archetype section.
- **Radius and elevation.** `--radius`, `--radius-card`, `--shadow-e1/e2`. A product may give
  `--shadow-e1` a value back; the primitives still never reach for Tailwind's `shadow-sm`. (35 literal
  `rounded-[Npx]` survive, 21 of them in `canvas/` - verbatim prototype ports that do *not* follow
  `--radius`. Debt, not licence.)
- **Density and measure.** `--measure` (the 42rem editorial column), `--spacing`, and which
  primitives you mount at all. `--spacing` is the whole density axis on its own: Tailwind v4
  compiles every spacing utility as `calc(var(--spacing) * N)`, so one value moves control
  heights, gaps, padding and icon boxes together. Measured on a real `<Button>` (`h-8`):
  `0.22rem` → 28.16px, `0.25rem` → 32.00px, `0.28rem` → 35.84px.

BuyDiff shows the range: same primitives, same fonts, same radius, a teal brand at 5.33:1 on the
page - and it does not read as cslopslop. WebInvoke shows the other half: it kept the terracotta
tokens untouched and still reads as a different product. Neither difference came from the palette.
Both came from tier 3.

## 3. cslopslop's own - available, not prescribed

`obp-ui/shell` · `obp-ui/console` · `obp-ui/chat` · `obp-ui/canvas` · `obp-ui/nav-ui`
(plus the opt-in `obp-ui/canvas.css`).

One product's archetype: a rail-and-canvas frame, a bottom-docked agent console, a co-pilot
thread, an infinite board, ten tab treatments. They sit behind their own entry points rather than
the root barrel because **mounting `AppShell` + `ConsoleDock` makes a product read as cslopslop in
a different hue.** A fine thing to choose - it is what an archetype is for - but a choice with a
consequence, so it has to be visible at the import line.

A marketing surface or a data-dense app should expect to build its own frame; both that exist
already did. BuyDiff and WebInvoke each carry the whole `shell/` directory in their forks and
mount zero files of it. (`canvas` is separate for a second reason: `@xyflow/react` is an optional
peer, and an app without a board must not pay for it.)

`obp-ui/chat` is split. The `panel` and `thread` variants (avatars, primary bubbles, typing dots, the
docked co-pilot) are cslopslop's. The `inset` panel, the `plain` bubble, the
`dock` composer and the answer parts (`ChatReasoning`, `ChatToolCall`, `ChatNotice`, `ChatPending`,
`ChatMeta`, `ChatActions`) follow §1 and are the shared way to show a conversation with a model (§1.9).

## Archetypes - the next axis, not the next fork

The kit encodes exactly **one** archetype today: an operator console - dense rails, hairline
borders, sentence-case captions, near-zero motion, one editorial column. Two more are wanted, a customer-facing
marketing surface and a data-intensive one. The rule that stops that becoming three forks:

- **One kit, one token layer.** An archetype is a **preset over scales** - type, density, radius,
  motion - exactly as a palette is a preset over hue. It ships as token values, not as a second
  component tree. §3 is not the counter-example: `shell/` and `console/` are one product's
  *composed screens*, and a second archetype may earn its own entry point of composed screens the
  same way. What it may never have is a second copy of a primitive, a token or a scale.
- **A scale has to exist as a token before an archetype may vary it.** Type does
  (`--type-sm` … `--type-3xl`), and so does **density** - that entry used to read "not tokenised
  at all - every primitive spells its own `h-9 px-4 gap-2`", and that was wrong. Those utilities
  compile to `calc(var(--spacing) * N)`; 254 such declarations in the built gallery CSS, all
  against one `--spacing`. The whole kit re-measures from one inline property and no primitive
  changes. Radius steps and motion are still the gap: `--radius-sm/md/lg/xl` look like steps but
  are `calc()` off `--radius` inside `@theme inline`, so they are substituted into the utilities
  at build time and cannot be set independently. Add the token first; if varying a scale means
  touching a component, the token is what is missing.
- **No archetype gets built until two real surfaces need it.** One product's need is a token
  override. Two is a preset.

The evidence that this is needed: **PicSuper left the system entirely.** It wanted fluid display
type (`clamp()` on three steps), a brand-tinted CTA shadow, eight radius steps (`--radius` plus
`-sm/md/lg/xl/cta/card/zone`) and light-only - and the kit has a slot for none of those,
so PicSuper took none of the kit. That is the real cost of a single archetype: not that the
products look alike, but that the ones that do not fit walk away with nothing.

**One line:** tokens are the knob, primitives are shared, the archetype is opt-in, and this file
is the law.

---

## Re-branding a product

Paste this after the import. Twenty-one variables re-skin everything - buttons, links, focus
rings, hover washes, borders, and the logo mark, which fills from `var(--primary)`.

```css
@import "obp-ui/styles.css";

:root {
    --background: #ffffff;   --foreground: #111111;
    --card: #ffffff;         --card-foreground: #111111;
    --popover: #ffffff;      --popover-foreground: #111111;
    --secondary: #f3f3f5;    --secondary-foreground: #111111;
    --muted: #f3f3f5;        --muted-foreground: #5a5a63;
    --faint: #7a7a85;
    --primary: #7c3aed;      --primary-foreground: #ffffff;
    --accent: #ede9fe;       --accent-foreground: #5b21b6;
    --border: #e4e4e8;       --border-soft: #efeff2;
    --input: #8a8a93;        --ring: #7c3aed;
}

.dark { /* same keys, dark values */ }
```

Or set `--primary` alone: `--accent`, `--accent-foreground` and `--ring` derive from it in
`tokens.css` via relative `oklch()`.

No JS, no rebuild, no flicker, works with JS disabled. `makePalette` + `setCustomTheme` is the
runtime alternative; it costs 5.5 kB gzip and flashes the default brand first, because
`prePaintScript` restores light/dark but not preset tokens. Use it only for a live theme picker.

**The six status hues are not in that list on purpose.** success, warning, info, approval, neutral
and destructive are meaning, not brand, and stay constant across every product. If a product has
a reason to move them anyway, they are twelve more variables in the same block - `--success` and
`--success-foreground`, six pairs - and §1.5 is the condition for doing it.

**The one thing to eyeball:** `--primary` is the link colour and the focus ring, not just a button
fill, so a pale brand colour makes links unreadable. Take the brand's hue and adjust its lightness
until it reads as text - that is what the default does, `#1c6be0` light (4.52:1 on the page) and
`#8eb7f8` dark, and what Terracotta does with `#c8643c` / `#e0794c`.
The logo file keeps the exact brand colour; it answers to no contrast floor.

## Two operational notes that used to live in the README

**Tauri CSP.** `app.security.csp` (nested under `app` in v2, not at the root as in v1) can keep
`style-src 'self'` - no `'unsafe-inline'`. Base UI has no `react-remove-scroll`, and `UIProvider`
sets `CSPProvider disableStyleElements` because the one rule it would inject ships in `base.css`.
`build.target` is `safari16` for Tailwind v4's `@property`.

**One React.** `resolve: { dedupe: ["react", "react-dom"] }` in the consumer's vite config. pnpm's
strict `node_modules` plus a symlinked package is the exact shape that yields two React copies; the
symptom is "Invalid hook call" the first time a Base UI primitive mounts.
