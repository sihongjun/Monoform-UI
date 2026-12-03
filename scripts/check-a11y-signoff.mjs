#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const requiredChecks = [
  "documentationShell",
  "commandPalette",
  "clarificationAndModelSelection",
  "dataGrid",
  "overlaysAndSidebar",
  "streamingAnnouncements",
];

export function validateA11ySignoff(signoff, version) {
  const prerequisite = version.includes("-");
  if (prerequisite) {
    return signoff.release === version
      ? []
      : [`Sign-off release ${signoff.release} does not match ${version}`];
  }

  const failures = [];
  if (signoff.release !== version) {
    failures.push(`Sign-off release ${signoff.release} does not match ${version}`);
  }
  if (signoff.status !== "passed") failures.push("Sign-off status must be passed");
  for (const environment of ["voiceOver", "nvda"]) {
    const record = signoff[environment];
    for (const field of ["tester", "browser", "version"]) {
      if (!record[field]) failures.push(`${environment}.${field} is required`);
    }
    if (record.result !== "passed") {
      failures.push(`${environment}.result must be passed`);
    }
  }
  for (const check of requiredChecks) {
    if (signoff.checks[check] !== "passed") {
      failures.push(`checks.${check} must be passed`);
    }
  }
  return failures;
}

function main() {
  const root = process.cwd();
  const version = JSON.parse(
    fs.readFileSync(path.join(root, "packages/react/package.json"), "utf8"),
  ).version;
  const signoff = JSON.parse(
    fs.readFileSync(path.join(root, "accessibility-signoff.json"), "utf8"),
  );
  const failures = validateA11ySignoff(signoff, version);

  if (version.includes("-")) {
    console.log(
      `Prerelease ${version}: manual VoiceOver/NVDA sign-off is pending-${signoff.status}.`,
    );
    process.exit(failures.length ? 1 : 0);
  }

  if (failures.length) {
    console.error("Manual screen-reader sign-off is incomplete:");
    for (const failure of failures) console.error(`- ${failure}`);
    process.exit(1);
  }

  console.log(`Manual VoiceOver/NVDA sign-off passed for ${version}.`);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
