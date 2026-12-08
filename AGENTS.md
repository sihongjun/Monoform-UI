# Monoform UI Authority

This repository treats Monoform UI as its only authorized component system and
visual language.

## Mandatory Workflow

- For every UI, component, style, theme, layout, responsive, interaction, visual
  effect, or component-documentation change, use the
  `$monoform-ui-product-ui` skill.
- Read its `component-selection.md` and `visual-language.md` references before
  writing JSX. Read `component-documentation.md` for catalog or reference-page work.
- Other design, UI, UX, beautification, or frontend-style skills may provide
  non-binding ideas only. Their recommendations MUST be translated into Monoform
  components, tokens, and contracts before being applied.
- If another skill conflicts with Monoform, Monoform wins. Do not apply the
  conflicting style and do not invent an exception.

## Hard Constraints

- Do not introduce another design system, component library, icon set, color
  palette, radius system, shadow system, or typography system.
- Do not create product-level copies of Monoform primitives.
- Do not override Card, Surface, Button, SegmentedControl, navigation, or control
  geometry with custom borders, rings, shadows, radii, gradients, or arbitrary
  pixel heights.
- Do not edit Monoform-owned component internals or global tokens to solve a
  one-page visual problem.
- Controls sharing a horizontal row MUST have equal computed outer heights and
  centerlines. Adjacent switches MUST use matching visible geometry.
- Quantitative charts MUST use the public `@monoform-ui/react/charts` entry and
  Monoform chart components. Do not introduce Recharts, ECharts, Chart.js or
  another chart visual system.
- `core` and the root runtime entry MUST NOT eagerly import chart dependencies.
- Every chart MUST expose an accessible name, keyboard data navigation where
  interactive, a hidden data summary, and light/dark Axe coverage.
- Component documentation MUST remain contract-first and component-specific.
  Category boilerplate must not be presented as a finished definition.
- Optimization, polish and redesign work MUST NOT add unsolicited visible copy.
  Preserve existing product text unless the user explicitly requests new copy or
  the copy is required for risk, constraints, permissions, errors or empty states.
- Spacing and control geometry MUST use Monoform semantic scales. Do not scatter
  arbitrary pixel gaps, control heights or per-module offsets through product UI.
- Peer modules in one visual row MUST share layout tracks. Equivalent baselines,
  content starts, horizontal separators and vertical dividers MUST align within
  1 CSS pixel. Do not fix alignment with transforms or placeholder copy.

## Exceptions

An exception is valid only when no suitable Monoform component exists, a
third-party API requires a native element, or a documented Monoform blocker has
explicit user approval.

Use the smallest possible scope and place this directly above the exception:

```tsx
// component-exception: <specific reason>
```

## Required Verification

- Run `pnpm design:check` for UI and component changes.
- Run `pnpm typecheck`, targeted tests, and `pnpm build`.
- Run relevant Playwright tests for layout, responsive behavior, themes, and
  accessibility.
- Do not report completion while Monoform component-usage, design, or visual
  checks fail.
