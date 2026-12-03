#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const root = process.cwd();
const packageRoot = path.join(root, "packages/react");
const dist = path.join(packageRoot, "dist");
const budget = JSON.parse(
  fs.readFileSync(path.join(packageRoot, "startup.budget.json"), "utf8"),
).budgets;

function collectJsGraph(entry) {
  const visited = new Set();
  const queue = [path.join(dist, entry)];

  while (queue.length) {
    const file = queue.pop();
    if (!file || visited.has(file) || !fs.existsSync(file)) continue;
    visited.add(file);
    const source = fs.readFileSync(file, "utf8");
    for (const match of source.matchAll(/(?:from\s*|import\s*\()["']([^"']+)["']/g)) {
      const specifier = match[1];
      if (specifier.startsWith(".") && specifier.endsWith(".js")) {
        queue.push(path.resolve(path.dirname(file), specifier));
      }
    }
  }

  return [...visited].sort();
}

const gzipKiB = (file) => gzipSync(fs.readFileSync(file)).length / 1024;
const failures = [];

for (const [name, config] of Object.entries(budget)) {
  const files = collectJsGraph(config.entry);
  const jsGzipKiB = files.reduce((total, file) => total + gzipKiB(file), 0);
  const cssGzipKiB = config.css.reduce(
    (total, file) => total + gzipKiB(path.join(dist, file)),
    0,
  );
  const totalGzipKiB = jsGzipKiB + cssGzipKiB;

  console.log(
    `${name.padEnd(8)} JS ${jsGzipKiB.toFixed(1).padStart(5)} KiB · CSS ${cssGzipKiB
      .toFixed(1)
      .padStart(
        5,
      )} KiB · total ${totalGzipKiB.toFixed(1).padStart(5)} KiB · ${files.length} chunks`,
  );

  if (jsGzipKiB > config.maxJsGzipKiB) {
    failures.push(`${name}: JS ${jsGzipKiB.toFixed(1)} > ${config.maxJsGzipKiB} KiB`);
  }
  if (cssGzipKiB > config.maxCssGzipKiB) {
    failures.push(`${name}: CSS ${cssGzipKiB.toFixed(1)} > ${config.maxCssGzipKiB} KiB`);
  }
  if (totalGzipKiB > config.maxTotalGzipKiB) {
    failures.push(
      `${name}: total ${totalGzipKiB.toFixed(1)} > ${config.maxTotalGzipKiB} KiB`,
    );
  }
}

if (failures.length) {
  console.error("\nStartup budget failures:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("\nStartup budgets passed.");
