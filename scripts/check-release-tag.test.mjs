import assert from "node:assert/strict";
import test from "node:test";
import { expectedReleaseTag, validateReleaseTag } from "./check-release-tag.mjs";

test("builds the expected release tag", () => {
  assert.equal(expectedReleaseTag("0.2.0-beta.0"), "v0.2.0-beta.0");
});

test("accepts only a tag matching the package version", () => {
  assert.deepEqual(validateReleaseTag("v0.2.0-beta.0", "0.2.0-beta.0"), []);
  assert.match(
    validateReleaseTag("v0.2.0", "0.2.0-beta.0")[0],
    /does not match package version/,
  );
});
