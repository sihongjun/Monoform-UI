# Monoform UI Performance Budgets

Monoform measures startup cost from the actual reachable ESM chunk graph for each
focused entrypoint. This catches shared chunks that a single entry-file size check
would miss.

## Current Budgets

| Entry   | JS gzip | CSS gzip | Total gzip |
| ------- | ------- | -------- | ---------- |
| `core`  | 43 KiB  | 24 KiB   | 65 KiB     |
| `ai`    | 45 KiB  | 27 KiB   | 70 KiB     |
| `data`  | 38 KiB  | 24 KiB   | 60 KiB     |
| `index` | 85 KiB  | 30 KiB   | 110 KiB    |

Budgets apply only to Monoform-owned files. React, Radix, TanStack and third-party
effect packages remain external and are installed by the consuming application.

## Verification

```bash
pnpm build
pnpm size:check
pnpm startup:check
```

`pnpm size:check` protects individual published entry files.
`pnpm startup:check` recursively follows emitted ESM imports and sums unique gzip
chunks plus the CSS needed by that entry.

## Rules

- Raise a budget only with a measured explanation in the pull request.
- Prefer trimming shared chunks, moving optional effects behind focused entries, or
  lazy-loading application-owned features before raising a startup budget.
- Do not compare these numbers directly with competitor package banners; React
  externals, optional peers and CSS requirements differ.
