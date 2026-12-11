import test from "node:test";
import { readFile } from "node:fs/promises";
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


test("Vercel edge headers cover static and rewritten pages across every hostname", async () => {
  const config = JSON.parse(
    await readFile(new URL("../../vercel.json", import.meta.url), "utf8"),
  );
  const rule = config.headers.find((item) => item.source === "/(.*)");
  assert.ok(rule, "a catch-all Vercel header rule must exist");
  const values = new Map(rule.headers.map((item) => [item.key.toLowerCase(), item.value]));

  assert.match(values.get("strict-transport-security") ?? "", /max-age=31536000/);
  assert.match(values.get("content-security-policy") ?? "", /default-src 'self'/);
  assert.match(values.get("content-security-policy") ?? "", /frame-ancestors 'none'/);
  assert.equal(values.get("x-content-type-options"), "nosniff");
  assert.equal(values.get("x-frame-options"), "DENY");
  assert.equal(values.get("referrer-policy"), "strict-origin-when-cross-origin");
  assert.ok(values.has("permissions-policy"));
});


test("Vercel edge policy stays identical to the application security middleware", async () => {
  const config = JSON.parse(
    await readFile(new URL("../../vercel.json", import.meta.url), "utf8"),
  );
  const rule = config.headers.find((item) => item.source === "/(.*)");
  assert.ok(rule, "a catch-all Vercel header rule must exist");
  const edgeHeaders = new Map(rule.headers.map((item) => [item.key.toLowerCase(), item.value]));
  const appResponse = await securityMiddleware(event, async () => new Response("ok"));

  for (const name of [
    "Strict-Transport-Security",
    "Content-Security-Policy",
    "X-Content-Type-Options",
    "X-Frame-Options",
    "Referrer-Policy",
    "Permissions-Policy",
    "X-DNS-Prefetch-Control",
    "Cross-Origin-Opener-Policy",
  ]) {
    assert.equal(
      edgeHeaders.get(name.toLowerCase()),
      appResponse.headers.get(name),
      `${name} must match between Vercel static responses and application responses`,
    );
  }
});
