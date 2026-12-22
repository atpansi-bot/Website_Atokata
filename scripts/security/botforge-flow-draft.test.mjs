import assert from "node:assert/strict";
import test from "node:test";
import {
  BOTFORGE_FLOW_DRAFT_KEY,
  createDefaultFlowDraft,
  parseFlowDraft,
  serializeFlowDraft,
} from "../../src/lib/botforge/flow-draft.ts";

test("uses a namespaced, versioned local-storage key and stable example values", () => {
  assert.equal(BOTFORGE_FLOW_DRAFT_KEY, "botforge.flow-sketcher.v1");
  assert.deepEqual(createDefaultFlowDraft(), {
    flow: {
      name: "Support handoff",
      platform: "discord",
      keyword: "!help",
      reply: "Hi! Start here: https://help.atokata.my.id",
    },
    sampleMessage: "Could someone point me to !HELP?",
  });
});

test("round-trips a valid flow and test message without adding unknown fields", () => {
  const draft = {
    flow: {
      name: "Community support",
      platform: "discord",
      keyword: "!support",
      reply: "Open the help centre.",
    },
    sampleMessage: "Please use !SUPPORT in this channel.",
  };
  const serialized = serializeFlowDraft(draft);

  assert.deepEqual(JSON.parse(serialized), {
    version: 2,
    ...draft,
  });
  assert.deepEqual(parseFlowDraft(serialized), draft);
});

test("preserves incomplete drafts while the user is editing", () => {
  const draft = {
    flow: { name: "", platform: "discord", keyword: "!help", reply: "" },
    sampleMessage: "",
  };
  assert.deepEqual(parseFlowDraft(serializeFlowDraft(draft)), draft);
});

test("migrates existing v1 drafts without a platform field to Discord", () => {
  const legacy = {
    version: 1,
    flow: { name: "Legacy support", keyword: "!help", reply: "Read the guide." },
    sampleMessage: "!HELP",
  };

  assert.deepEqual(parseFlowDraft(JSON.stringify(legacy)), {
    flow: { ...legacy.flow, platform: "discord" },
    sampleMessage: legacy.sampleMessage,
  });
});

test("serializes legacy in-memory drafts as v2 without losing unfinished text", () => {
  const legacy = {
    flow: { name: "Legacy", keyword: "!help", reply: "" },
    sampleMessage: "",
  };
  const serialized = JSON.parse(serializeFlowDraft(legacy));
  assert.equal(serialized.version, 2);
  assert.equal(serialized.flow.platform, "discord");
  assert.equal(serialized.flow.reply, "");
  assert.equal(serialized.sampleMessage, "");
});

test("ignores absent, malformed, and unsupported draft versions", () => {
  assert.equal(parseFlowDraft(null), null);
  assert.equal(parseFlowDraft(""), null);
  assert.equal(parseFlowDraft("{not json"), null);
  assert.equal(parseFlowDraft(JSON.stringify({ version: 2 })), null);
  assert.equal(parseFlowDraft(JSON.stringify({ version: 1, flow: [] })), null);
});

test("rejects oversized persisted fields without discarding valid drafts", () => {
  const valid = createDefaultFlowDraft();
  assert.equal(
    parseFlowDraft(JSON.stringify({ version: 1, ...valid, flow: { ...valid.flow, keyword: "k".repeat(81) } })),
    null,
  );
  assert.equal(
    parseFlowDraft(JSON.stringify({ version: 1, ...valid, sampleMessage: "x".repeat(2_001) })),
    null,
  );
  assert.throws(
    () => serializeFlowDraft({ ...valid, flow: { ...valid.flow, reply: "r".repeat(2_001) } }),
    /oversized BotForge flow draft/i,
  );
});

test("ignores unexpectedly large persisted values before parsing", () => {
  assert.equal(parseFlowDraft(" ".repeat(12_289)), null);
});
