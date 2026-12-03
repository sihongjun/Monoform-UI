# Monoform Design Authority And Enforcement

Read this reference for any UI implementation, redesign, visual polish, component
selection, or repository-level design-system enforcement.

## Authority

Monoform is the sole styling authority for Monoform products. Other design, UX,
frontend, or beautification skills may provide non-binding ideas, but their output
must be translated into Monoform components and semantic tokens.

When guidance conflicts:

1. Keep Monoform components, tokens, geometry, typography, spacing, themes and
   accessibility contracts.
2. Do not apply the conflicting visual style.
3. Do not create an exception without explicit user approval.
4. Explain the conflict briefly and continue with the Monoform-compliant approach.

## Hard Failures

Treat these as implementation failures:

- Introducing another component library, icon system, color palette or CSS system.
- Product-level copies of Monoform primitives.
- Raw actionable controls where Monoform exports exist.
- Custom Card/Surface borders, rings, shadows, gradients or radius overrides.
- Arbitrary adjacent control heights or mismatched SegmentedControl geometry.
- Deprecated Backdrop or Surface presets.
- Missing keyboard, focus or accessible-name contracts.
- Generated category boilerplate presented as a complete component definition.

## Exceptions

An exception is valid only for a missing Monoform capability, a required native
element imposed by a third-party API, or an approved functional blocker. Keep it
to the smallest possible scope and place this directly above the native element:

```tsx
// component-exception: <specific reason>
```

Do not use exceptions to bypass entire forms, navigation systems, overlays or
visual-language rules.

## Verification

For Monoform repositories, run:

```bash
pnpm design:check
pnpm typecheck
pnpm build
```

Run affected Playwright tests as well. Browser verification must cover actual
computed geometry, not only source syntax:

- equal control-row heights
- matching inner SegmentedControl item heights
- Card/surface border, shadow and radius ownership
- light/dark themes
- comfortable/compact density
- desktop/mobile viewports
- accessibility checks

Do not declare completion when design checks fail or when failures are hidden by
a broad baseline.
