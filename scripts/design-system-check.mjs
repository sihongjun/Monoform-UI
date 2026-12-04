#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";
import { createRequire } from "node:module";

const root = process.cwd();
const policyPath = path.join(root, "design-system.policy.json");
const policy = JSON.parse(fs.readFileSync(policyPath, "utf8"));
const args = new Set(process.argv.slice(2));
const strict = args.has("--strict") || policy.strict;
const changedOnly = args.has("--changed");
const jsonOutput = args.has("--json");
const enforceProtectedPaths = args.has("--protected") || policy.enforceProtectedPaths;
const targetFlag = process.argv.indexOf("--target");
const explicitTarget =
  targetFlag >= 0 && process.argv[targetFlag + 1]
    ? path.resolve(root, process.argv[targetFlag + 1])
    : null;
const require = createRequire(import.meta.url);

let ts;
try {
  ts = require("typescript");
} catch {
  console.error("The design-system check requires the workspace TypeScript package.");
  process.exit(2);
}

const bannedElements = new Map([
  ["button", "Use Button or IconButton instead of a product-level native button."],
  [
    "input",
    "Use Input, SearchInput, PasswordInput, NumberInput, Checkbox, RadioGroup, Switch, or FileInput.",
  ],
  ["select", "Use Select, Combobox, MultiSelect, Autocomplete, or TreeSelect."],
  ["textarea", "Use Textarea or AgentInput."],
  ["dialog", "Use Dialog, AlertDialog, or Drawer."],
]);

const warningElements = new Map([
  ["table", "Use Table or DataGrid unless this is a documentation/API table."],
  ["nav", "Use the Monoform navigation contracts or document the local exception."],
  ["aside", "Use AppShell/Sidebar or document the local layout exception."],
]);

const ignoredDirectories = new Set([
  ".git",
  ".next",
  ".output",
  ".turbo",
  "build",
  "coverage",
  "dist",
  "node_modules",
  "outputs",
  "playwright-report",
  "test-results",
  "work",
]);

function collectFiles(directory, result = []) {
  if (!fs.existsSync(directory)) return result;

  for (const entry of fs.readdirSync(directory, { withFileTypes: true })) {
    const absolute = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      if (!ignoredDirectories.has(entry.name)) collectFiles(absolute, result);
      continue;
    }
    if (!entry.isFile() || !/\.(tsx|jsx)$/.test(entry.name)) continue;
    if (/\.(test|spec|stories)\.(tsx|jsx)$/.test(entry.name)) continue;
    result.push(absolute);
  }

  return result;
}

function changedFiles() {
  try {
    const output = execFileSync("git", ["diff", "--name-only", "--cached", "--", "."], {
      cwd: root,
      encoding: "utf8",
    });
    const unstaged = execFileSync("git", ["diff", "--name-only", "--", "."], {
      cwd: root,
      encoding: "utf8",
    });
    return new Set(
      `${output}\n${unstaged}`
        .split("\n")
        .map((item) => item.trim())
        .filter(Boolean),
    );
  } catch {
    return new Set();
  }
}

