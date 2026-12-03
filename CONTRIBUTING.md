# Contributing To Monoform UI

Monoform UI is a lightweight React component system for polished SaaS and AI
product interfaces. Contributions should improve the default quality of composed
product pages without turning the library into a large enterprise framework.

## Before You Start

- Read `AGENTS.md`, `packages/react/src/catalog.ts`, and the Monoform component
  documentation contracts before changing a public component.
- Use `$monoform-ui-product-ui` for UI, component, documentation, theme, layout,
  responsive and interaction work.
- Do not introduce another component library, icon set, color palette, radius
  system, shadow system or typography system.
- Prefer composition, existing tokens and documented component contracts over new
  low-level abstractions.

## Local Setup

```bash
pnpm install
pnpm dev
```

The documentation application runs at `http://127.0.0.1:5174`.

## Change Requirements

- Public components require a catalog entry, authored documentation contract,
  tests, exports and API report updates.
- UI changes require light and dark checks, comfortable and compact density,
  desktop and mobile verification, and equal control-row geometry.
- AI interaction components must preserve the documented boundaries between
  clarification, approval, plan review and suggestions.
- Page recipes stay docs-local unless they have a stable public API and repeated
  product demand that composition cannot satisfy.
- Do not bypass Monoform primitives with raw product buttons, inputs, selects or
  custom overlays.

## Verification

Run the relevant checks before opening a pull request:

```bash
pnpm format:check
pnpm lint
pnpm design:check
pnpm typecheck
pnpm test
pnpm build
pnpm size:check
pnpm api:check
pnpm test:e2e
pnpm verify:package
```

Small documentation-only changes may use the narrower affected checks, but CI must
still pass the complete quality gate.

## Pull Requests

Keep the change scoped to one problem. Include:

- the user-facing problem and affected product surface;
- the chosen Monoform components and layout pattern;
- any documented exception and why no suitable component existed;
- tests and screenshots for visual or responsive changes;
- migration notes for changed public APIs.
