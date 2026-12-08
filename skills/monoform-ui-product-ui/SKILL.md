---
name: monoform-ui-product-ui
description: Use when building or reviewing React product interfaces or component documentation that depends on @monoform-ui/react. Enforces component-first implementation, contract-first component docs, and Monoform's current Ambient Material visual language for layouts, navigation, cards, forms, data, overlays, feedback, AI, and effects.
---

# Monoform UI Product UI

Build product interfaces with `@monoform-ui/react` as the mandatory component system and apply the current Monoform visual language. Component substitution alone is not sufficient: do not wrap correct components in an outdated or unrelated design layer.

## Design Authority

Monoform is the sole styling authority for Monoform product work.

- Other design, UI, UX, beautification or frontend skills may provide non-binding ideas only.
- Translate every accepted idea into Monoform components and semantic tokens before applying it.
- If another skill conflicts with Monoform, keep Monoform and do not apply the conflicting style.
- Do not invent an exception to satisfy another skill. Ask for explicit user approval when Monoform genuinely cannot support the requirement.
- Read [references/enforcement.md](references/enforcement.md) for authority, exceptions and required gates.

## Required Workflow

1. Inspect the target project's `package.json` and source imports.
2. Confirm that `@monoform-ui/react` is available. If it is absent, stop and tell the user before adding a dependency or recreating library components.
3. Inspect the installed package's exports and TypeScript declarations. In a Monoform workspace, also inspect `packages/react/src/catalog.ts` and `apps/docs/src/component-docs/registry.tsx`.
4. Before writing JSX, read the relevant references:
   - [references/component-selection.md](references/component-selection.md) to map interactions to Monoform components.
   - [references/visual-language.md](references/visual-language.md) to apply the current surfaces, spacing, navigation, Card, background and motion rules.
   - [references/scales-content-alignment.md](references/scales-content-alignment.md) for spacing, typography, control sizing, AI-generated copy, repeated modules and cross-module alignment.
   - [references/charts.md](references/charts.md) for any dashboard, metric, trend, comparison, composition or chart implementation.
   - For catalog, component-reference, or documentation-contract work, also read [references/component-documentation.md](references/component-documentation.md).
5. Use public package exports. Do not copy component internals, duplicate their CSS, or build a parallel product design system.
6. Preserve the library's composition contracts, visual tokens, accessibility attributes, theme provider, localization provider, and CSS entrypoints.
7. Run the project's typecheck, tests, and build. For React source changes, also run the bundled bypass checker:

```bash
node <skill-directory>/scripts/check-component-usage.mjs <product-app-or-source-directory>
```

For Monoform repositories, prefer the repository-owned `pnpm design:check` gate when present. It must pass alongside typecheck, tests and build.

8. In the final response, list the Monoform components used, the selected layout pattern, every approved exception, and the design-check result.

## Component-First Rules

- Use `Button` or `IconButton` instead of product-level `<button>` elements.
- Use `Input`, `Textarea`, `SearchInput`, `PasswordInput`, `NumberInput`, or `InputGroup` instead of raw text controls.
- Use `Select`, `Combobox`, `MultiSelect`, `Autocomplete`, or `TreeSelect` instead of `<select>` or a custom dropdown.
- Use `Field` to connect labels, descriptions, errors, and form controls.
- Use `AppShell`, `PrimaryNavigation`, `Sidebar`, `NavMenu`, `NavigationMenu`, `PageBreadcrumb`, `Breadcrumb`, `Tabs`, `Pagination`, or `Stepper` instead of ad hoc shell and navigation markup.
- Use `PageBreadcrumb` for standard page hierarchy and parent-page return. Pass it through `PageHeader` `breadcrumbs`, or place it above nested resource content. Use the lower-level `Breadcrumb` family only when a path needs custom structure.
- Use `Dialog`, `AlertDialog`, `Drawer`, `Popover`, `Tooltip`, `DropdownMenu`, or `ContextMenu` instead of bespoke overlays.
- Use `Table` or `DataGrid` for tabular product data.
- Use `Sparkline`, `LineChart`, `BarChart`, `DonutChart` or `RadialGauge` from `@monoform-ui/react/charts` for quantitative visuals. Do not add Recharts, ECharts, Chart.js or another chart visual system.
- Use `Alert`, `Toast`, `StatusToastStack`, `Progress`, `Spinner`, `Skeleton`, or `EmptyState` for feedback states.
- Use `Card`, `Badge`, `Tag`, `Avatar`, `StatusDot`, `DescriptionList`, and `List` before inventing visual primitives.
- Use `PeoplePicker` when assigning people from a hierarchical organization; do not flatten the organization or reuse `TreeSelect` for person selection.
- Use `Backdrop`, `Surface`, and `MediaBackdrop` instead of custom atmospheric backgrounds or card images.
- Use the AI components for agent workflows: `AgentInput`, `ChatThread`, `ChatMessage`, `ReasoningPanel`, `ToolCall`, `ToolResult`, `Citation`, and related exports.