function matchesGlob(file, pattern) {
  if (pattern.endsWith("/")) return file.startsWith(pattern);
  if (!pattern.includes("*")) return file === pattern;
  const escaped = pattern
    .split("*")
    .map((part) => part.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join(".*");
  return new RegExp(`^${escaped}$`).test(file);
}

function hasException(sourceText, sourceFile, node) {
  if (!policy.allowComponentExceptions) return false;
  const nodeStart = node.getStart(sourceFile);
  const lineStart = sourceText.lastIndexOf("\n", nodeStart - 1) + 1;
  const contextStart = Math.max(0, sourceText.lastIndexOf("\n", lineStart - 2) - 160);
  return sourceText.slice(contextStart, nodeStart).includes("component-exception:");
}

function hasCopyApproval(sourceText, sourceFile, node) {
  const nodeStart = node.getStart(sourceFile);
  const contextStart = Math.max(0, nodeStart - 240);
  return sourceText.slice(contextStart, nodeStart).includes("copy-approved:");
}

function isContentEconomyFile(file) {
  const relative = path.relative(root, file).split(path.sep).join("/");
  return policy.contentEconomyRoots.some((sourceRoot) =>
    sourceRoot.endsWith("/")
      ? relative.startsWith(sourceRoot)
      : relative === sourceRoot || relative.startsWith(`${sourceRoot}/`),
  );
}

function isForbiddenUtilityClass(token) {
  return [
    /^bg-gradient(?:-|$)/,
    /^backdrop-blur(?:-|$)/,
    /^shadow-(?:sm|md|lg|xl|2xl)$/,
    /^rounded-(?:lg|xl|2xl|3xl)$/,
    /^(?:border|ring|outline)(?:-|$)/,
    /^(?:from|to)-(?:purple|violet|blue|indigo)(?:-|$)/,
  ].some((pattern) => pattern.test(token));
}

const filesToScan = changedOnly
  ? [...changedFiles()]
      .map((file) => path.join(root, file))
      .filter((file) => /\.(tsx|jsx)$/.test(file))
  : (explicitTarget
      ? [explicitTarget]
      : policy.sourceRoots.map((sourceRoot) => path.join(root, sourceRoot))
    ).flatMap((sourceRoot) => collectFiles(sourceRoot));
const problems = [];
const warnings = [];

function record(file, sourceFile, node, message, severity) {
  const position = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
  const result = {
    file: path.relative(root, file),
    line: position.line + 1,
    column: position.character + 1,
    message,
    rule: severity,
  };
  (severity === "error" ? problems : warnings).push(result);
}

for (const file of filesToScan) {
  if (!fs.existsSync(file)) continue;
  const sourceText = fs.readFileSync(file, "utf8");
  const sourceFile = ts.createSourceFile(
    file,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.JSX,
  );

  function visit(node) {
    if (ts.isImportDeclaration(node) && ts.isStringLiteral(node.moduleSpecifier)) {
      const specifier = node.moduleSpecifier.text;
      if (
        policy.bannedDependencies.some(
          (dependency) => specifier === dependency || specifier.startsWith(dependency),
        )
      ) {
        record(
          file,
          sourceFile,
          node,
          `Conflicting design-system dependency "${specifier}" is not allowed.`,
          "error",
        );
      }
    }

    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tagName = ts.isIdentifier(node.tagName) ? node.tagName.text : null;
      if (
        tagName &&
        isContentEconomyFile(file) &&
        !hasCopyApproval(sourceText, sourceFile, node)
      ) {
        const hasDescriptionAttribute = node.attributes.properties.some(
          (attribute) =>
            ts.isJsxAttribute(attribute) &&
            attribute.name.getText(sourceFile) === "description",
        );
        if (
          tagName === "CardDescription" ||
          (tagName === "PageHeader" && hasDescriptionAttribute)
        ) {
          record(
            file,
            sourceFile,
            node,
            "Unsolicited product copy is not allowed. Remove duplicate explanatory text or add a specific copy-approved comment.",
            "error",
          );
        }
      }
      if (tagName && !hasException(sourceText, sourceFile, node)) {
        if (bannedElements.has(tagName)) {
          record(file, sourceFile, node, bannedElements.get(tagName), "error");
        } else if (warningElements.has(tagName)) {
          record(file, sourceFile, node, warningElements.get(tagName), "warning");
        }
      }

      for (const attribute of node.attributes.properties) {
        if (!ts.isJsxAttribute(attribute)) continue;
        const attributeName = attribute.name.getText(sourceFile);
        const attributeText = attribute.getText(sourceFile);

        if (
          attributeName === "style" &&
          /linear-gradient|radial-gradient|backdropFilter|backdrop-filter|boxShadow|box-shadow|borderRadius|border-radius|border(?:Color|Style|Width)?\s*:|outline\s*:/.test(
            attributeText,
          ) &&
          !hasException(sourceText, sourceFile, node)
        ) {
          record(
            file,
            sourceFile,
            node,
            "Inline visual overrides bypass Monoform surface and token ownership.",
            "warning",
          );
        }

        if (
          attributeName === "className" &&
          !hasException(sourceText, sourceFile, node)
        ) {
          const tokens = [...attributeText.matchAll(/[A-Za-z0-9_:[\]/.-]+/g)].map(
            (match) => match[0],
          );
          const forbiddenTokens = tokens.filter(isForbiddenUtilityClass);
          if (forbiddenTokens.length) {
            record(
              file,
              sourceFile,
              node,
              `Conflicting visual utilities: ${forbiddenTokens.join(", ")}.`,
              "warning",
            );
          }
        }
      }
    }

    ts.forEachChild(node, visit);
  }

  visit(sourceFile);
}

const protectedChanges = [];
if (enforceProtectedPaths) {
  for (const file of changedFiles()) {
    if (policy.protectedPaths.some((pattern) => matchesGlob(file, pattern))) {
      protectedChanges.push(file);
    }
  }
}

const effectiveWarnings = strict ? [] : warnings;
const effectiveErrors = strict ? [...problems, ...warnings] : problems;
for (const file of protectedChanges) {
  effectiveErrors.push({
    file,
    line: 1,
    column: 1,
    message: "Protected Monoform design-system path changed without policy approval.",
    rule: "error",
  });
}

const result = {
  ok: effectiveErrors.length === 0,
  filesScanned: filesToScan.length,
  strict,
  errors: effectiveErrors,
  warnings: effectiveWarnings,
};

if (jsonOutput) {
  console.log(JSON.stringify(result, null, 2));
} else {
  if (effectiveErrors.length) {
    console.log(`\nDesign-system errors (${effectiveErrors.length})`);
    for (const item of effectiveErrors) {
      console.log(`  ${item.file}:${item.line}:${item.column} ${item.message}`);
    }
  }
  if (effectiveWarnings.length) {
    console.log(`\nDesign-system warnings (${effectiveWarnings.length})`);
    for (const item of effectiveWarnings) {
      console.log(`  ${item.file}:${item.line}:${item.column} ${item.message}`);
    }
  }
  if (effectiveErrors.length === 0) {
    console.log(
      `Monoform design-system check passed for ${filesToScan.length} source files.`,
    );
  }
}

process.exit(effectiveErrors.length === 0 ? 0 : 1);
