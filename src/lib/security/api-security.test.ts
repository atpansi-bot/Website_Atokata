import test from "node:test";
import assert from "node:assert/strict";
import {
  checkApiRateLimit,
  validateApiMethod,
  sanitizeInputString,
  sanitizeApiOutput,
} from "./api-security.server.ts";

test("API Security - Method validation permits allowed methods and blocks others with 405", () => {
  const getReq = new Request("https://example.com/api/test", { method: "GET" });
  assert.equal(validateApiMethod(getReq, ["GET"]), null);

  const postReq = new Request("https://example.com/api/test", { method: "POST" });
  const rejection = validateApiMethod(postReq, ["GET"]);
  assert.notEqual(rejection, null);
  assert.equal(rejection?.status, 405);
});

test("API Security - Rate limiting blocks excessive requests within window", () => {
  const req = new Request("https://example.com/api/test", {
    headers: { "x-forwarded-for": "192.168.1.50" },
  });

  const opts = { maxRequests: 2, windowMs: 10000, namespace: "test-ns" };
  const res1 = checkApiRateLimit(req, opts);
  assert.equal(res1.allowed, true);

  const res2 = checkApiRateLimit(req, opts);
  assert.equal(res2.allowed, true);

  const res3 = checkApiRateLimit(req, opts);
  assert.equal(res3.allowed, false);
  assert.ok((res3.retryAfterSeconds ?? 0) > 0);
});

test("API Security - Injection prevention strips malicious scripts and vectors", () => {
  const input = "<script>alert('xss')</script>Hello World'; DROP TABLE users; --";
  const clean = sanitizeInputString(input);
  assert.equal(clean.includes("<script>"), false);
  assert.equal(clean.includes("DROP TABLE"), false);
  assert.equal(clean.includes("Hello World"), true);
});

test("API Security - Output sanitization strips secrets, tokens, credentials, and paths", () => {
  const payload = {
    ok: true,
    user: "PlayerOne",
    secret: "super-secret-key",
    apiKey: "ak_live_12345678",
    webhookUrl: "https://discord.com/api/webhooks/123",
    internalPath: "/app/applet/server.ts",
    config: {
      password: "admin",
      safeKey: "public-value",
    },
  };

  const clean = sanitizeApiOutput(payload);
  assert.equal(clean.ok, true);
  assert.equal(clean.user, "PlayerOne");
  assert.equal(clean.secret, undefined);
  assert.equal(clean.apiKey, undefined);
  assert.equal(clean.webhookUrl, undefined);
  assert.equal(clean.internalPath, undefined);
  assert.equal(clean.config.password, undefined);
  assert.equal(clean.config.safeKey, "public-value");
});
