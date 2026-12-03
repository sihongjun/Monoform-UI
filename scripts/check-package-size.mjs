#!/usr/bin/env node

import fs from "node:fs";
import path from "node:path";
import { gzipSync } from "node:zlib";

const root = process.cwd();
const budgetPath = path.resolve(
  root,
  process.argv[2] ?? "packages/react/package-size.budget.json",
);
const packageRoot = path.dirname(budgetPath);
const { budgets } = JSON.parse(fs.readFileSync(budgetPath, "utf8"));
const failures = [];
const results = [];

for (const [relativePath, limitKiB] of Object.entries(budgets)) {
  const filePath = path.join(packageRoot, relativePath);
  if (!fs.existsSync(filePath)) {
    failures.push(`${relativePath}: missing build artifact`);
    continue;
  }

  const gzipKiB = gzipSync(fs.readFileSync(filePath)).length / 1024;
  results.push({
    file: relativePath,
    gzipKiB,
    limitKiB: Number(limitKiB),
  });
  if (gzipKiB > Number(limitKiB)) {
    failures.push(
      `${relativePath}: ${gzipKiB.toFixed(1)} KiB gzip exceeds ${Number(limitKiB).toFixed(1)} KiB`,
    );
  }
}

for (const result of results) {
  console.log(
    `${result.file.padEnd(24)} ${result.gzipKiB.toFixed(1).padStart(5)} KiB gzip / ${result.limitKiB.toFixed(1)} KiB`,
  );
}

if (failures.length) {
  console.error("\nPackage size budget failures:");
  for (const failure of failures) console.error(`- ${failure}`);
  process.exit(1);
}

console.log("\nPackage size budgets passed.");
