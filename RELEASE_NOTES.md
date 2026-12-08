# @monoform-ui/react 0.3.0-beta.2 Release Notes

Generated from Git base `v0.3.0-beta.1`.

## Added

- Add the independent `@monoform-ui/react/charts` entry with `Sparkline`, `LineChart`, `BarChart`, `DonutChart` and `RadialGauge`.
- Add chart data contracts, responsive measurement, keyboard navigation, tooltip disclosure and hidden data tables.
- Add chart tokens, component contracts, documentation, visual baselines and accessibility coverage.

## Changed

- Keep chart dependencies out of `core` and the root runtime entry.
- Add charts to catalog, compatibility, package-size and startup-budget gates.
- Sync chart rules to the Monoform Codex skill.

## Fixed

- Resolve the `@monoform-ui/react/charts` source subpath in clean docs typechecks before build artifacts exist.

## API Diff

### Added exports

- None

### Removed exports

- None

### Changed API lines

No API report changes.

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
