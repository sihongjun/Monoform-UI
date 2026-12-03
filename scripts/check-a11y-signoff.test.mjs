import assert from "node:assert/strict";
import test from "node:test";
import { validateA11ySignoff } from "./check-a11y-signoff.mjs";

const pending = {
  status: "pending",
  release: "0.2.0-beta.0",
  voiceOver: {},
  nvda: {},
  checks: {},
};

test("allows a matching prerelease to retain pending manual sign-off", () => {
  assert.deepEqual(validateA11ySignoff(pending, "0.2.0-beta.0"), []);
});

test("rejects pending manual sign-off for a stable release", () => {
  assert.match(
    validateA11ySignoff({ ...pending, release: "1.0.0" }, "1.0.0").join(" "),
    /status must be passed/,
  );
});

test("accepts complete VoiceOver and NVDA evidence", () => {
  const checks = Object.fromEntries(
    [
      "documentationShell",
      "commandPalette",
      "clarificationAndModelSelection",
      "dataGrid",
      "overlaysAndSidebar",
      "streamingAnnouncements",
    ].map((name) => [name, "passed"]),
  );
  assert.deepEqual(
    validateA11ySignoff(
      {
        status: "passed",
        release: "1.0.0",
        voiceOver: {
          tester: "QA",
          browser: "Safari",
          version: "macOS 26",
          result: "passed",
        },
        nvda: {
          tester: "QA",
          browser: "Chrome",
          version: "NVDA 2026.1",
          result: "passed",
        },
        checks,
      },
      "1.0.0",
    ),
    [],
  );
});
