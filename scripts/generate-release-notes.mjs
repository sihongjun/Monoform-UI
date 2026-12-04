#!/usr/bin/env node

import { execFileSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { pathToFileURL } from "node:url";

const root = process.cwd();

function escapeRegExp(value) {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function declarationName(line) {
  const match = line.match(
    /^export\s+(?:declare\s+)?(?:const|function|class|interface|type)\s+([A-Za-z0-9_]+)/,
  );
  return match?.[1];
}

export function parseApiDiff(diffText) {
  const addedExports = new Set();
  const removedExports = new Set();
  const changedLines = [];

  for (const line of diffText.split("\n")) {
    if (line.startsWith("+++") || line.startsWith("---") || line.startsWith("@@")) {
      continue;
    }
    const added = line.startsWith("+");
    const removed = line.startsWith("-");
    if (!added && !removed) continue;
    const content = line.slice(1).trimEnd();
    const name = declarationName(content);
    if (name && added) addedExports.add(name);
    if (name && removed) removedExports.add(name);
    changedLines.push(`${added ? "+" : "-"}${content}`);
  }

  for (const name of addedExports) removedExports.delete(name);

  return {
    addedExports: [...addedExports].sort(),
    removedExports: [...removedExports].sort(),
    changedLines,
  };
}

export function parseChangelogVersion(changelog, version) {
  const pattern = new RegExp(`^## ${escapeRegExp(version)}\\s*$`, "m");
  const match = pattern.exec(changelog);
  if (!match) return {};

  const start = match.index + match[0].length;
  const next = /^## /m.exec(changelog.slice(start));
  const section = changelog.slice(start, next ? start + next.index : undefined);
  const sections = {};
  let current = "Other";
  let currentItemIndex = -1;

  for (const line of section.split("\n")) {
    const heading = line.match(/^### (.+)$/);
    if (heading) {
      current = heading[1].trim();
      sections[current] ??= [];
      currentItemIndex = -1;
      continue;
    }
    if (line.startsWith("- ")) {
      sections[current] ??= [];
      sections[current].push(line.slice(2).trim());
      currentItemIndex = sections[current].length - 1;
      continue;
    }
    if (currentItemIndex >= 0 && /^\s+\S/.test(line)) {
      sections[current][currentItemIndex] += ` ${line.trim()}`;
      continue;
    }
    if (!line.trim()) currentItemIndex = -1;
  }

  return sections;
}

export function buildReleaseNotes({ version, base, changelog, apiDiffText }) {
  const changelogSections = parseChangelogVersion(changelog, version);
  const apiDiff = parseApiDiff(apiDiffText);
  const lines = [
    `# @monoform-ui/react ${version} Release Notes`,
    "",
    `Generated from Git base \`${base}\`.`,
    "",
  ];

  for (const heading of [
    "Added",
    "Changed",
    "Fixed",
    "Deprecated",
    "Removed",
    "Security",
    "Migration",
  ]) {
    const items = changelogSections[heading];
    if (!items?.length) continue;
    lines.push(`## ${heading}`, "");
    for (const item of items) lines.push(`- ${item}`);
    lines.push("");
  }

  lines.push("## API Diff", "");
  lines.push("### Added exports", "");
  lines.push(
    ...(apiDiff.addedExports.length
      ? apiDiff.addedExports.map((name) => `- \`${name}\``)
      : ["- None"]),
    "",
  );
  lines.push("### Removed exports", "");
  lines.push(
    ...(apiDiff.removedExports.length
      ? apiDiff.removedExports.map((name) => `- \`${name}\``)
      : ["- None"]),
    "",
  );
  lines.push("### Changed API lines", "");
  lines.push(
    apiDiff.changedLines.length
      ? `${apiDiff.changedLines.length} API declaration lines changed. Review \`packages/react/etc/monoform-ui.api.md\` before publishing.`
      : "No API report changes.",
    "",
  );

  lines.push(
    "## Required Verification",
    "",
    "- `pnpm format:check`",
    "- `pnpm lint`",
    "- `pnpm typecheck`",
    "- `pnpm test`",
    "- `pnpm build`",
    "- `pnpm size:check`",
    "- `pnpm build:starters`",
    "- `pnpm api:check`",
    "- `pnpm test:e2e`",
    "- `pnpm verify:package`",
    "",
  );

  return `${lines.join("\n").trimEnd()}\n`;
}

function readOption(name, fallback) {
  const index = process.argv.indexOf(name);
  return index >= 0 ? process.argv[index + 1] : fallback;
}

function main() {
  const base = readOption("--base", "HEAD");
  const out = readOption("--out");
  const version = JSON.parse(
    fs.readFileSync(path.join(root, "packages/react/package.json"), "utf8"),
  ).version;
  const changelog = fs.readFileSync(path.join(root, "CHANGELOG.md"), "utf8");
  const apiDiffText = execFileSync(
    "git",
    [
      "diff",
      "--no-color",
      "--unified=0",
      base,
      "--",
      "packages/react/etc/monoform-ui.api.md",
    ],
    { cwd: root, encoding: "utf8" },
  );
  const notes = buildReleaseNotes({
    version,
    base,
    changelog,
    apiDiffText,
  });

  if (out) {
    fs.writeFileSync(path.resolve(root, out), notes);
    console.log(`Release notes written to ${out}`);
  } else {
    process.stdout.write(notes);
  }
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  main();
}
