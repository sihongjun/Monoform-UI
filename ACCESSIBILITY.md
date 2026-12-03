# Monoform UI Accessibility

Monoform targets WCAG 2.2 AA for component behavior and documentation. Automated
Axe checks are necessary but not sufficient; keyboard, focus and semantic-tree
checks are part of the release gate.

## Automated Evidence

Run:

```bash
pnpm --filter @monoform-ui/react exec vitest run src/accessibility.test.tsx
pnpm exec playwright test e2e/accessibility.spec.ts --project=chromium
pnpm exec playwright test e2e/keyboard-accessibility.spec.ts --project=chromium
pnpm design:check
```

The browser audits cover:

| Surface                       | Evidence                                                                  |
| ----------------------------- | ------------------------------------------------------------------------- |
| Skip navigation               | SkipLink is the first Tab stop and moves focus to the main landmark.      |
| AppShell and mobile sidebar   | Inert closed state, contained focus, Escape close and trigger restore.    |
| Dialog and Drawer             | Focus enters the layer, Escape closes it and focus returns to trigger.    |
| CommandPalette                | Combobox focus, aria-activedescendant movement and trigger restore.       |
| DataGrid                      | Roving grid focus, Arrow/Home/End navigation and server-controlled state. |
| ModelSelector                 | Listbox roving focus, Arrow/Home/End movement and trigger restore.        |
| ClarificationPrompt           | Radio-group Arrow/Home/End selection and checkbox Tab behavior.           |
| ChatThread and ReasoningPanel | Localized log name and labelled reasoning region.                         |
| Live feedback                 | Status, alert, log and streaming regions expose live semantics.           |
| Form controls                 | Field labels, descriptions, invalid state and error relationships.        |
| Themes and density            | Axe and computed-geometry checks in light/dark and comfortable/compact.   |

## Manual Screen-Reader Sign-Off

Before a stable `1.0.0` release, run the following with current VoiceOver and
NVDA versions:

1. Navigate the documentation shell using only the keyboard.
2. Open and close CommandPalette from both the trigger and `Ctrl/Cmd+K`.
3. Complete a ClarificationPrompt and a ModelSelector change without a pointer.
4. Review DataGrid row, column, selection and status announcements.
5. Open and close Dialog, Drawer and mobile Sidebar while checking focus return.
6. Confirm ChatThread streaming updates do not interrupt unrelated narration.

Record browser, screen-reader version, theme, density and result in the release
issue. This manual sign-off is separate from automated Axe and semantic-tree tests.
The machine-readable gate is `accessibility-signoff.json`; see
[ACCESSIBILITY_SIGNOFF.md](ACCESSIBILITY_SIGNOFF.md).

## Known Residual Risks

- Automated semantic checks cannot prove announcement quality or verbosity in every
  screen reader.
- Browser-native focus behavior differs between Chromium, Firefox and Safari; the
  current automation prioritizes Chromium and the full Axe suite runs there.
- Third-party WebGL effects are decorative and expose static fallbacks, but they do
  not replace product-required text status.