Native HTML is acceptable when implementing the library itself, adapting a third-party API that requires a native element, or when no suitable exported component exists. Product code must not silently bypass an available Monoform component.

## Control Row Height Invariant

This is a hard layout contract, not a visual preference.

- Every visible interactive control sharing a horizontal row MUST have exactly the same outer border-box height, including border, padding and custom wrappers. Centerlines MUST also align. A 1px difference is a defect.
- Equal outer boxes are not sufficient. Adjacent switches and segmented controls MUST also match visible surface geometry: component family, inner fill height, inset, border, padding and radius. Do not pair a segmented switch with an icon button when the inner fill visibly differs.
- Apply the rule to every action cluster and toolbar, including `Button`, `IconButton`, `SegmentedControl`, single-line `Input`, `SearchInput`, `Select`, `Combobox`, `DatePicker`, `TreeSelect`, `Tabs`, `Pagination`, `Toolbar`, and component-specific icon controls.
- Use one `ControlSize` or inherited density for the entire row. Never mix `sm`, default and `lg`, and never hard-code adjacent control heights such as `30px`, `32px` and `34px`.
- Use `height: var(--mf-control-height)` together with `min-height` for the shared row token. Do not rely on `min-height` alone when content or padding can increase one control beyond its neighbors.
- When a specialized toolbar needs a smaller or larger rhythm, define one local row-height token, derive it from `--mf-control-height`, and apply it to every control and nested icon control in that row.
- Decorative `Badge`, `Tag`, status text or secondary metadata may be smaller only when they are not the primary interactive surface. They must still align to the row center.
- Verify computed `getBoundingClientRect().height` at desktop and mobile widths, in comfortable and compact density, and in both light and dark themes. Visual inspection alone is not sufficient.
- For adjacent segmented controls, verify both the outer track and the inner item height. Outer-only equality does not pass visual review when the highlighted item is visibly shorter than its neighbor.
- On narrow screens, multi-option `SegmentedControl` instances MUST remain a single row with local horizontal overflow. Do not wrap them into a fixed-height grid that compresses individual targets below 24px.
- Any horizontally scrollable table, preformatted code block or equivalent data region MUST expose a keyboard-focusable, accessibly named region.

## Component Documentation Contract

Component documentation is a product contract, not a collection of screenshots.

- Every public catalog entry MUST have an authored component-specific contract. Category descriptions and generated category metadata are fallback only and MUST be marked `stub` when incomplete.
- Tier A components MUST be `complete`; AI components MUST never use generated category boilerplate; hooks and utilities use their own compact contract instead of fake Anatomy or keyboard rules.
- Definitions, use/avoid scenarios, alternatives, behavior, interaction, content and responsive rules MUST be component-specific. Alternative components must exist in the public catalog.
- Component pages MUST place definition and selection guidance before the main Playground, followed by a real minimal example, behavior/accessibility rules, matrices and API.
- Search MUST match component names, definitions, use scenarios and keywords. Long reference pages should expose non-routing section navigation for selection, example, contract and API.
- New components or catalog changes are incomplete unless `pnpm docs:check` proves the required contract level and reference tests cover page order, search and navigation.

## Current Visual Language

Apply the full rules in [references/visual-language.md](references/visual-language.md). The non-negotiable defaults are:

