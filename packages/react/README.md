# @monoform-ui/react

Monochrome React components for data-rich enterprise workflows and AI-native products.

Version `0.3.0-beta.1` exposes a Chinese-first component surface across themes, layout, actions, forms, overlays, navigation, feedback, data, charts and AI. Stable, Beta and Experimental maturity is published through `@monoform-ui/react/catalog`.

## Install

```bash
pnpm add @monoform-ui/react@beta react react-dom
```

```tsx
import { Button, Field, InputGroup, ThemeProvider, TreeSelect } from "@monoform-ui/react";
import "@monoform-ui/react/styles.css";

export function App() {
  return (
    <ThemeProvider initialMode="system" initialDensity="comfortable">
      <Field label="Workspace namespace">
        <InputGroup prefix="console/" suffix=".dev" />
      </Field>
      <Field label="Resource scope">
        <TreeSelect
          nodes={[
            {
              value: "platform",
              label: "Platform",
              children: [{ value: "runtime", label: "Runtime" }],
            },
          ]}
        />
      </Field>
      <Button variant="primary">Continue</Button>
    </ThemeProvider>
  );
}
```

Focused entries are available for smaller bundles:

```tsx
import { Button } from "@monoform-ui/react/core";
import { LineChart } from "@monoform-ui/react/charts";
import { AgentInput } from "@monoform-ui/react/ai";
import { DataGrid } from "@monoform-ui/react/data";
import { Backdrop, MediaBackdrop, Surface } from "@monoform-ui/react/backgrounds";
import { ImageGeneration } from "@monoform-ui/react/effects";
import "@monoform-ui/react/core.css";
import "@monoform-ui/react/charts.css";
import "@monoform-ui/react/backgrounds.css";
import "@monoform-ui/react/effects.css";
```

`styles.css` remains the compatibility entry that combines both stylesheets.

Data, AI and visual-effect entry points use optional peer dependencies so a
`core`-only application does not install Three.js or the third-party effect
runtime:

```bash
# Core only
pnpm add @monoform-ui/react react react-dom

# DataGrid and data workbench
pnpm add @tanstack/react-table @tanstack/react-virtual

# Agent and visual effects
pnpm add border-beam bot-avatars img-fx metal-fx thinking-orbs three voice-glow voice-ring
```

Only install the peer set required by the subpaths you import. Missing optional
peers produce a normal module-resolution error for that focused entry rather than
inflating every `core` installation.

All controls consume semantic CSS variables, support light and dark themes, expose keyboard interaction and use Radix Primitives where complex focus or overlay behavior is required. See the workspace repository for the full inventory and release roadmap.

Dark cards render a single SVG border layer. Top and left edges use the light hairline color, while right and bottom edges use the deeper border color. The top-right and bottom-left quarter-circle arcs use independent `userSpaceOnUse` light-to-dark gradients. Their path radii are the CSS corner radius minus the `0.5px` stroke inset, keeping the 1px stroke centered on the Card edge. Light cards keep the original native hairline border.

`Card` owns its border, radius, and corner-gradient layer. Do not add `border`, ring, outline, shadow, gradient-border, or custom radius utilities to a Card, and do not wrap a Card in another rounded bordered container. For extension, change the host Card surface or spacing only; the existing SVG border must remain the only border layer.

Controls sharing one horizontal row use one exact outer height. Do not mix control sizes or hard-coded adjacent heights inside one action cluster or toolbar.

## Localization

`ThemeProvider` defaults to `zh-CN`. Built-in Chinese copy includes visible strings, dates and accessible names:

```tsx
<ThemeProvider locale="zh-CN">
  <DatePicker aria-label="发布日期" />
</ThemeProvider>
```

Set `locale="en-US"` to restore the complete English dictionary:

```tsx
<ThemeProvider locale="en-US">
  <DatePicker aria-label="Release date" />
</ThemeProvider>
```

Use `messages` for partial overrides. Nested objects are deep-merged with the selected built-in dictionary, while explicit component props remain authoritative:

```tsx
<ThemeProvider
  messages={{
    common: { loading: "正在准备" },
    forms: { searchPlaceholder: "查找内容" },
  }}
>
  <SearchInput aria-label="搜索" />
</ThemeProvider>
```

