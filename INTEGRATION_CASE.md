# Integration Case: Northstar Operations Console

This is a reproducible product integration case, not a customer deployment claim.
The runnable reference is [`starters/saas-dashboard`](starters/saas-dashboard).

## Product Scenario

Northstar is a SaaS operations console for platform teams. The first screen must let
an operator:

1. Scan active runs, success rate, median latency and usage.
2. Identify runs that need attention.
3. Review team health and recent workspace events.
4. Move into settings, team and data-detail workflows without a new visual system.

## Architecture

- Runtime: Vite, React 19 in the reference workspace; React 18 compatibility remains
  covered by CI.
- Entrypoints: `@monoform-ui/react/core`,
  `@monoform-ui/react/data`, `@monoform-ui/react/styles.css`.
- Shell: classic `AppShell` with header and contextual `Sidebar`.
- Navigation: `NavMenu` inside `Sidebar`; no custom navigation primitives.
- Content: `Container`, `Stack`, `Grid`, `Card`, `Table`, `Timeline`, `List`,
  `Avatar`, `Badge` and `Button`.
- Theme: system-derived light/dark mode through `ThemeProvider`.
- Density: inherits `comfortable` and `compact`; no page-specific control heights.
- Custom CSS: none. Product composition uses Monoform components and primitives.

## Workflows

### Run Monitoring

Metric Cards summarize active runs, success rate, team count and data sources. The
recent-runs Table keeps task, owner, status and duration in a stable scan order.

### Attention Triage

Status badges and row-level emphasis distinguish healthy and warning runs without
using color alone. The primary action remains a standard `Button`.

### Navigation

The classic shell preserves global product context, while the secondary navigation
handles workspace sections. Mobile behavior inherits AppShell drawer focus and inert
state handling.

## Budget Evidence

Current measured Monoform-owned startup cost:

| Entry   | JS gzip  | CSS gzip | Total gzip |
| ------- | -------- | -------- | ---------- |
| `core`  | 34.8 KiB | 19.3 KiB | 54.1 KiB   |
| `data`  | 29.4 KiB | 19.3 KiB | 48.7 KiB   |
| `index` | 69.5 KiB | 23.2 KiB | 92.7 KiB   |

React, Radix, TanStack and optional effect peers remain external consumer
dependencies. See [PERFORMANCE.md](PERFORMANCE.md).

## Reproduce

```bash
pnpm install
pnpm --filter @monoform-ui/starter-saas-dashboard dev
```

Production and quality evidence:

```bash
pnpm --filter @monoform-ui/starter-saas-dashboard build
pnpm design:check
pnpm typecheck
pnpm startup:check
pnpm build:starters
```

## Integration Notes

- Import focused entries instead of the merged root package.
- Apply `ThemeProvider` once at the product shell.
- Use the provider’s density rather than local control-size overrides.
- Use `Table` for lightweight semantic data and move to `DataGrid` only when sorting,
  filtering, selection, virtualization or server state is required.
- Keep page recipes in application code. Add a new runtime component only when a
  stable public contract is justified.
