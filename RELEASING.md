# Release Policy

Monoform UI uses semantic versioning.

- Patch: backwards-compatible fixes with no intended visual or API behavior change.
- Minor: backwards-compatible components, props, exports or visual capabilities.
- Major: removed or renamed exports, incompatible prop changes or token changes that
  require consumer migration.

Every public component carries one maturity state:

- `Stable`: documented keyboard behavior, localized defaults and release-gate tests.
- `Beta`: usable in production with explicit review; API may change in a minor release.
- `Experimental`: third-party, WebGL or rapidly changing capability. Static fallback and
  an opt-out path are required.

Release requirements:

1. `pnpm format:check`
2. `pnpm typecheck`
3. `pnpm test`
4. `pnpm build`
5. `pnpm size:check`
6. `pnpm startup:check`
7. `pnpm build:starters`
8. `pnpm test:e2e`
9. `pnpm verify:package`

Versions before the full release gate passes use an `alpha.N` or `beta.N` suffix.

## Release Notes

Generate API-aware release notes from the previous release tag:

```bash
pnpm release:notes -- --base v0.1.0-beta.0 --out RELEASE_NOTES.md
```

Review `RELEASE_NOTES.md` against `CHANGELOG.md` and
`packages/react/etc/monoform-ui.api.md`. The generated draft lists added and
removed public exports plus the changed API line count. Do not publish until the
required verification list in the generated notes passes.

Before a stable release, review:

- `COMPATIBILITY.md` for supported React, browser and package-format contracts.
- `MIGRATION.md` for breaking or deprecated consumer changes.
- `ACCESSIBILITY.md` for automated evidence and manual screen-reader sign-off.
- `ACCESSIBILITY_SIGNOFF.md` and `accessibility-signoff.json` for stable-release
  VoiceOver/NVDA evidence.
- `PERFORMANCE.md` for focused-entry startup budgets and shared-chunk accounting.

## Automated Publishing

`.github/workflows/release.yml` publishes on tags matching `v*`.

1. Set `NPM_TOKEN` as a repository secret with publish access to
   `@monoform-ui/react`.
2. Update the package version and CHANGELOG.
3. Create an annotated tag matching the exact package version, for example
   `v0.2.0-beta.0`.
4. Push the tag.

The workflow:

- verifies that the tag matches `packages/react/package.json`;
- runs the full quality and browser gates;
- generates API-aware release notes from the previous tag;
- publishes with npm provenance through GitHub OIDC;
- uses the `beta` dist-tag for prerelease versions and `latest` otherwise;
- creates a GitHub Release from `RELEASE_NOTES.md`.

The repository must remain public for npm provenance attestations to reference a
public source repository.
