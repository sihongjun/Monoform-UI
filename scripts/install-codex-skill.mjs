#!/usr/bin/env node

import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const root = process.cwd();
const source = path.join(root, "skills/monoform-ui-product-ui");
const checkOnly = process.argv.includes("--check");
const compareInstalled = process.argv.includes("--installed");
const targetIndex = process.argv.indexOf("--target");
const codexHome = process.env.CODEX_HOME ?? path.join(os.homedir(), ".codex");
const destination =
  targetIndex >= 0
    ? path.resolve(process.argv[targetIndex + 1])
    : path.join(codexHome, "skills/monoform-ui-product-ui");
const required = [
  "SKILL.md",
  "agents/openai.yaml",
  "references/enforcement.md",
  "references/component-selection.md",
  "references/visual-language.md",
  "references/scales-content-alignment.md",
  "references/charts.md",
  "references/component-documentation.md",
  "scripts/check-component-usage.mjs",
];
const failures = [];

for (const file of required) {
  if (!fs.existsSync(path.join(source, file))) failures.push(`Missing ${file}`);
}

const skillFile = path.join(source, "SKILL.md");
if (fs.existsSync(skillFile)) {
  const sourceText = fs.readFileSync(skillFile, "utf8");
  if (!sourceText.startsWith("---\nname: monoform-ui-product-ui\n")) {
    failures.push("SKILL.md must declare name: monoform-ui-product-ui");
  }
}

function filesIn(directory) {
  const files = [];
  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const full = path.join(directory, entry.name);
    if (entry.isDirectory()) files.push(...filesIn(full));
    else files.push(full);
  }
  return files;
}

function compareDirectories(left, right) {
  if (!fs.existsSync(right)) return ["Installed skill directory is missing"];
  const leftFiles = filesIn(left)
    .map((file) => path.relative(left, file))
    .sort();
  const rightFiles = filesIn(right)
    .map((file) => path.relative(right, file))
    .sort();
  const issues = [];
  if (leftFiles.join("\n") !== rightFiles.join("\n")) {
    issues.push("Installed skill file list differs from the repository skill");
  }
  for (const file of leftFiles) {
    if (!rightFiles.includes(file)) continue;
    if (
      !fs
        .readFileSync(path.join(left, file))
        .equals(fs.readFileSync(path.join(right, file)))
    ) {
      issues.push(`Installed skill file differs: ${file}`);
    }
  }
  return issues;
}

if (compareInstalled && !checkOnly) {
  failures.push("--installed can only be used with --check");
}
if (checkOnly && compareInstalled) {
  failures.push(...compareDirectories(source, destination));
}

if (failures.length) {
  console.error("Monoform Codex skill check failed:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

if (checkOnly) {
  console.log(`Monoform Codex skill is valid: ${path.relative(root, source)}`);
  if (compareInstalled) {
    console.log(`Installed skill matches: ${destination}`);
  }
} else {
  fs.mkdirSync(path.dirname(destination), { recursive: true });
  fs.cpSync(source, destination, { recursive: true, force: true });
  console.log(`Installed Monoform Codex skill to ${destination}`);
}
