# Manual Screen-Reader Sign-Off

Automated Axe, semantic-tree, keyboard and focus checks are necessary but do not
replace real screen-reader validation.

Record completed evidence in `accessibility-signoff.json` and update this document
with the release, tester, environment and issue links.

## Required Environments

- Current macOS VoiceOver with Chrome or Safari.
- Current Windows NVDA with Chrome or Firefox.

## Required Flows

1. Documentation shell and SkipLink.
2. CommandPalette opened by trigger and `Ctrl/Cmd+K`.
3. ClarificationPrompt single choice and ModelSelector.
4. DataGrid row, column, selection and status announcements.
5. Dialog, Drawer and mobile Sidebar focus entry and restoration.
6. ChatThread streaming announcement without interrupting unrelated narration.

## Release Gate

```bash
pnpm a11y:signoff:check
```

Prerelease versions may publish while the sign-off is pending. A stable version
fails unless both environments and every required flow are marked `passed`.

## Sign-Off Record

| Field        | Value |
| ------------ | ----- |
| Release      |       |
| Date         |       |
| VoiceOver    |       |
| NVDA         |       |
| Issues found |       |
| Resolved by  |       |