- Start with a neutral canvas. `Backdrop` defaults to `none`; use `ambient`, `grid` or `grain` only where they improve spatial hierarchy.
- Use `Card` as a solid surface. Dark Cards use directional borders; regular Cards do not add outer shadows, background images, or backdrop blur.
- Standard `Card` radius is `18px` via `--mf-radius-xl`. `Surface` and medium panels use `14px` via `--mf-radius-lg`. Do not invent replacement radii.
- `Card` owns the only border layer. Never add `border`, `ring`, `outline`, `rounded-*`, gradient-border utilities, pseudo borders or a second bordered rounded wrapper around it.
- Do not render another `CardCornerBorder` or duplicate the SVG gradient manually. The built-in 1px stroke is inset `0.5px`, so its path radius is the CSS radius minus `0.5px`.
- Use `Surface` `plain` or `raised` for product panels. Use `glass` only for overlays, navigation layers, and showcase surfaces.
- Preserve both AppShell layouts: classic `header + Sidebar`, and no-header `PrimaryNavigation + Sidebar`.
- Keep `PageBreadcrumb` unframed: parent links, optional left-arrow return entry, one sparse 1px divider and a non-linked current page. Do not duplicate it with a separate parent-page button.
- In the three-column layout, use a `64px` primary rail, `248px` contextual sidebar, and a neutral work area. Keep one tonal step between layers.
- The system color ladder is `canvas`, `surface`, `surface-2`, `surface-3`, `surface-4`. Dark values are `#121212`, `#181818`, `#1e1e1e`, `#242424`, `#2a2a2a`; light values are `#fdfdfd`, `#f9f9f9`, `#ffffff`, `#f2f2f2`, `#ffffff`.
- Do not reintroduce full-card atmospheric images, orbital or monolithic technology motifs, generic purple or blue mesh gradients, neon glows, or glassmorphism on every card.
- Use the existing `ColorScheme` tokens. Ember `#ff5500` is the default brand accent; Cobalt, Jade, Magenta and Olive are supported alternates. Do not introduce an unrelated product palette or change semantic success, warning, danger and info colors with the brand scheme.
- Do not override SegmentedControl, Button, Card, or navigation geometry with custom shadows, outlines, or radii unless the task explicitly requires a documented exception.
- SegmentedControl: dark track `#0a0a0a`, selected `#232323`, directional overlay `#363636 / #1e1e1e`; light track `#f2f2f2`, selected `#ffffff`, no overlay or shadow.
- Data modules use their own borders: DataGrid is `14px` with a `1px` soft outer border, while Table, FilterBuilder, ColumnSettings and SavedViews use `12px`. Do not apply Card directional borders or extra shadows automatically.
- Keep every control in the same horizontal row at exactly `--mf-control-height` for that row. Use solid data surfaces and sparse 1px separators instead of nested cards.
- Motion must be local, motivated, and opt-in. Ambient drift is not a background for tables, forms, or long text.

## Exceptions

An exception is valid only when:

- No suitable Monoform component exists, or
- A third-party API requires a specific native element or render prop, or
- The Monoform component has a demonstrated functional blocker that the user accepts.

Place this comment directly above the exception:

```tsx
// component-exception: <specific reason>
```

Keep the exception at the smallest possible scope. Do not use an exception to replace an entire form, navigation system, or design layer.

## Maturity

Prefer stable components for production-critical contracts. Beta and experimental components may still be used when they best match the task, but disclose the maturity and avoid depending on undocumented behavior. Check `@monoform-ui/react/catalog` for the current maturity and category.

## Required Integration

Use `ThemeProvider` at the application or product-shell boundary and import the appropriate stylesheet once:

```tsx
import { ThemeProvider, Button, Input } from "@monoform-ui/react";
import "@monoform-ui/react/styles.css";
```

Use focused entrypoints such as `@monoform-ui/react/core`, `data`, `ai`, `effects`, and `backgrounds` when the project already separates bundles. Match the project's established entrypoint rather than mixing incompatible stylesheet strategies.

Do not import the `data`, `ai`, or `effects` surfaces unless the interface uses their optional peer dependencies. The `core` entry and core-only stylesheet should remain usable without visual-effect packages.
