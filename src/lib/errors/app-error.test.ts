import test from "node:test";
import assert from "node:assert/strict";
import {
  AppError,
  EntityNotFoundError,
  DataUnavailableError,
  InvalidQueryError,
  InvalidFilterError,
  CalculationError,
  SourceUnavailableError,
  BuildValidationFailureError,
  scrubSensitiveDetails,
  sanitizeErrorForUser,
} from "./app-error.ts";

test("Error Handling - scrubs stack traces, file paths, tokens, and headers", () => {
  const dirty = `Error at Object.fetch (/app/applet/server/db.ts:45:12) with token Bearer secret_123 and Authorization: Basic dXNlcjpwYXNz`;
  const clean = scrubSensitiveDetails(dirty);

  assert.equal(clean.includes("/app/applet/server"), false);
  assert.equal(clean.includes("Bearer secret_123"), false);
  assert.equal(clean.includes("Basic dXNlcjpwYXNz"), false);
  assert.equal(clean.includes("at Object.fetch"), false);
});

test("Error Handling - EntityNotFoundError maps cleanly to 404 user error", () => {
  const err = new EntityNotFoundError("Game", "super-mario");
  const userErr = sanitizeErrorForUser(err);

  assert.equal(userErr.code, "ENTITY_NOT_FOUND");
  assert.equal(userErr.statusCode, 404);
  assert.equal(userErr.title, "Entitas Tidak Ditemukan");
  assert.equal(userErr.message.includes("super-mario"), true);
});

test("Error Handling - All standard codes produce sanitized friendly errors", () => {
  const errs: [AppError, string, number][] = [
    [new DataUnavailableError(), "DATA_UNAVAILABLE", 503],
    [new InvalidQueryError(), "INVALID_QUERY", 400],
    [new InvalidFilterError(), "INVALID_FILTER", 400],
    [new CalculationError(), "CALCULATION_ERROR", 422],
    [new SourceUnavailableError(), "SOURCE_UNAVAILABLE", 503],
    [new BuildValidationFailureError(), "BUILD_VALIDATION_FAILURE", 500],
  ];

  for (const [err, expectedCode, expectedStatus] of errs) {
    const res = sanitizeErrorForUser(err);
    assert.equal(res.code, expectedCode);
    assert.equal(res.statusCode, expectedStatus);
    assert.ok(res.title.length > 0);
    assert.ok(res.message.length > 0);
    assert.ok(res.actionText);
  }
});

test("Error Handling - Unknown runtime exception never reveals internal details", () => {
  const internalErr = new TypeError("Cannot read property 'secret_key' of undefined at /home/user/project/index.ts:10:5");
  const res = sanitizeErrorForUser(internalErr);

  assert.equal(res.code, "INTERNAL_SERVER_ERROR");
  assert.equal(res.statusCode, 500);
  assert.equal(res.message.includes("/home/user"), false);
  assert.equal(res.message.includes("secret_key"), false);
});
