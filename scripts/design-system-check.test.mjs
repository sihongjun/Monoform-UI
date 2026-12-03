import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import test from "node:test";

const root = process.cwd();
const checker = path.join(root, "scripts/design-system-check.mjs");

test("rejects a component that bypasses Monoform", () => {
  const directory = fs.mkdtempSync(path.join(os.tmpdir(), "monoform-design-"));
  const fixture = path.join(directory, "violation.tsx");
  fs.writeFileSync(
    fixture,
    `import { Button as MuiButton } from "@mui/material";
export function Violation() {
  return (
    <div className="rounded-xl shadow-lg">
      <button style={{ borderRadius: 20 }}>Unsafe</button>
      <MuiButton>Other system</MuiButton>
    </div>
  );
}
`,
  );

  try {
    const result = spawnSync(
      process.execPath,
      [checker, "--strict", "--target", directory],
      { cwd: root, encoding: "utf8" },
    );
    assert.notEqual(result.status, 0);
    assert.match(result.stdout, /Conflicting design-system dependency/);
    assert.match(result.stdout, /Use Button or IconButton/);
    assert.match(result.stdout, /Conflicting visual utilities/);
    assert.match(result.stdout, /Inline visual overrides/);
  } finally {
    fs.rmSync(directory, { recursive: true, force: true });
  }
});
