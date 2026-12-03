#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { createRequire } from "node:module";

const BANNED_ELEMENTS = new Map([
  ["button", "Use Button or IconButton."],
  [
    "input",
    "Use Input, SearchInput, PasswordInput, NumberInput, Checkbox, RadioGroup, Switch, or FileInput.",
  ],
  ["select", "Use Select, Combobox, MultiSelect, Autocomplete, or TreeSelect."],
  ["textarea", "Use Textarea or AgentInput."],
  ["dialog", "Use Dialog, AlertDialog, or Drawer."],
]);

const WARNING_ELEMENTS = new Map([
  ["table", "Prefer Table or DataGrid for product data."],
  [
    "nav",
    "Prefer AppShell, PrimaryNavigation, NavMenu or Breadcrumb navigation contracts.",
  ],
  ["aside", "Prefer the Monoform AppShell and Sidebar composition."],
]);

const DEPRECATED_PRESETS = new Set([
  "blueprint",
  "aura",
  "signal",
  "etched",
  "spotlight",
  "matrix",
  "orbital-field",
  "monolith-field",
  "signal-lattice",
  "optical-fog",
]);

const IGNORED_DIRECTORIES = new Set([
  ".git",
  ".next",
  ".output",
  ".turbo",
  "build",
  "coverage",
  "dist",
  "node_modules",
  "outputs",
  "storybook-static",
  "work",
]);

const target = path.resolve(process.argv[2] ?? process.cwd());

if (!fs.existsSync(target)) {
  console.error(`Target does not exist: ${target}`);
  process.exit(2);
}

function collectSourceFiles(root) {
  const files = [];
  const stack = [root];

  while (stack.length > 0) {
    const current = stack.pop();
    for (const entry of fs.readdirSync(current, { withFileTypes: true })) {
      if (entry.isDirectory()) {
        if (!IGNORED_DIRECTORIES.has(entry.name)) {
          stack.push(path.join(current, entry.name));
        }
        continue;
      }

      if (!entry.isFile()) continue;
      if (!/\.(tsx|jsx)$/.test(entry.name)) continue;
      if (/\.(test|spec|stories)\.(tsx|jsx)$/.test(entry.name)) continue;
      files.push(path.join(current, entry.name));
    }
  }

  return files.sort();
}

let ts;
try {
  const targetRequire = createRequire(path.join(target, "package.json"));
  ts = targetRequire("typescript");
} catch {
  console.error(
    "TypeScript is required to run this check. Run it from a project with `typescript` installed.",
  );
  process.exit(2);
}

const sourceFiles = collectSourceFiles(target);
const problems = [];
const warnings = [];

for (const file of sourceFiles) {
  const sourceText = fs.readFileSync(file, "utf8");
  const sourceFile = ts.createSourceFile(
    file,
    sourceText,
    ts.ScriptTarget.Latest,
    true,
    file.endsWith(".tsx") ? ts.ScriptKind.TSX : ts.ScriptKind.JSX,
  );

  function report(node, message, severity) {
    const position = sourceFile.getLineAndCharacterOfPosition(node.getStart(sourceFile));
    const record = {
      file: path.relative(process.cwd(), file),
      line: position.line + 1,
      column: position.character + 1,
      message,
    };
    (severity === "error" ? problems : warnings).push(record);
  }

  function visit(node) {
    if (ts.isJsxOpeningElement(node) || ts.isJsxSelfClosingElement(node)) {
      const tagName = ts.isIdentifier(node.tagName) ? node.tagName.text : null;
      if (tagName) {
        const nodeStart = node.getStart(sourceFile);
        const lineStart = sourceText.lastIndexOf("\n", nodeStart - 1) + 1;
        const previousLineStart =
          lineStart > 0 ? sourceText.lastIndexOf("\n", lineStart - 2) + 1 : lineStart;
        const contextStart = Math.min(node.getFullStart(), previousLineStart);
        const leadingText = sourceText.slice(contextStart, nodeStart);
        const hasException = leadingText.includes("component-exception:");

        if (!hasException && BANNED_ELEMENTS.has(tagName)) {
          report(
            node,
            `<${tagName}> bypasses Monoform UI. ${BANNED_ELEMENTS.get(tagName)}`,
            "error",
          );
        }

        if (!hasException && WARNING_ELEMENTS.has(tagName)) {
          report(
            node,
            `<${tagName}> may bypass Monoform UI. ${WARNING_ELEMENTS.get(tagName)}`,
            "warning",
          );
        }

        for (const attribute of node.attributes.properties) {
          if (!ts.isJsxAttribute(attribute)) continue;

          const attributeName = attribute.name.getText(sourceFile);
          const attributeText = attribute.getText(sourceFile);
          if (attributeName === "preset") {
            const match = attributeText.match(/preset\s*=\s*["']([^"']+)["']/);
            if (match && DEPRECATED_PRESETS.has(match[1])) {
              report(
                node,
                `Deprecated Monoform preset "${match[1]}". Use the current Ambient Material presets and read visual-language.md.`,
                "warning",
              );
            }
          }

          if (
            attributeName === "style" &&
            /linear-gradient|radial-gradient|backdropFilter|backdrop-filter|boxShadow|box-shadow|borderRadius|border-radius|border(?:Color|Style|Width)?\s*:|outline\s*:/.test(
              attributeText,
            )
          ) {
            report(
              node,
              "Inline visual styling may bypass Monoform surfaces. Use Backdrop, Surface, Card and current semantic tokens.",
              "warning",
            );
          }

          if (
            attributeName === "className" &&
            /bg-gradient|backdrop-blur|shadow-(sm|md|lg|xl|2xl)|rounded-(lg|xl|2xl|3xl)|border(?:-|\s|$)|ring-|outline-|from-(purple|violet)|to-(purple|violet)/.test(
              attributeText,
            )
          ) {
            report(
              node,
              "Visual utilities may conflict with Monoform's surface ownership. Card and Surface own their border, radius, ring and shadow treatment.",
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

function printRecords(records, label) {
  if (records.length === 0) return;
  console.log(`\n${label} (${records.length})`);
  for (const record of records) {
    console.log(`  ${record.file}:${record.line}:${record.column} ${record.message}`);
  }
}

printRecords(problems, "Component usage errors");
printRecords(warnings, "Component usage warnings");

if (problems.length === 0) {
  console.log(
    `Monoform component usage check passed for ${sourceFiles.length} JSX source files.`,
  );
  process.exit(0);
}

console.log(
  "\nUse Monoform UI components, or add `// component-exception: <reason>` above a justified native element.",
);
process.exit(1);
