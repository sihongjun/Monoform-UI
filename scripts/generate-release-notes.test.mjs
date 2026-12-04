import assert from "node:assert/strict";
import test from "node:test";
import {
  buildReleaseNotes,
  parseApiDiff,
  parseChangelogVersion,
} from "./generate-release-notes.mjs";

const changelog = `# Changelog

## 1.2.3

### Added

- Add \`ButtonGroup\`.
  This bullet wraps across lines.

### Changed

- Improve focus restoration.

### Fixed

- Restore keyboard access for overflow regions.

### Migration

- Pass \`type="submit"\` explicitly.

## 1.2.2

- Old release.
`;

test("parses release sections from the selected version", () => {
  assert.deepEqual(parseChangelogVersion(changelog, "1.2.3"), {
    Added: ["Add `ButtonGroup`. This bullet wraps across lines."],
    Changed: ["Improve focus restoration."],
    Fixed: ["Restore keyboard access for overflow regions."],
    Migration: ['Pass `type="submit"` explicitly.'],
  });
});

test("extracts added and removed public declarations", () => {
  const diff = `diff --git a/api.md b/api.md
--- a/api.md
+++ b/api.md
@@ -1 +1 @@
-export interface RemovedThing {
+export interface AddedThing {
+export const AddedValue: string;
`;
  assert.deepEqual(parseApiDiff(diff), {
    addedExports: ["AddedThing", "AddedValue"],
    removedExports: ["RemovedThing"],
    changedLines: [
      "-export interface RemovedThing {",
      "+export interface AddedThing {",
      "+export const AddedValue: string;",
    ],
  });
});

test("builds release notes with changelog and API diff evidence", () => {
  const notes = buildReleaseNotes({
    version: "1.2.3",
    base: "v1.2.2",
    changelog,
    apiDiffText: "+++ b/api.md\n+export const AddedValue: string;\n",
  });
  assert.match(notes, /# @monoform-ui\/react 1\.2\.3 Release Notes/);
  assert.match(notes, /## Added[\s\S]*ButtonGroup/);
  assert.match(notes, /## Fixed[\s\S]*keyboard access/);
  assert.match(notes, /## API Diff[\s\S]*AddedValue/);
  assert.match(notes, /## Required Verification/);
});
