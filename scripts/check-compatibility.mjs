#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const read = (file) => fs.readFileSync(path.join(root, file), "utf8");
const reactPackage = JSON.parse(read("packages/react/package.json"));
const rootPackage = JSON.parse(read("package.json"));
const playwright = read("playwright.config.ts");
const workflow = read(".github/workflows/quality.yml");
const failures = [];

function check(label, condition) {
  if (!condition) failures.push(label);
}

check(
  "React peer range must include 18.2 and 19",
  reactPackage.peerDependencies.react === "^18.2.0 || ^19.0.0",
);
check(
  "React DOM peer range must include 18.2 and 19",
  reactPackage.peerDependencies["react-dom"] === "^18.2.0 || ^19.0.0",
);
check(
  "Package must publish ESM, CommonJS and declaration entrypoints",
  Boolean(reactPackage.module && reactPackage.main && reactPackage.types),
);
check(
  "CI must test React 18.2",
  workflow.includes("react-18:") &&
    workflow.includes("react@18.2.0") &&
    workflow.includes("react-dom@18.2.0"),
);
check(
  "CI must install Chromium, Firefox and WebKit",
  workflow.includes("playwright install --with-deps chromium firefox webkit"),
);
check("CI must use Node 22", workflow.includes("node-version: 22"));
check(
  "Playwright must define desktop Chromium, Firefox, WebKit and mobile Chromium",
  ["chromium", "firefox", "webkit", "mobile-chromium"].every((name) =>
    playwright.includes(`name: "${name}"`),
  ),
);
check(
  "Workspace must expose typecheck, build, test:e2e and verify:package",
  ["typecheck", "build", "test:e2e", "verify:package"].every(
    (name) => rootPackage.scripts[name],
  ),
);

console.log("Monoform compatibility matrix");
console.log("React            18.2, 19");
console.log("Module formats   ESM, CommonJS, TypeScript declarations");
console.log("Node CI          22");
console.log("Browsers         Chromium, Firefox, WebKit, mobile Chromium");
console.log("Themes           light, dark");
console.log("Density          comfortable, compact");

if (failures.length) {
  console.error("\nCompatibility check failures:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("\nCompatibility matrix passed.");
