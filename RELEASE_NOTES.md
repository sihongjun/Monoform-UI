# @monoform-ui/react 0.2.0-beta.0 Release Notes

Generated from Git base `HEAD`.

## Added

- Add three runnable Vite starter templates for SaaS dashboards, AI workspaces and validated settings forms.
- Add compatibility and migration guides plus a Git-based API-diff release-notes generator and compatibility matrix check.
- Add focused-entry startup budgets that follow the emitted ESM chunk graph and account for required CSS.
- Add a reproducible Northstar SaaS operations integration case and installable Monoform Codex skill distribution.
- Add tag-version validation, npm provenance publishing and GitHub Release automation through a dedicated release workflow.
- Add a machine-readable VoiceOver/NVDA sign-off gate: prereleases may stay pending, while stable releases require completed manual evidence.
- Add DataGrid column grouping, expandable group rows and SavedViews state snapshot integration in the documentation workbench.
- Add `Select width="full" | "auto"`: bare filter selects now default to content width, while `Select` inside `Field` automatically fills the form column.
- Add contribution guidance, Issue and pull-request templates, a package-size budget gate and starter build verification in CI.
- Add component documentation contracts with `stub`, `reference` and `complete` coverage levels, contract-first component pages and authored contracts for all 137 public catalog entries. Tier A and AI component families have dedicated validation and coverage gates.
- Add `MediaGrid` for standard image grids and `ResizeObserver`-measured masonry, plus `DocumentList` for list/card document collections and collection-pattern docs.
- Add three docs-local AI page recipes: a chat workspace, agent task console and creation studio. They demonstrate complete page composition without expanding the runtime component surface.
- Add five docs-local SaaS page recipes: dashboard, settings, team, data list with detail and empty workspace. The settings recipe includes a real React Hook Form and Zod integration example using Monoform `Field` and form controls.
- Add `PrimaryNavigation` and `AppShell.primarySidebar` for responsive three-column workspaces with a persistent 64px icon rail.
- Add `PageBreadcrumb` for standard page paths and optional return-to-parent navigation.
- Add the opt-in `ambient` Backdrop preset and `motion="drift"` for a reduced-motion-safe, CSS-only atmosphere layer.
- Complete DropdownMenu and ContextMenu radio, checkbox, label and submenu APIs.
- Add `StatusToastStack` for stacked success, error, warning and info notifications with auto-dismiss, pause-on-hover and progress indicators.
- `Table.getRowAriaLabel`, locale-aware date `weekStartsOn`, and `CommandPalette.onCommandError`.
- Generated API-contract documentation for every public catalog entry.
- ESLint, jsx-a11y, coverage thresholds and API Extractor report gates.
- Light-theme component reference Axe and visual regression coverage.
- Light Card box-shadow removal baseline.

## Changed

- Add keyboard, focus-restore and semantic-tree audits beyond Axe, including fixes for SkipLink, CommandPalette, ModelSelector, ClarificationPrompt, ChatThread and ReasoningPanel.
- `DataGrid` now supports unified controlled state, manual server pagination, filtering and sorting, `rowCount`, and roving keyboard grid navigation.
- Normalize control-row sizing so buttons, segmented controls, inputs and icon actions share one exact outer height across density, theme and viewport changes.
- Add Monoform design-authority enforcement through `AGENTS.md`, a strict repository checker, adversarial fixtures, browser geometry contracts, `pnpm design:check`, CI and a Codex PostToolUse hook.
- Add a no-header AppShell layout with tonal workspace, contextual and primary navigation surfaces, contained mobile drawers and focus restoration. The existing header + sidebar AppShell layout remains supported and documented.
- Make `Backdrop` default to `none`; reduce grid and grain opacity and limit Glass surfaces to overlays and showcase surfaces.
- Remove regular Card and data-surface shadows while preserving dark-mode directional borders.
- Replace curated technology artwork in documentation with Monoform product UI imagery and the Ambient Material guidance.
- `Button` now defaults to `type="button"`; submit buttons must set `type="submit"`.
- Mobile AppShell sidebars now use inert/ARIA hidden state, focus transfer and a keyboard focus trap while closed or open.
- Clickable Table rows now support keyboard activation and accessible names.
- External Links enforce safe `_blank` and `noopener noreferrer` behavior.
- Progress and Avatar handle invalid ranges and image failures defensively.
- Upload applies `accept` to both file selection and drag/drop.
- Combobox listbox and option IDs are instance-scoped.
- Data and visual-effect packages are optional peers for focused entrypoints.
- Component documentation routes load separately, and production chunks are split.

## Migration

- Replace `aura` with `ambient`. `blueprint` remains available but deprecated.
- Replace `signal`, `etched`, `spotlight` and `matrix` Surface presets with `plain`, `raised` or restricted `glass`.
- Curated `MediaBackdrop` presets remain until `0.3.0`; prefer custom product screenshots or brand-owned media.
- Add `type="submit"` to any Button that relied on implicit form submission.
- Install `@tanstack/react-table` and `@tanstack/react-virtual` when using `@monoform-ui/react/data`.
- Install the documented visual peer set when using `ai` or `effects`.

## API Diff

### Added exports

- `AICreationCost`
- `AICreationDraft`
- `AICreationInput`
- `AICreationInputProps`
- `AICreationModeOption`
- `AICreationModelOption`
- `AICreationRatio`
- `AICreationRatioOption`
- `AICreationReferenceOption`
- `AICreationResolutionOption`
- `ApprovalRequest`
- `ApprovalRequestProps`
- `ApprovalRequestStatus`
- `BotAvatar`
- `BotAvatarMaterial`
- `BotAvatarProps`
- `ClarificationOption`
- `ClarificationPrompt`
- `ClarificationPromptProps`
- `ContextMeter`
- `ContextMeterProps`
- `DataGridState`
- `DocumentList`
- `DocumentListItem`
- `DocumentListLayout`
- `DocumentListProps`
- `Icon`
- `IconProps`
- `IconSize`
- `MasonryColumnItem`
- `MediaGrid`
- `MediaGridItem`
- `MediaGridLayout`
- `MediaGridProps`
- `ModelSelector`
- `ModelSelectorOption`
- `ModelSelectorProps`
- `PageBreadcrumb`
- `PageBreadcrumbBack`
- `PageBreadcrumbItem`
- `PageBreadcrumbProps`
- `PlanReview`
- `PlanReviewProps`
- `PlanReviewStatus`
- `PlanReviewStep`
- `Prose`
- `ProseProps`
- `aiCreationRatios`
- `aiCreationResolutions`
- `distributeMasonryItems`

### Removed exports

- None

### Changed API lines

623 API declaration lines changed. Review `packages/react/etc/monoform-ui.api.md` before publishing.

## Required Verification

- `pnpm format:check`
- `pnpm lint`
- `pnpm typecheck`
- `pnpm test`
- `pnpm build`
- `pnpm size:check`
- `pnpm build:starters`
- `pnpm api:check`
- `pnpm test:e2e`
- `pnpm verify:package`
