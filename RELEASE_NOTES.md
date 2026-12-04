# @monoform-ui/react 0.2.0-beta.1 Release Notes

Generated from Git base `v0.2.0-beta.0`.

## Added

- Add semantic spacing roles for inline, compound, group, block, panel, section and page rhythm.
- Add explicit typography line-height roles and a 10px micro text token.
- Add automated content-economy enforcement for Starter product pages.
- Add browser contracts for semantic spacing hierarchy and peer-module landmark alignment.

## Changed

- Standardize control outer geometry to 32px small/compact, 40px comfortable default and 48px large.
- Standardize Card, Field, PageHeader, DataGrid, overlay and navigation spacing around semantic roles instead of local pixel values.
- Align DataGrid rows to 40px comfortable and 36px compact density.
- Raise the dark subtle-text token so secondary text retains AA contrast on the brightest surface.
- Remove unsolicited PageHeader descriptions from Starter templates.
- Document content preservation, optical typography, 4px geometry and 8px macro rhythm as a shared Monoform contract.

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
