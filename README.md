# Monoform UI

Monochrome React components for data-rich enterprise workflows and AI-native products.

[Open the live component documentation](https://sihongjun.github.io/Monoform-UI/)

> Current status: `0.3.0-beta.2` internal Beta. The component surface is broad and usable, but DataGrid, Agent surfaces, advanced inputs and charts remain Beta; WebGL effects are Experimental. The full release gate is still in progress.

## Included in this tranche

- Theme: `ThemeProvider`, `useTheme`, light/dark/system, comfortable/compact density.
- Layout and type: `Stack`, `Grid`, `Container`, `Prose`, `Text`, `Heading`, `Icon`, `Link`, `Separator`, `AspectRatio`, `Code`, `Kbd`, `VisuallyHidden`.
- Actions and identity: `Button`, `IconButton`, `SegmentedControl`, `Badge`, `Tag`, `Avatar`, `AvatarGroup`, `StatusDot`, `CheckList`.
- Cards: `Card`, `CardHeader`, `CardTitle`, `CardDescription`, `CardContent`, `CardFooter`.
- Forms: `Field`, `Input`, `Textarea`, `SearchInput`, `Checkbox`, `Switch`, `RadioGroup`, `RadioGroupItem`, `Select`.
- Feedback and navigation: `Alert`, `Progress`, `Spinner`, `Skeleton`, `EmptyState`, `Tabs`.
- Overlays: `Dialog`, `AlertDialog`, `Drawer`, `Popover`, `Tooltip`, `DropdownMenu`, `ContextMenu`, `HoverCard`, `Toast`.
- Navigation: `AppShell`, `PrimaryNavigation`, `Sidebar`, `NavMenu`, `NavigationMenu`, `CommandPalette`, `PageHeader`, `PageBreadcrumb`, `Breadcrumb`, `Pagination`, `Stepper`, `Toolbar`, `SkipLink`.
- Advanced input: `PasswordInput`, `NumberInput`.
- Structured input: `InputGroup`, `CheckboxGroup`, `Slider`, `RangeSlider`, `Combobox`, `MultiSelect`, `Autocomplete`, `TreeSelect`, `PeoplePicker`, `TagInput`, `Calendar`, `DatePicker`, `DateRangePicker`, `Upload`, `FileInput`.
- Localization: `LocaleProvider`, `useLocale`, `zhCNMessages`, `enUSMessages`, `MonoformMessages`, `DeepPartial`.
- Motion effects: `BorderBeam`, `ThinkingOrb`, `ThinkingOrbStatus`, `VoiceBeam`, `VoiceRing`, `BotAvatar`, `MetalFx`, `MetalText`, `MetalBadge`, `ImageGeneration` and related microphone/metal hooks.
- Agent interface: `AgentInput` with model selection, configurable parameters, attachments, keyboard submission and structured payloads.
- Agent conversation: `ChatThread`, `ChatMessage`, `StreamingText`, `MessageActions`, `ReasoningPanel`, `ToolCall`, `ToolResult`, `Citation`, `AttachmentList`, `SuggestionList`, `ClarificationPrompt`, `ApprovalRequest`, `PlanReview`, `ModelSelector`, `ContextMeter`.
- AI evaluation harness: `RunOverview`, `TraceViewer`, `EvaluationSummary`.
- AI page recipes: a chat workspace, agent task console and creation studio composed entirely from Monoform components.
- SaaS page recipes: dashboard, settings, team, data list with detail and empty workspace, including a React Hook Form + Zod settings example.
- Data workbench: `FilterBuilder`, `ColumnSettings`, `SavedViews`, `BulkActionBar`, `TreeView`, `Timeline`, `MediaGrid`, `DocumentList`, `List`, `Table`.
- Charts: `Sparkline`, `LineChart`, `BarChart`, `DonutChart`, `RadialGauge`.
- AI interface: `AIStatusOrb`, `AIStatusPill`, `aiStatusLabels`.
- Utilities: `useControllableState`, `cn`.

The package exposes a Chinese-first surface with explicit Stable, Beta and Experimental maturity. The 146-component figure reflects the current catalog, not a claim that every listed component is release-ready.

## Development

```bash
pnpm install
pnpm dev
```

Open `http://127.0.0.1:5174`.

## Starter templates

Three runnable Vite starters live under `starters/`:

```bash
pnpm --filter @monoform-ui/starter-saas-dashboard dev
pnpm --filter @monoform-ui/starter-ai-workspace dev
pnpm --filter @monoform-ui/starter-settings-admin dev
```

They cover a SaaS dashboard, an AI workspace and a settings page with React Hook
Form + Zod. Each starter uses Monoform components and focused package entrypoints
without adding another CSS framework.

`@monoform-ui/react/core` does not require DataGrid or visual-effect peer
dependencies. Install `@tanstack/react-table` and `@tanstack/react-virtual` for
the `data` entry, and the documented visual peer set for `ai` or `effects`.

```bash
pnpm typecheck
pnpm test
pnpm build
pnpm compat:check
pnpm build:starters
pnpm size:check
pnpm startup:check
pnpm test:e2e
pnpm verify:package
```

Release maturity and version rules are defined in [RELEASING.md](RELEASING.md); user-visible changes are tracked in [CHANGELOG.md](CHANGELOG.md).

## Package usage

```tsx
import { Button, ThemeProvider, AIStatusOrb, AIStatusPill } from "@monoform-ui/react";
import "@monoform-ui/react/styles.css";

export function App() {
  return (
    <ThemeProvider
      initialMode="system"
      initialDensity="comfortable"
      initialColorScheme="ember"
    >
      <AIStatusOrb state="thinking" />
      <AIStatusPill state="searching" elapsed="2.4s" />
      <Button variant="primary">Continue</Button>
    </ThemeProvider>
  );
}
```

For smaller applications, focused entry points avoid loading AI, data and WebGL code unless they are used:

```tsx
import { Button, ThemeProvider } from "@monoform-ui/react/core";
import { LineChart } from "@monoform-ui/react/charts";
import { AgentInput } from "@monoform-ui/react/ai";
import { DataGrid } from "@monoform-ui/react/data";
import { ImageGeneration } from "@monoform-ui/react/effects";
import "@monoform-ui/react/core.css";
import "@monoform-ui/react/charts.css";
import "@monoform-ui/react/effects.css";
```

`styles.css` remains the compatibility entry containing both core and effect styles.

## Localization

Components default to Simplified Chinese (`zh-CN`), including visible copy, dates and screen-reader labels:

```tsx
<ThemeProvider locale="zh-CN" initialMode="system">
  <Button>继续</Button>
</ThemeProvider>
```

Use the built-in English dictionary without changing component APIs:

```tsx
<ThemeProvider locale="en-US">
  <Button>Continue</Button>
</ThemeProvider>
```

Override selected messages while inheriting the rest of the dictionary:

```tsx
<ThemeProvider
  messages={{
    common: { loading: "正在准备" },
    forms: { searchPlaceholder: "查找内容" },
  }}
>
  <Spinner />
  <SearchInput aria-label="搜索" />
</ThemeProvider>
```

`useLocale()` exposes the current locale, merged messages and locale-aware date/number formatters. Explicit component props such as `label`, `placeholder` and `aria-label` always take precedence over defaults.

Typography uses shared font-size, line-height and letter-spacing tokens. `Prose` provides long-form paragraph, heading, list, quote and code rhythm; `Icon` standardizes Lucide sizes, stroke width and decorative or labeled accessibility semantics.

## Visual scales and content economy

Monoform uses separate scales for separate jobs:

- layout spacing uses a 4px base grid and an 8px macro rhythm;
- control outer geometry uses a 4px grid;
- typography uses optical sizes with explicit 4px-rhythm line heights;
- icons, radii, borders and colors keep their own optical or semantic systems.

Product optimization work preserves existing copy by default. Do not add titles,
subtitles, descriptions or helper copy unless the text communicates risk,
permissions, constraints, units, errors, empty states or another required
decision.

Semantic spacing roles are `inline`, `compound`, `group`, `block`,
`panel-inset`, `section` and `page`. Standard Cards use a 24px panel inset, 8px
between title and description, and 16px from the heading group to content.
Compact density uses 20px, 8px and 12px respectively.

Peer modules in one visual row must share layout tracks. Equivalent title
baselines, content starts, horizontal separators and vertical dividers must align
within 1 CSS pixel. Do not use transforms, placeholder copy or per-module offsets
to fake alignment.

## Component sizes

Form controls and selectors support a shared `ControlSize`:

```tsx
import type { ControlSize } from "@monoform-ui/react/core";

<Input size="sm" />
<Select size="md" options={options} />
<Button size="lg">继续</Button>
```

- `ControlSize` is `"sm" | "md" | "lg"`.
- Dialog and Drawer use `SurfaceSize`, which adds `"full"`.
- An explicit `size` always overrides the provider’s `comfortable` or `compact` density.
- Omitting `size` keeps the density-responsive default.
- `sm` is 32px, comfortable `md` is 40px, and `lg` is 48px.
- Compact default is 32px.
- A bare `Select` defaults to `width="auto"` so filter bars stay on one horizontal
  scan line. A `Select` placed inside `Field` automatically becomes `width="full"`;
  explicit `width` still wins.

## Motion effects

Monoform integrates the MIT-licensed Libraries.dev effects with its theme and locale providers:

```tsx
import {
  BorderBeam,
  ThinkingOrb,
  ThinkingOrbStatus,
  VoiceBeam,
  VoiceRing,
  BotAvatar,
  MetalFx,
  MetalText,
  MetalBadge,
  ImageGeneration,
  type ImageGenerationHandle,
} from "@monoform-ui/react";
```

- `BorderBeam` supports rotating, line and pulse variants.
- `ThinkingOrb` supports all nine states at tuned 64px, 32px and 20px sizes. `ThinkingOrbStatus` combines the 32px or 20px Orb with localized status text and optional elapsed content in a horizontal capsule.
- `VoiceBeam` and `VoiceRing` accept a microphone stream or a manual audio level. `VoiceRing` shows its full spectrum with no emotion, then shifts to green (`positive`), blue (`calm`) or red (`negative`); `emotionColors` can replace those RGB values. `useMicrophone` and `useVoiceRingMicrophone` expose permission state and controls.
- `BotAvatar` supports all 18 library shapes, fabric or plastic shading, and idle, working or sleeping states.
- `MetalFx`, `MetalText` and `MetalBadge` use the stable WebGL renderer; unsupported browsers retain the wrapped content as a usable fallback.
- `ImageGeneration` adds an organic pixel-mosaic loader, image reveal, hide and regenerate transitions. It supports `pixels-organic`, `pixels-mechanic` and `sweep-gradient`, exposes imperative controls and automatically falls back to an interactive static preview without WebGL or when reduced motion is requested.

The wrappers resolve theme from `ThemeProvider`, provide Chinese accessible labels by default and apply reduced-motion safeguards. See [THIRD_PARTY_NOTICES.md](THIRD_PARTY_NOTICES.md) for attribution.

```tsx
<ThinkingOrb state="working" size={64} />
<ThinkingOrbStatus state="searching" size={20} elapsed="2.4 秒" />

const imageRef = useRef<ImageGenerationHandle>(null);

<ImageGeneration
  ref={imageRef}
  preset="pixels-organic"
  images={["/preview-a.jpg", "/preview-b.jpg"]}
  pixelScale={0.9}
>
  <img src="/preview-a.jpg" alt="生成结果" />
</ImageGeneration>;

imageRef.current?.triggerReveal({ hold: "manual" });
imageRef.current?.triggerHide();
imageRef.current?.triggerRegenerate({ durationMs: 2600 });
```

`respectReducedMotion` defaults to `true`. The documentation demo sets it to `false` so visitors can inspect the real 3-second pixel dissolve even when their operating system reduces ambient animation.

The localized `onPhaseChange` callback reports `loading`, `revealing`, `visible`, `hiding`, `regenerating`, `idle`, `fallback` and `reduced-motion`.

## Backgrounds and surfaces

The static background system is available from the root entry or the focused `backgrounds` subpath:

```tsx
import { Backdrop, Surface } from "@monoform-ui/react/backgrounds";
import "@monoform-ui/react/backgrounds.css";

<div style={{ position: "relative" }}>
  <Backdrop preset="ambient" intensity="subtle" motion="drift" mask="edges" />
  <Surface preset="glass">Agent workspace</Surface>
</div>;
```

- `Backdrop` defaults to `none` and provides `ambient`, `grid` and `grain` treatments. Legacy `aura` and `blueprint` names remain for compatibility.
- `Surface` recommends `plain`, `raised` and `glass`. The legacy `signal`, `etched`, `spotlight` and `matrix` presets remain deprecated for one compatibility cycle.
- `MediaBackdrop` accepts custom light, dark and responsive sources for real product screenshots or brand-owned media.
- The old curated `orbital-field`, `monolith-field`, `signal-lattice` and `optical-fog` presets remain available until planned removal in `0.3.0`.

All runtime patterns are CSS or SVG. Decorative backgrounds do not receive pointer events, preserve content readability under forced colors and require no animation or WebGL. Ambient drift animation is opt-in and becomes static under reduced motion.

## Agent input

`AgentInput` combines a multiline prompt, model selector, configurable parameter selectors, attachments and send state in one composer:

```tsx
<AgentInput
  models={[
    { value: "gpt-5", label: "GPT-5" },
    { value: "local", label: "Local model" },
  ]}
  parameters={[
    {
      name: "mode",
      label: "Mode",
      defaultValue: "agent",
      options: [
        { value: "agent", label: "Agent" },
        { value: "research", label: "Deep research" },
      ],
    },
  ]}
  onSubmit={async ({ value, model, parameters, files }) => {
    await submitAgentRun({ value, model, parameters, files });
  }}
/>
```

Enter submits, Shift + Enter inserts a line break. The component also supports controlled text, model and parameter state, attachment limits, loading/disabled states and `onError`.

The composer accepts `beam="auto" | "none" | "md" | "line" | "pulse-inner" | "pulse-outside"`. The default `"auto"` shows an inner pulse while submitting; explicit states keep the selected Border Beam visible for emphasis.

## Design language

The default dark theme uses the semantic surface ladder `#121212 / #181818 / #1e1e1e / #242424 / #2a2a2a`, low-contrast translucent borders, an 18px Card radius, Inter typography and the `#ff5500` Ember brand accent. Light mode uses `#fdfdfd / #f9f9f9 / #ffffff / #f2f2f2 / #ffffff` with the same geometry. `ThemeProvider` also exposes Cobalt, Jade, Magenta and Olive semantic accent schemes; success, warning, error and informational status colors remain independent from the selected brand palette.

### Directional rounded-card border

Dark cards use one SVG border layer instead of a native border:

- Top and left edges use the opaque light hairline color.
- Right and bottom edges use the deeper opaque border color.
- Each visible corner is an exact quarter circle using the CSS radius minus the `0.5px` stroke inset.
- Top-right and bottom-left use independent `userSpaceOnUse` gradients whose endpoints coincide with the adjacent edge colors.
- `ResizeObserver` recalculates edge endpoints, radii and gradient coordinates when a card changes size.
- `Card` owns the only border layer. Do not add native borders, rings, outlines, shadows or custom radius utilities, and do not wrap it in another bordered rounded container.
- Controls sharing one horizontal row use one exact outer height, including buttons, segmented controls, inputs and icon actions.

Light mode keeps the original single native hairline border.

## Navigation foundation

The library now includes the reusable dual-navigation skeleton used by the documentation app:

```tsx
<AppShell
  primarySidebar={
    <PrimaryNavigation items={primaryItems} activeId="workspace" header={<BrandMark />} />
  }
  sidebar={
    <Sidebar header={<WorkspaceSwitcher />} footer={<AccountMenu />}>
      <NavMenu groups={navigationGroups} activeId="overview" />
    </Sidebar>
  }
>
  <PageHeader title="Overview" actions={<Button>Create</Button>} />
  <main>{/* content */}</main>
</AppShell>
```

The classic layout remains available: omit `primarySidebar` and provide `header` plus `sidebar`.

- `AppShell` manages the top bar, desktop body grid, mobile drawer, backdrop, Escape handling and skip link.
- `PrimaryNavigation` adds the 64px icon rail for three-column workspaces and opens the secondary drawer on mobile.
- `Sidebar` supports expanded, collapsed and mobile-drawer states.
- `NavMenu` supports groups, nested items, active ancestors, badges, disabled items and keyboard-operable expansion.
- `NavigationMenu` provides the global top-level navigation with flyout menus.
- `CommandPalette` supports `⌘K`, filtering, grouped commands, keyboard selection and custom actions.
- `PageHeader` standardizes page-level context and actions.
- `PageBreadcrumb` provides a standard page path and optional return-to-parent entry for `PageHeader` or nested resource pages.

## Agent conversation

The Agent workflow now extends from input into a complete conversation surface:

```tsx
<ChatThread>
  <ChatMessage role="user">Analyze the failed runs.</ChatMessage>
  <ChatMessage role="assistant" status="streaming">
    <ReasoningPanel status="complete" duration="4.2s">
      Search failure events and group repeated causes.
    </ReasoningPanel>
    <ToolCall name="search_runs" status="complete">
      <ToolResult status="success" output="7 failed runs found" />
    </ToolCall>
    <StreamingText text="I found a repeated tool timeout..." />
    <MessageActions onRetry={regenerate} onFeedback={saveFeedback} />
  </ChatMessage>
</ChatThread>
```

Supporting components cover source citations, contextual attachments and suggested follow-up prompts.

## Data workbench

Data-heavy products can combine the structured filter model, column management and saved views with semantic tables, hierarchical navigation, timelines and bulk actions:

```tsx
<FilterBuilder fields={fields} defaultValue={filters} onValueChange={setFilters} />
<ColumnSettings columns={columns} onValueChange={setColumns} />
<SavedViews views={views} activeId={activeView} onSelect={selectView} />
<BulkActionBar selectedCount={selected.length} onClear={clearSelection} actions={...} />
<MediaGrid items={media} layout="masonry" />
<DocumentList items={documents} layout="list" />
<TreeView nodes={resources} onSelect={selectResource} />
<Table data={rows} columns={columns} getRowKey={(row) => row.id} />
```

`DataGrid` remains the full interactive grid; `Table` is the lighter semantic primitive for static or server-rendered data.

`DataGrid` supports unified controlled state and server-driven data:

```tsx
const [gridState, setGridState] = useState<DataGridState>({
  sorting: [],
  columnFilters: [],
  globalFilter: "",
  columnVisibility: {},
  rowSelection: {},
  columnPinning: { left: [], right: [] },
  pagination: { pageIndex: 0, pageSize: 25 },
  grouping: [],
  expanded: {},
});

<DataGrid
  data={serverPage}
  columns={columns}
  state={gridState}
  onStateChange={setGridState}
  rowCount={totalRows}
  manualPagination
  manualFiltering
  manualSorting
/>;
```

Use `SavedViews` to persist and restore the complete state snapshot. `DataGrid`
also supports column-menu grouping and expandable group rows.

Grid cells use roving focus. Arrow keys move between cells, Home/End move within
the current row, Ctrl/Command + Home/End jump to the first or last cell, and Enter
opens the row detail flow.

`MediaGrid` supports standard grid and true measured masonry layouts. The first
set is distributed round-robin by column; appended media is assigned to the
currently shortest measured column. Column heights are measured with
`ResizeObserver`, so masonry never depends on guessed image aspect ratios.

## Architecture

- `packages/react`: publishable `@monoform-ui/react` package.
- `apps/docs`: interactive component workbench and visual regression target.
- Core components consume semantic CSS variables from `core.css`; effect-specific rules live in `effects.css`.
- Radix supplies complex interaction behavior; Monoform owns the public API and visual layer.
- React 18 and 19 are declared peers and verified by separate CI jobs.
- `@monoform-ui/react/catalog` publishes category, maturity and component-kind metadata.

### Component documentation contracts

Every public component must have a documentation contract in
`apps/docs/src/component-docs/contracts`. Contracts use three levels:

- `stub`: definition, applicability and explicit incomplete-document status.
- `reference`: adds anatomy, behavior, interaction, keyboard and focus rules.
- `complete`: adds content, visual and responsive rules plus related components.

Component pages render the definition and selection guidance before the live
example. Categories remain useful for grouping, but category-level boilerplate
must not substitute for a component-specific contract. Run `pnpm docs:check`
before merging documentation or catalog changes.

### Design authority enforcement

`AGENTS.md` makes `monoform-ui-product-ui` the sole design authority for this
repository. Other design skills may suggest ideas, but conflicts must be translated
into Monoform components and tokens or rejected.

Run `pnpm design:check` for UI changes. It combines:

- strict source checks for native controls, competing design dependencies and
  visual overrides;
- an adversarial fixture proving violations are rejected;
- Playwright computed-geometry checks for control rows, SegmentedControl internals,
  Card ownership, themes, density and mobile layouts.

The project Codex hook runs the strict static check after `Write` or `Edit`. CI
runs the full design gate, and `design-system.policy.json` defines scan roots,
banned dependencies and protected paths for product-app adoption. Product
applications can run `node scripts/design-system-check.mjs --strict --protected`
to block changes to Monoform-owned component and token paths.

Accessibility release evidence and the manual VoiceOver/NVDA sign-off protocol are
documented in [ACCESSIBILITY.md](ACCESSIBILITY.md).

Supported runtimes and package formats are listed in
[COMPATIBILITY.md](COMPATIBILITY.md). Consumer upgrades and upcoming removals are
tracked in [MIGRATION.md](MIGRATION.md), with generated API-aware notes in
[RELEASE_NOTES.md](RELEASE_NOTES.md).

Focused-entry startup budgets and shared-chunk accounting are documented in
[PERFORMANCE.md](PERFORMANCE.md).

The runnable Northstar product integration is documented in
[INTEGRATION_CASE.md](INTEGRATION_CASE.md) and implemented under
[`starters/saas-dashboard`](starters/saas-dashboard).

## Next release tranche

1. DataGrid: grouping and saved-view integration on top of the new controlled server model.
2. Public documentation: dedicated examples and API tables for every public component.
3. Accessibility: complete keyboard and screen-reader audits beyond automated Axe coverage.
4. Migration and release automation: API diffs, package provenance and versioned migration guides.

See [monoform-component-catalog.md](outputs/monoform-component-catalog.md) for the full 144-component road map.
