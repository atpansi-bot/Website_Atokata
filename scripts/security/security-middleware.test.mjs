import test from "node:test";
import assert from "node:assert/strict";
import securityMiddleware from "../../server/middleware/security.ts";

const event = {
  url: new URL("https://atokata.my.id/"),
  req: { method: "GET", headers: new Headers() },
};

test("adds the baseline security headers to response objects", async () => {
  const result = await securityMiddleware(event, async () => new Response("ok"));
  assert.ok(result instanceof Response);
  assert.equal(result.headers.get("X-Content-Type-Options"), "nosniff");
  assert.equal(result.headers.get("X-Frame-Options"), "DENY");
  assert.equal(result.headers.get("Referrer-Policy"), "strict-origin-when-cross-origin");
  assert.match(result.headers.get("Strict-Transport-Security") ?? "", /max-age=31536000/);
  const csp = result.headers.get("Content-Security-Policy") ?? "";
  assert.match(csp, /frame-ancestors 'none'/);
  assert.match(csp, /upgrade-insecure-requests/);
});

test("preserves an explicitly configured Content-Security-Policy", async () => {
  const result = await securityMiddleware(event, async () => new Response("ok", {
    headers: { "Content-Security-Policy": "default-src 'none'" },
  }));
  assert.equal(result.headers.get("Content-Security-Policy"), "default-src 'none'");
});

test("does not modify non-Response return values", async () => {
  const value = { rendered: true };
  const result = await securityMiddleware(event, async () => value);
  assert.equal(result, value);
});
