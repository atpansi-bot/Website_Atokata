import test from "node:test";
import assert from "node:assert/strict";
import { scrubSecrets, generateBuildObservabilityReport } from "./build-logger.mjs";

test("Build Observability - scrubSecrets redacts tokens, webhook secrets, and credentials", () => {
  const dirty = [
    "Building with Bearer ",
    "eyJhbGciOiJIUzI1Ni...",
    " and client_secret=",
    "'secret_",
    "12345678'",
    " and whsec_",
    "abcdef987654",
  ].join("");
  const clean = scrubSecrets(dirty);

  assert.equal(clean.includes("eyJhbGciOiJIUzI1Ni"), false);
  assert.equal(clean.includes("secret_12345678"), false);
  assert.equal(clean.includes("whsec_abcdef987654"), false);
  assert.equal(clean.includes("[REDACTED_SECRET]"), true);
});

test("Build Observability - generateBuildObservabilityReport returns dataset metrics and counts", async () => {
  const report = await generateBuildObservabilityReport({
    startTime: Date.now() - 1500,
    validationSuccess: true,
  });

  assert.ok(report.datasets.length >= 5);
  assert.equal(report.validationSuccess, true);
  assert.ok(report.durationMs >= 1000);
  assert.equal(report.failureReason, null);
  assert.ok(typeof report.generatedPageCount === "number");
  assert.ok(typeof report.searchIndexBytes === "number");
});