`useLocale()` returns `{ locale, messages, formatDate, formatNumber }` for custom components.

Typography primitives share font-size, line-height and zero letter-spacing tokens. Use `Prose` for continuous long-form content and `Icon` for standardized Lucide sizes, `1.5` stroke width and decorative or labeled accessibility semantics.

## Visual scales and content economy

Monoform keeps spacing, typography, control geometry and color as separate scale
systems:

- spacing uses a 4px base grid and an 8px macro rhythm;
- control outer heights use 32px small/compact, 40px comfortable default and
  48px large;
- typography uses optical font sizes with explicit line-height roles;
- icons, radii, borders and colors are not forced into spacing increments.

Optimization and polish work must not invent explanatory copy. `CardDescription`
and `PageHeader.description` are optional decision-support slots, not automatic
companions for headings. Add visible text only for risks, permissions,
constraints, errors, empty states or other necessary operation context.

Use the semantic spacing roles `inline`, `compound`, `group`, `block`,
`panel-inset`, `section` and `page`. A standard Card uses 24px inset, 8px from
title to description and 16px from the heading group to content. Compact density
uses 20px, 8px and 12px.

Peer modules in one row must share layout tracks. Equivalent baselines, content
starts and dividers align within 1px without per-module offsets.

## Sizes

`ControlSize` provides `"sm" | "md" | "lg"` across form controls, selectors, SegmentedControl, Badge, Tag, Pagination and TabsList. Dialog and Drawer use `SurfaceSize`, adding `"full"`.

An explicit `size` overrides the current density. When `size` is omitted, the component inherits the `comfortable` or `compact` density variables from `ThemeProvider`.

`Select` defaults to `width="auto"` so standalone filter controls size to their
current label. Inside `Field`, it automatically becomes `width="full"` for form
layout. Pass `width` explicitly when a deliberate exception is required.

## Motion effects

The package includes theme- and locale-aware wrappers around the MIT-licensed Libraries.dev effects:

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

`AICreationInput` combines prompts, reference images, `@` subject references, model selection, composite aspect-ratio and resolution settings, generation count, credits and submission in one media-generation composer. `ClarificationPrompt`, `ApprovalRequest` and `PlanReview` cover structured AI choices, side-effect authorization and ordered plan approval. `ModelSelector` adds rich model comparison and switching, while `ContextMeter` exposes used, reserved and remaining context with warning and danger thresholds. `ThinkingOrb` exposes all nine animation states at its tuned 64px avatar, 32px compact and 20px inline sizes. `ThinkingOrbStatus` adds a horizontal, locale-aware status capsule that defaults to the 32px compact orb and also supports 20px. It accepts an optional `elapsed` value but does not start a timer itself. `BotAvatar` exposes all 18 avatar shapes and defaults to the Mono Flat silhouette: black with white eyes in light mode and white with black eyes in dark mode. `mono-chrome` and the upstream `default` material remain optional. Both voice components accept either a microphone `stream` or a manual `level`. `VoiceRing` keeps its full spectrum when `emotion` is omitted, uses green, blue and red for `positive`, `calm` and `negative`, and accepts custom `emotionColors`. Metal components use the stable WebGL renderer and preserve their children as a fallback when it is unavailable. `ImageGeneration` provides pixel-mosaic loading, reveal, hide and regenerate transitions with `pixels-organic`, `pixels-mechanic` and `sweep-gradient` presets.

```tsx
<ThinkingOrb state="working" size={64} />
<ThinkingOrb state="searching" size={32} />
<ThinkingOrbStatus state="composing" size={20} elapsed="2.4 秒" />
```

The wrappers inherit the current light/dark theme, localize canvas accessibility labels and honor reduced-motion preferences where the underlying engine requires coordinating props.

```tsx
const imageRef = useRef<ImageGenerationHandle>(null);

<ImageGeneration
  ref={imageRef}
  preset="pixels-mechanic"
  images={["/result-a.jpg", "/result-b.jpg"]}
  onPhaseChange={(phase) => setImagePhase(phase)}
>
  <img src="/result-a.jpg" alt="生成结果" />
</ImageGeneration>;
```

Use `triggerReveal({ hold: "manual" })`, `triggerHide()` and `triggerRegenerate({ durationMs })` through the ref. The wrapper exposes localized accessible status announcements. Without WebGL or when reduced motion is enabled, the same controls switch between the loading surface and the original child image without animation.

