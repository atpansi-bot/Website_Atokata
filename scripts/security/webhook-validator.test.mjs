import test from "node:test";
import assert from "node:assert/strict";
import {
  validateSecureWebhookRequest,
  computeHmacSha256,
  safeCompareStrings,
  checkRateLimit,
} from "../../src/lib/security/webhook-validator.server.ts";

const TEST_SECRET = "webhook_super_secret_test_key_999";

test("Webhook Security - Constant time string comparison", () => {
  assert.equal(safeCompareStrings("secret123", "secret123"), true);
  assert.equal(safeCompareStrings("secret123", "wrong"), false);
  assert.equal(safeCompareStrings("secret123", "secret124"), false);
});

test("Webhook Security - Rejects non-POST HTTP methods with 405", async () => {
  const req = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "GET",
  });
  const result = await validateSecureWebhookRequest(req, { secret: TEST_SECRET });
  assert.equal(result.valid, false);
  assert.equal(result.statusCode, 405);
  assert.match(result.error, /Method 'GET' not allowed/);
});

test("Webhook Security - Rejects unauthenticated request with 401", async () => {
  const req = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ data: { games: [] } }),
  });
  const result = await validateSecureWebhookRequest(req, { secret: TEST_SECRET });
  assert.equal(result.valid, false);
  assert.equal(result.statusCode, 401);
  assert.match(result.error, /Unauthorized/);
});

test("Webhook Security - Rejects expired timestamp with 401", async () => {
  const staleTimestamp = new Date(Date.now() - 10 * 60 * 1000).toISOString(); // 10 minutes ago
  const payload = JSON.stringify({ data: { games: [] } });
  const sig = computeHmacSha256(`${staleTimestamp}.${payload}`, TEST_SECRET);

  const req = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Walkthruism-Timestamp": staleTimestamp,
      "X-Walkthruism-Signature": `sha256=${sig}`,
    },
    body: payload,
  });

  const result = await validateSecureWebhookRequest(req, { secret: TEST_SECRET });
  assert.equal(result.valid, false);
  assert.equal(result.statusCode, 401);
  assert.match(result.error, /Expired or invalid timestamp/);
});

test("Webhook Security - Rejects invalid HMAC signature with 401", async () => {
  const freshTimestamp = new Date().toISOString();
  const payload = JSON.stringify({ data: { games: [] } });

  const req = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Walkthruism-Timestamp": freshTimestamp,
      "X-Walkthruism-Signature": "sha256=invalid_tampered_signature_hex",
    },
    body: payload,
  });

  const result = await validateSecureWebhookRequest(req, { secret: TEST_SECRET });
  assert.equal(result.valid, false);
  assert.equal(result.statusCode, 401);
  assert.match(result.error, /Invalid webhook signature/);
});

test("Webhook Security - Accepts valid HMAC SHA-256 signature with fresh timestamp", async () => {
  const freshTimestamp = new Date().toISOString();
  const payload = JSON.stringify({
    timestamp: freshTimestamp,
    data: {
      games: [{ title: "Test Game", slug: "test-game" }],
    },
  });
  const sig = computeHmacSha256(`${freshTimestamp}.${payload}`, TEST_SECRET);

  const req = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Walkthruism-Timestamp": freshTimestamp,
      "X-Walkthruism-Signature": `sha256=${sig}`,
    },
    body: payload,
  });

  const result = await validateSecureWebhookRequest(req, { secret: TEST_SECRET });
  assert.equal(result.valid, true);
  assert.equal(result.statusCode, 200);
  assert.ok(result.payload?.data);
});

test("Webhook Security - Enforces replay attack prevention on identical signature", async () => {
  const freshTimestamp = new Date().toISOString();
  const payload = JSON.stringify({
    nonce: "unique-payload-nonce-" + Math.random(),
    data: { games: [] },
  });
  const sig = computeHmacSha256(`${freshTimestamp}.${payload}`, TEST_SECRET);

  const req1 = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Walkthruism-Timestamp": freshTimestamp,
      "X-Walkthruism-Signature": `sha256=${sig}`,
    },
    body: payload,
  });

  // First request passes
  const res1 = await validateSecureWebhookRequest(req1, { secret: TEST_SECRET });
  assert.equal(res1.valid, true);

  // Second identical request (replayed) MUST be rejected
  const req2 = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Walkthruism-Timestamp": freshTimestamp,
      "X-Walkthruism-Signature": `sha256=${sig}`,
    },
    body: payload,
  });

  const res2 = await validateSecureWebhookRequest(req2, { secret: TEST_SECRET });
  assert.equal(res2.valid, false);
  assert.equal(res2.statusCode, 403);
  assert.match(res2.error, /Replay attack detected/);
});

test("Webhook Security - Rejects malformed JSON with 400", async () => {
  const req = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TEST_SECRET}`,
    },
    body: "{ malformed: json, missing quotes }",
  });

  const result = await validateSecureWebhookRequest(req, { secret: TEST_SECRET });
  assert.equal(result.valid, false);
  assert.equal(result.statusCode, 400);
  assert.match(result.error, /Malformed JSON/);
});

test("Webhook Security - Rejects unexpected payload schema with 400", async () => {
  const req = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TEST_SECRET}`,
    },
    body: JSON.stringify({ randomField: 12345 }), // missing data/games
  });

  const result = await validateSecureWebhookRequest(req, { secret: TEST_SECRET });
  assert.equal(result.valid, false);
  assert.equal(result.statusCode, 400);
  assert.match(result.error, /Unexpected payload/);
});

test("Webhook Security - Rate limiting rejects excessive rapid requests with 429", async () => {
  const clientIp = "192.168.1.99";

  // Simulate 20 rapid requests (the threshold)
  for (let i = 0; i < 20; i++) {
    checkRateLimit(clientIp);
  }

  // 21st request must trigger 429
  const req = new Request("http://localhost/api/walkthruism/sync-sheets", {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${TEST_SECRET}`,
    },
    body: JSON.stringify({ data: { games: [] } }),
  });

  const result = await validateSecureWebhookRequest(req, {
    secret: TEST_SECRET,
    clientIdentifier: clientIp,
  });

  assert.equal(result.valid, false);
  assert.equal(result.statusCode, 429);
  assert.match(result.error, /Rate limit exceeded/);
});
