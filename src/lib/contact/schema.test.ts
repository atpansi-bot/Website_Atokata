import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseContact } from "./schema.ts";

describe("contact validation", () => {
  it("accepts a complete message", () => {
    const result = parseContact({
      name: "Raka",
      contact: "raka@example.com",
      subject: "Tanya Walkthruism",
      category: "proyek",
      project: "walkthruism",
      message: "Halo, saya ingin menanyakan status proyek.",
      company: "",
    });
    assert.equal(result.success, true);
  });

  it("rejects a short message", () => {
    const result = parseContact({
      name: "Raka",
      contact: "raka@example.com",
      subject: "Hi",
      category: "umum",
      message: "halo",
    });
    assert.equal(result.success, false);
  });
});
