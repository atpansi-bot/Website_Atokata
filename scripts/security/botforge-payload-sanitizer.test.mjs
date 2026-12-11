import test from "node:test";
import assert from "node:assert/strict";
import { sanitizeWebhookTextPayload } from "../../src/lib/botforge/payload-sanitizer.ts";

test("keeps only supported text fields and normalizes control characters", () => {
  const result = sanitizeWebhookTextPayload({
    content: "  hello\nworld\u0000  ",
    title: " Release note ",
    id: "must-not-pass",
    embeds: [{ description: "not accepted" }],
  });

  assert.deepEqual(result, {
    content: "hello world",
    title: "Release note",
  });
});

test("rejects primitives, arrays, class instances, and empty payloads", () => {
  assert.equal(sanitizeWebhookTextPayload(null), null);
  assert.equal(sanitizeWebhookTextPayload("hello"), null);
  assert.equal(sanitizeWebhookTextPayload(["hello"]), null);
  assert.equal(sanitizeWebhookTextPayload({ content: " \n " }), null);
  class Payload { content = "not a plain object"; }
  assert.equal(sanitizeWebhookTextPayload(new Payload()), null);
});

test("does not invoke accessor properties", () => {
  let invoked = false;
  const input = {};
  Object.defineProperty(input, "content", {
    enumerable: true,
    get() {
      invoked = true;
      return "secret";
    },
  });

  assert.equal(sanitizeWebhookTextPayload(input), null);
  assert.equal(invoked, false);
});

test("enforces the content length limit", () => {
  const result = sanitizeWebhookTextPayload({ content: "x".repeat(2_500) });
  assert.equal(result?.content?.length, 2_000);
});
