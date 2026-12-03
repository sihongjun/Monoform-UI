# Monoform UI Compatibility

Monoform supports the current React 18 and 19 lines, modern evergreen browsers
and both ESM and CommonJS consumers.

## Runtime Matrix

| Area             | Supported                                                  |
| ---------------- | ---------------------------------------------------------- |
| React            | `18.2+`, `19.x`                                            |
| React DOM        | Must match the installed React major                       |
| Node used in CI  | 22                                                         |
| Package formats  | ESM, CommonJS and TypeScript declarations                  |
| Desktop browsers | Current Chromium, Firefox and WebKit                       |
| Mobile browser   | Mobile Chromium at `360×800`                               |
| Themes           | Light and dark                                             |
| Density          | Comfortable and compact                                    |
| Layout widths    | Desktop `1200px`, mobile `390px` in interaction suites     |
| Server rendering | Representative core, AI and data surfaces covered by tests |

WebKit is tested in Linux CI. Local macOS verification uses Chromium and Firefox
because the installed Playwright matrix excludes WebKit on Darwin.

## Package Entrypoints

- `@monoform-ui/react`: merged package surface.
- `@monoform-ui/react/core`: UI foundation without optional data or effect peers.
- `@monoform-ui/react/data`: DataGrid and data-workbench components.
- `@monoform-ui/react/ai`: agent and AI interaction components.
- `@monoform-ui/react/backgrounds`: Backdrop, Surface and MediaBackdrop.
- `@monoform-ui/react/effects`: experimental visual effects.
- `@monoform-ui/react/catalog`: machine-readable maturity metadata.

## Evidence

```bash
pnpm compat:check
pnpm typecheck
pnpm test
pnpm build
pnpm test:e2e
pnpm verify:package
```

`pnpm compat:check` validates the declared React peer range, ESM/CommonJS/types
entrypoints, Node version, browser projects and the React 18 CI job.

The normal CI job runs Chromium, Firefox, WebKit and mobile Chromium. The dedicated
`react-18` job installs React 18.2 and runs the React package test suite.

## Not Supported

- React versions below `18.2`.
- Internet Explorer and legacy non-evergreen browsers.
- Assuming optional data or effect peers are installed when using focused entrypoints.
- Importing internal source files instead of documented package entrypoints.
