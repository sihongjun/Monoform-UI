#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

export function expectedReleaseTag(version) {
  return `v${version}`;
}

export function validateReleaseTag(tag, version) {
  const expected = expectedReleaseTag(version);
  return tag === expected
    ? []
    : [`Release tag ${tag || "<missing>"} does not match package version ${expected}`];
}

function main() {
  const root = process.cwd();
  const version = JSON.parse(
    fs.readFileSync(path.join(root, "packages/react/package.json"), "utf8"),
  ).version;
  const tag = process.argv[2] ?? process.env.GITHUB_REF_NAME ?? "";
  const failures = validateReleaseTag(tag, version);
  if (failures.length) {
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
  }
  console.log(`Release tag ${tag} matches package version ${version}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
