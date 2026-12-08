# Changelog

All notable changes follow [Semantic Versioning](https://semver.org/).

## 0.3.0-beta.2

### Added

- Add the independent `@monoform-ui/react/charts` entry with `Sparkline`,
  `LineChart`, `BarChart`, `DonutChart` and `RadialGauge`.
- Add shared chart data contracts, responsive measurement, keyboard data
  navigation, tooltip disclosure and visually hidden data tables.
- Add light/dark chart series tokens, semantic tone support and a dedicated
  charts style entry.
- Add chart component contracts, catalog entries, documentation examples and a
  dashboard chart section.
- Add chart Axe, responsive, keyboard and visual regression coverage.

### Changed

- Keep chart dependencies out of `core` and the root runtime entry.
- Add charts to package-size, startup-budget, compatibility and catalog gates.
- Sync chart selection, visual and accessibility rules to the Monoform Codex
  skill.

### Fixed

- Resolve the `@monoform-ui/react/charts` source subpath in clean docs
  typechecks before build artifacts exist.

## 0.2.0-beta.2

### Fixed

- Keep mobile Agent Composer segmented options on one keyboard-scrollable row so
  every touch target preserves the full control height.
- Add keyboard-focusable regions for horizontally scrollable Table, documentation
  code and documentation contract tables.
- Align the documentation navigation order with the rendered SaaS and effects
  sections.
- Refresh visual baselines for the semantic typography and spacing changes.
- Update release browser gates to distinguish desktop-only navigation controls
  from mobile layout contracts and to ignore visually hidden button labels when
  measuring icon alignment.

## 0.2.0-beta.1

### Added

- Add semantic spacing roles for inline, compound, group, block, panel, section
  and page rhythm.
- Add explicit typography line-height roles and a 10px micro text token.
- Add automated content-economy enforcement for Starter product pages.
- Add browser contracts for semantic spacing hierarchy and peer-module landmark
  alignment.

### Changed

- Standardize control outer geometry to 32px small/compact, 40px comfortable
  default and 48px large.
- Standardize Card, Field, PageHeader, DataGrid, overlay and navigation spacing
  around semantic roles instead of local pixel values.
- Align DataGrid rows to 40px comfortable and 36px compact density.
- Raise the dark subtle-text token so secondary text retains AA contrast on the
  brightest surface.
- Remove unsolicited PageHeader descriptions from Starter templates.
- Document content preservation, optical typography, 4px geometry and 8px macro
  rhythm as a shared Monoform contract.

## 0.2.0-beta.0

### Added

- Add three runnable Vite starter templates for SaaS dashboards, AI workspaces and
  validated settings forms.
- Add compatibility and migration guides plus a Git-based API-diff release-notes
  generator and compatibility matrix check.
- Add focused-entry startup budgets that follow the emitted ESM chunk graph and
  account for required CSS.
- Add a reproducible Northstar SaaS operations integration case and installable
  Monoform Codex skill distribution.
- Add tag-version validation, npm provenance publishing and GitHub Release
  automation through a dedicated release workflow.
- Add a machine-readable VoiceOver/NVDA sign-off gate: prereleases may stay
  pending, while stable releases require completed manual evidence.
- Add DataGrid column grouping, expandable group rows and SavedViews state snapshot
  integration in the documentation workbench.
- Add `Select width="full" | "auto"`: bare filter selects now default to content
  width, while `Select` inside `Field` automatically fills the form column.
- Add contribution guidance, Issue and pull-request templates, a package-size
  budget gate and starter build verification in CI.
- Add component documentation contracts with `stub`, `reference` and `complete`
  coverage levels, contract-first component pages and authored contracts for all
  141 public catalog entries. Tier A and AI component families have dedicated
  validation and coverage gates.
- Add `MediaGrid` for standard image grids and `ResizeObserver`-measured masonry,
  plus `DocumentList` for list/card document collections and collection-pattern docs.
- Add `PeoplePicker` for organization-aware single and multiple person selection,
  including lazy organization loading, remote people search, cascading organization
  selection and responsive Popover/Drawer behavior.
- Add the AI evaluation harness family: `RunOverview`, `TraceViewer` and
  `EvaluationSummary`.
- Add four docs-local AI page recipes: a chat workspace, agent task console,
  creation studio and evaluation harness.
- Add five docs-local SaaS page recipes: dashboard, settings, team, data list with
  detail and empty workspace. The settings recipe includes a real React Hook Form
  and Zod integration example using Monoform `Field` and form controls.
- Add `PrimaryNavigation` and `AppShell.primarySidebar` for responsive
  three-column workspaces with a persistent 64px icon rail.
- Add `PageBreadcrumb` for standard page paths and optional return-to-parent navigation.
- Add the opt-in `ambient` Backdrop preset and `motion="drift"` for a
  reduced-motion-safe, CSS-only atmosphere layer.
- Complete DropdownMenu and ContextMenu radio, checkbox, label and submenu APIs.
- Add `StatusToastStack` for stacked success, error, warning and info notifications
  with auto-dismiss, pause-on-hover and progress indicators.
- `Table.getRowAriaLabel`, locale-aware date `weekStartsOn`, and
  `CommandPalette.onCommandError`.
- Generated API-contract documentation for every public catalog entry.
- ESLint, jsx-a11y, coverage thresholds and API Extractor report gates.
- Light-theme component reference Axe and visual regression coverage.
- Light Card box-shadow removal baseline.

### Changed

- Adopt `#ff5500` Ember as the default brand accent and add Cobalt, Jade,
  Magenta and Olive semantic color schemes through `ThemeProvider` and
  `useTheme`.
- Add keyboard, focus-restore and semantic-tree audits beyond Axe, including fixes
  for SkipLink, CommandPalette, ModelSelector, ClarificationPrompt, ChatThread and
  ReasoningPanel.
- `DataGrid` now supports unified controlled state, manual server pagination,
  filtering and sorting, `rowCount`, and roving keyboard grid navigation.
- Normalize control-row sizing so buttons, segmented controls, inputs and icon actions
  share one exact outer height across density, theme and viewport changes.
- Add Monoform design-authority enforcement through `AGENTS.md`, a strict
  repository checker, adversarial fixtures, browser geometry contracts,
  `pnpm design:check`, CI and a Codex PostToolUse hook.
- Add a no-header AppShell layout with tonal workspace, contextual and primary
  navigation surfaces, contained mobile drawers and focus restoration. The
  existing header + sidebar AppShell layout remains supported and documented.
- Make `Backdrop` default to `none`; reduce grid and grain opacity and limit
  Glass surfaces to overlays and showcase surfaces.
- Remove regular Card and data-surface shadows while preserving dark-mode
  directional borders.
- Replace curated technology artwork in documentation with Monoform product UI
  imagery and the Ambient Material guidance.
- `Button` now defaults to `type="button"`; submit buttons must set `type="submit"`.
- Mobile AppShell sidebars now use inert/ARIA hidden state, focus transfer and a
  keyboard focus trap while closed or open.
- Clickable Table rows now support keyboard activation and accessible names.
- External Links enforce safe `_blank` and `noopener noreferrer` behavior.
- Progress and Avatar handle invalid ranges and image failures defensively.
- Upload applies `accept` to both file selection and drag/drop.
- Combobox listbox and option IDs are instance-scoped.
- Data and visual-effect packages are optional peers for focused entrypoints.
- Component documentation routes load separately, and production chunks are split.

### Migration

- Replace `aura` with `ambient`. `blueprint` remains available but deprecated.
- Replace `signal`, `etched`, `spotlight` and `matrix` Surface presets with
  `plain`, `raised` or restricted `glass`.
- Curated `MediaBackdrop` presets remain until `0.3.0`; prefer custom product
  screenshots or brand-owned media.
- Add `type="submit"` to any Button that relied on implicit form submission.
- Install `@tanstack/react-table` and `@tanstack/react-virtual` when using
  `@monoform-ui/react/data`.
- Install the documented visual peer set when using `ai` or `effects`.

## 0.1.0-beta.0

### Added

- Unified `ControlSize` and `SurfaceSize` APIs with explicit-size precedence over density.
- Independent component pages with live Playground, size/state/responsive matrices,
  key props, keyboard guidance and Do/Don’t sections.
- Focused package entry points for `core`, `ai`, `data`, `effects` and `catalog`.
- Static `Backdrop`, `Surface` and `MediaBackdrop` components with a focused
  `backgrounds` entry point and bundled AVIF/WebP asset sets.
- Separate `core.css`, `backgrounds.css`, `effects.css` and combined `styles.css`
  package exports.
- Public component category and maturity metadata.
- Component catalog documentation with Stable, Beta and Experimental states.
- SSR, package-surface, browser, Axe and screenshot regression tests.
- CI quality gates for formatting, types, tests, builds, browsers and package consumption.

### Changed

- Reclassified visual effects outside the AI category.
- Marked DataGrid and advanced data tooling as Beta.
- Marked third-party WebGL effects as Experimental.
- Adopted semantic package versioning and an explicit Alpha/Beta release policy.

### Deprecated

- `ariaLabel` props in favor of native `aria-label`.

## 0.1.0

- Initial internal component surface, Chinese-first localization, Radix overlays,
  data workbench and AI-native components.
