import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseContact } from "./schema.ts";
import { payloadForWebhook, isContactOriginAllowed } from "./submit.server.ts";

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

  it("formats Discord webhook payload with content and embeds", () => {
    const data = {
      name: "Raka",
      contact: "raka@example.com",
      subject: "Tanya Walkthruism",
      category: "proyek" as const,
      project: "walkthruism" as const,
      message: "Halo, ini pesan percobaan.",
    };
    const payload = payloadForWebhook(
      "c_test123",
      data,
      "https://discord.com/api/webhooks/123/token456",
    ) as { content: string; embeds: Array<{ title: string; fields: Array<{ name: string; value: string }> }> };

    assert.ok(payload.content.length > 0, "Discord payload must have non-empty content");
    assert.ok(Array.isArray(payload.embeds), "Discord payload must have embeds array");
    assert.equal(payload.embeds[0].title, "Tanya Walkthruism");
  });

  it("formats Slack webhook payload with text field", () => {
    const data = {
      name: "Raka",
      contact: "raka@example.com",
      subject: "Tanya",
      category: "umum" as const,
      message: "Halo Slack.",
    };
    const payload = payloadForWebhook(
      "c_test456",
      data,
      "https://hooks.slack.com/services/T00/B00/X00",
    ) as { text: string };

    assert.ok(payload.text.includes("Halo Slack"));
  });

  it("formats generic webhook payload with data fields and text compatibility", () => {
    const data = {
      name: "Raka",
      contact: "raka@example.com",
      subject: "Tanya",
      category: "umum" as const,
      message: "Halo Generic.",
    };
    const payload = payloadForWebhook("c_test789", data, "https://api.example.com/webhook") as {
      id: string;
      message: string;
      content: string;
    };

    assert.equal(payload.id, "c_test789");
    assert.equal(payload.message, "Halo Generic.");
    assert.ok(payload.content.includes("Halo Generic."));
  });
});

describe("contact origin protection", () => {
  it("accepts a same-origin HTTPS submission on a configured hostname", () => {
    const request = new Request("https://help.atokata.my.id/api/contact", {
      method: "POST",
      headers: {
        host: "help.atokata.my.id",
        origin: "https://help.atokata.my.id",
      },
    });
    assert.equal(isContactOriginAllowed(request), true);
  });

  it("rejects a different origin, even when both hostnames resemble the site", () => {
    const request = new Request("https://atokata.my.id/api/contact", {
      method: "POST",
      headers: {
        host: "atokata.my.id",
        origin: "https://atokata.my.id.attacker.example",
      },
    });
    assert.equal(isContactOriginAllowed(request), false);
  });

  it("rejects production submissions without an Origin header", () => {
    const request = new Request("https://atokata.my.id/api/contact", {
      method: "POST",
      headers: { host: "atokata.my.id" },
    });
    assert.equal(isContactOriginAllowed(request), false);
  });
});
