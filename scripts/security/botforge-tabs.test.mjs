import assert from "node:assert/strict";
import test from "node:test";
import { getNextBotforgeTab } from "../../src/lib/botforge/tab-navigation.ts";
import {
  BOTFORGE_ADAPTERS,
  createFlowIR,
  createFlowTypeScript,
  simulateFlow,
  validateFlowSketch,
} from "../../src/lib/botforge/flow-compiler.ts";
import {
  createDefaultFlowDraft,
  parseFlowDraft,
  serializeFlowDraft,
} from "../../src/lib/botforge/flow-draft.ts";
import { loadFlowDraft, saveFlowDraft } from "../../src/lib/botforge/flow-draft-storage.ts";
import { decryptFlowShare, encryptFlowShare } from "../../src/lib/botforge/flow-share.ts";

const baseFlow = {
  name: "Support handoff",
  platform: "discord",
  keyword: "!help",
  reply: "Read the support guide.",
};

test("Botforge tab arrows move between tools and wrap at either end", () => {
  assert.equal(getNextBotforgeTab("permissions", "ArrowRight"), "embed");
  assert.equal(getNextBotforgeTab("embed", "ArrowRight"), "permissions");
  assert.equal(getNextBotforgeTab("embed", "ArrowLeft"), "permissions");
  assert.equal(getNextBotforgeTab("permissions", "ArrowLeft"), "embed");
});

test("Home and End select the first and last Botforge tool", () => {
  assert.equal(getNextBotforgeTab("embed", "Home"), "permissions");
  assert.equal(getNextBotforgeTab("permissions", "End"), "embed");
});

test("unrelated keys do not move Botforge tab selection", () => {
  assert.equal(getNextBotforgeTab("permissions", "Tab"), null);
  assert.equal(getNextBotforgeTab("embed", "Escape"), null);
});

test("flow IR is platform-neutral while retaining explicit adapter requirements", () => {
  for (const platform of Object.keys(BOTFORGE_ADAPTERS)) {
    const ir = createFlowIR({ ...baseFlow, platform });
    assert.equal(ir.schemaVersion, "botforge.flow.v2");
    assert.equal(ir.adapter.id, platform);
    assert.equal(ir.adapter.officialApiOnly, true);
    assert.equal(ir.nodes[0].type, "trigger.message.received");
    assert.equal(ir.nodes[2].type, "action.message.send");
    assert.deepEqual(ir.execution.requiredCapabilities, ["message.read", "message.send"]);
    assert.equal(ir.execution.credentialPolicy, "external-runtime-environment");
    assert.equal(ir.nodes.some((node) => node.type.includes("discord.")), false);
  }
});

test("WhatsApp adapter is explicitly the official Cloud API", () => {
  const ir = createFlowIR({ ...baseFlow, platform: "whatsapp-cloud-api" });
  assert.equal(ir.adapter.api, "Meta WhatsApp Cloud API");
  assert.match(ir.adapter.setupNotes[0], /official Cloud API/i);
});

test("the simulator evaluates the same keyword behavior for every supported adapter", () => {
  for (const platform of Object.keys(BOTFORGE_ADAPTERS)) {
    assert.deepEqual(
      simulateFlow({ ...baseFlow, platform }, "Could you show !HELP?"),
      { matched: true, reply: "Read the support guide.", explanation: "keyword-found" },
    );
    assert.equal(simulateFlow({ ...baseFlow, platform }, "hello").matched, false);
  }
});

test("TypeScript export is portable, adapter-aware and contains no credentials", () => {
  const output = createFlowTypeScript({ ...baseFlow, platform: "telegram" });
  assert.match(output, /export type MessagePlatform/);
  assert.match(output, /event\.platform !== "telegram"/);
  assert.match(output, /export async function handleMessage/);
  assert.match(output, /sendMessage\(/);
  assert.doesNotMatch(output, /bot token|access token|password/i);
  assert.doesNotMatch(output, /handleDiscordMessage/);
});

test("unsupported adapters and invalid flow fields are rejected", () => {
  assert.equal(validateFlowSketch({ ...baseFlow, platform: "unknown" }).platform, "unsupported-platform");
  assert.throws(() => createFlowIR({ ...baseFlow, platform: "unknown" }));
  assert.equal(validateFlowSketch({ ...baseFlow, reply: "" }).reply, "required");
});

test("draft persistence writes v2 and round-trips all supported adapters", () => {
  for (const platform of Object.keys(BOTFORGE_ADAPTERS)) {
    const draft = { flow: { ...baseFlow, platform }, sampleMessage: "Need help?" };
    const serialized = serializeFlowDraft(draft);
    assert.equal(JSON.parse(serialized).version, 2);
    assert.deepEqual(parseFlowDraft(serialized), draft);
  }
});

test("legacy v1 drafts restore as Discord without losing user text", () => {
  const legacy = JSON.stringify({
    version: 1,
    flow: { name: "Legacy", keyword: "!hello", reply: "Hi there" },
    sampleMessage: "!hello",
  });
  assert.deepEqual(parseFlowDraft(legacy), {
    flow: { name: "Legacy", platform: "discord", keyword: "!hello", reply: "Hi there" },
    sampleMessage: "!hello",
  });
});

test("malformed and oversized saved drafts are ignored", () => {
  assert.equal(parseFlowDraft("{bad json"), null);
  assert.equal(parseFlowDraft(JSON.stringify({ version: 3 })), null);
  assert.equal(parseFlowDraft(JSON.stringify({
    version: 2,
    flow: { name: "Bad", platform: "custom", keyword: "x", reply: "y" },
    sampleMessage: "z",
  })), null);
  assert.equal(parseFlowDraft("x".repeat(12_289)), null);
  assert.deepEqual(createDefaultFlowDraft().flow, {
    name: "Support handoff",
    platform: "discord",
    keyword: "!help",
    reply: "Hi! Start here: https://help.atokata.my.id",
  });
});

test("encrypted share fragments round-trip without exposing the draft", async () => {
  const draft = { flow: { ...baseFlow, reply: "Confidential but not a credential." }, sampleMessage: "!help" };
  const fragment = await encryptFlowShare(draft);
  assert.match(fragment, /^bfshare=/);
  assert.doesNotMatch(fragment, /Confidential|!help/);
  assert.deepEqual(await decryptFlowShare("#" + fragment), draft);
});

test("tampered, malformed and unrelated fragments are rejected", async () => {
  assert.equal(await decryptFlowShare("#other=data"), null);
  assert.equal(await decryptFlowShare("#bfshare=bad.value.key"), null);
  const fragment = await encryptFlowShare({ flow: baseFlow, sampleMessage: "!help" });
  const [iv, ciphertext, key] = fragment.slice("bfshare=".length).split(".");
  const replacement = ciphertext[0] === "A" ? "B" : "A";
  const tampered = `#bfshare=${iv}.${replacement}${ciphertext.slice(1)}.${key}`;
  assert.equal(await decryptFlowShare(tampered), null);
});

test("storage gracefully degrades when IndexedDB and browser storage are unavailable", async () => {
  assert.deepEqual(await loadFlowDraft(), { raw: null, storage: "unavailable" });
  assert.equal(await saveFlowDraft("bounded-draft"), "unavailable");
});
