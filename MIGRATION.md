# Monoform UI Migration Guide

## 0.1 → 0.2

### Theme And Surface Presets

- Replace `Backdrop preset="aura"` with `preset="ambient"`.
- `blueprint` remains as a deprecated compatibility alias. Prefer `grid`.
- Replace `Surface preset="signal"`, `"etched"`, `"spotlight"` or `"matrix"` with
  `plain`, `raised` or restricted `glass`.

### Buttons And Forms

- `Button` defaults to `type="button"`.
- Add `type="submit"` to every Button that must submit a native form.
- Use `Field` to connect labels, descriptions and errors to Monoform controls.
- Use React Hook Form and Zod in application code instead of adding a form engine
  to the component library.

### Focused Entrypoints

Install optional peers only for the surfaces you import:

```bash
# DataGrid and data workbench
pnpm add @tanstack/react-table @tanstack/react-virtual

# Agent surfaces and visual effects
pnpm add border-beam bot-avatars img-fx metal-fx thinking-orbs three voice-glow voice-ring
```

Core-only applications can continue to import `@monoform-ui/react/core` and
`@monoform-ui/react/core.css` without optional data or effect peers.

### DataGrid

Existing client grids remain supported. For server-owned data, use the additive
controlled-state API:

```tsx
<DataGrid
  data={serverPage}
  columns={columns}
  state={gridState}
  onStateChange={setGridState}
  rowCount={totalRows}
  manualPagination
  manualFiltering
  manualSorting
/>
```

The selection column is outside grid roving focus, while its checkbox remains
keyboard accessible. Grid cells use Arrow, Home/End and Enter navigation.

### AI Conversation Semantics

- `ChatThread` now defaults to a localized “conversation” name instead of the
  assistant role label. Pass native `aria-label` when the thread needs a custom name.
- `ReasoningPanel` exposes a labelled region with its visible title.
- `ModelSelector` implements listbox roving focus.
- `ClarificationPrompt` single choice implements radiogroup Arrow/Home/End behavior.

### CommandPalette

- Command options use `aria-activedescendant` and are not separate Tab stops.
- Closing the palette restores focus to its trigger or the previously focused element.

## 0.2 → 0.3

The following removals are planned for `0.3.0`:

- Remove legacy curated `MediaBackdrop` presets in favor of custom product
  screenshots, `src`, `lightSrc`, `darkSrc` or responsive `sources`.
- Remove deprecated `ariaLabel` props where native `aria-label` is available.
- Remove remaining deprecated background aliases after the compatibility window.

Use this release to move custom surfaces to semantic tokens, `Surface` presets and
real product media before the `0.3.0` upgrade.

## Migration Checklist

1. Search for deprecated backdrop, Surface and `ariaLabel` usage.
2. Add explicit Button submit types.
3. Move DataGrid server state to `state` / `onStateChange` and manual flags.
4. Verify command palette, dialog and mobile sidebar focus restoration.
5. Run `pnpm typecheck`, `pnpm test`, `pnpm build`, `pnpm test:e2e` and
   `pnpm verify:package`.