`respectReducedMotion` defaults to `true`; set it to `false` only when motion is the explicit purpose of the surface, such as the effect showcase.

## Backgrounds and surfaces

The `backgrounds` entry provides a content-first three-layer system for workspace canvases, module surfaces and optional image-led feature areas. Runtime code contains no canvas, WebGL or image-processing dependency.

```tsx
import { Backdrop, Surface } from "@monoform-ui/react/backgrounds";
import "@monoform-ui/react/backgrounds.css";

<div style={{ position: "relative" }}>
  <Backdrop preset="ambient" intensity="subtle" motion="drift" mask="edges" />
  <Surface preset="glass">Agent workspace</Surface>
</div>;
```

`Backdrop` defaults to `none` and supports `ambient`, `grid`, `grain`, plus the deprecated `aura` and `blueprint` aliases. Only `ambient` supports `motion="drift"`, and the animation becomes static under `prefers-reduced-motion`.

`Surface` recommends `plain`, `raised` and `glass`. Use `glass` only for overlays, navigation and showcase surfaces. The legacy `signal`, `etched`, `spotlight` and `matrix` presets remain available for compatibility but are deprecated.

`MediaBackdrop` accepts custom `src`, `darkSrc`, `lightSrc` or responsive `sources` for real product screenshots and brand-owned media. The old `orbital-field`, `monolith-field`, `signal-lattice` and `optical-fog` presets remain for one compatibility cycle and are planned for removal in `0.3.0`.

## Agent input

`AgentInput` provides a complete AI composer with a multiline prompt, model picker, configurable parameter selects, attachments, loading state and structured submission:

```tsx
<AgentInput
  models={models}
  parameters={parameters}
  onSubmit={async ({ value, model, parameters, files }) => {
    await submitAgentRun({ value, model, parameters, files });
  }}
/>
```

Enter sends and Shift + Enter adds a new line. Text, model, parameter values and files can all be controlled or left uncontrolled.

`beam` supports `auto`, `none`, `md`, `line`, `pulse-inner` and `pulse-outside`. `auto` uses the inner pulse only while submitting; explicit Border Beam states can be used for persistent emphasis.

## Navigation foundation

`AppShell`, `PrimaryNavigation`, `Sidebar` and `NavMenu` support both classic top-bar layouts and a no-header three-column workspace. In the three-column layout, `PrimaryNavigation` provides a 64px icon rail, `Sidebar` provides a 248px contextual column and the main content fills the remaining width. On mobile the rail remains available and opens the contextual navigation as a contained drawer. `NavigationMenu` handles optional global product navigation, while `CommandPalette` adds a `⌘K` command entry point. `PageHeader` standardizes page-level context and actions. Use `PageBreadcrumb` for a standard page path and optional return-to-parent entry; use the lower-level `Breadcrumb` family only for custom navigation paths.

The Agent conversation family includes `ChatThread`, `ChatMessage`, `StreamingText`, `MessageActions`, `ReasoningPanel`, `ToolCall`, `ToolResult`, `Citation`, `AttachmentList`, `SuggestionList`, `ClarificationPrompt`, `ApprovalRequest`, `PlanReview`, `ModelSelector` and `ContextMeter`. The AI evaluation harness family adds `RunOverview`, `TraceViewer` and `EvaluationSummary`.

Data workbench components include `FilterBuilder`, `ColumnSettings`, `SavedViews`, `BulkActionBar`, `TreeView`, `Timeline`, `MediaGrid`, `DocumentList`, `List` and `Table`.

`DataGrid` supports `state` / `onStateChange` for controlled sorting, filtering,
selection, visibility, pinning and pagination. Set `manualPagination`,
`manualFiltering` or `manualSorting` and provide `rowCount` when the server owns
those models. The state object also includes grouping and expanded rows. Grid cells
use roving focus with Arrow, Home/End and Enter behavior. Pair complete state
snapshots with `SavedViews` when users need to switch table views.

`MediaGrid` supports standard image grids and measured masonry columns. Initial
items are distributed round-robin; appended items enter the shortest column
measured through `ResizeObserver`, never a guessed image ratio.
