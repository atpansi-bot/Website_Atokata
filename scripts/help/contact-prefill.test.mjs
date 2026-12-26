import assert from "node:assert/strict";
import test from "node:test";
import { parseContactPrefill } from "../../src/lib/contact/prefill.ts";

test("contact prefill accepts supported bounded values", () => {
  assert.deepEqual(
    parseContactPrefill({
      subject: "Help article correction",
      message: "Please review the second paragraph.",
      category: "teknis",
      project: "website",
    }),
    {
      subject: "Help article correction",
      message: "Please review the second paragraph.",
      category: "teknis",
      project: "website",
    },
  );
});

test("contact prefill omits empty and unsupported values", () => {
  assert.deepEqual(
    parseContactPrefill({
      subject: "",
      message: 42,
      category: "unknown",
      project: "not-a-project",
    }),
    {},
  );
});

test("contact prefill bounds untrusted query-string length", () => {
  const parsed = parseContactPrefill({
    subject: "s".repeat(200),
    message: "m".repeat(5000),
    category: "umum",
    project: "",
  });

  assert.equal(parsed.subject?.length, 120);
  assert.equal(parsed.message?.length, 4000);
  assert.equal(parsed.category, "umum");
  assert.equal(parsed.project, undefined);
});
