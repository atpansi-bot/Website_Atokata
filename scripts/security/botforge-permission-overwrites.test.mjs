import assert from "node:assert/strict";
import test from "node:test";
import {
  calculateChannelPermissions,
  maskFromPermissionIds,
  overwriteFromStates,
} from "../../src/lib/botforge/permission-calculator.ts";

const VIEW_CHANNEL = 1n << 10n;
const SEND_MESSAGES = 1n << 11n;
const READ_HISTORY = 1n << 16n;
const ADMINISTRATOR = 1n << 3n;
const MASK = VIEW_CHANNEL | SEND_MESSAGES | READ_HISTORY | ADMINISTRATOR;

test("applies @everyone deny then allow over the combined guild base", () => {
  const result = calculateChannelPermissions({
    basePermissions: VIEW_CHANNEL | SEND_MESSAGES,
    everyone: { deny: VIEW_CHANNEL, allow: READ_HISTORY },
    modeledPermissionsMask: MASK,
  });

  assert.equal(result.afterEveryone, SEND_MESSAGES | READ_HISTORY);
  assert.equal(result.effectivePermissions, SEND_MESSAGES | READ_HISTORY);
  assert.equal(result.administratorBypass, false);
});

test("aggregates role denies first and role allows second", () => {
  const result = calculateChannelPermissions({
    basePermissions: VIEW_CHANNEL | SEND_MESSAGES,
    roleOverwrites: {
      deny: SEND_MESSAGES | VIEW_CHANNEL,
      allow: VIEW_CHANNEL | READ_HISTORY,
    },
    modeledPermissionsMask: MASK,
  });

  assert.equal(result.afterRoles, VIEW_CHANNEL | READ_HISTORY);
  assert.equal(result.effectivePermissions, VIEW_CHANNEL | READ_HISTORY);
});

test("member-specific allow and deny are applied after role overwrites", () => {
  const result = calculateChannelPermissions({
    basePermissions: VIEW_CHANNEL | SEND_MESSAGES,
    roleOverwrites: { deny: SEND_MESSAGES, allow: READ_HISTORY },
    member: { deny: READ_HISTORY, allow: SEND_MESSAGES },
    modeledPermissionsMask: MASK,
  });

  assert.equal(result.afterRoles, VIEW_CHANNEL | READ_HISTORY);
  assert.equal(result.effectivePermissions, VIEW_CHANNEL | SEND_MESSAGES);
});

test("Administrator bypasses all channel overwrites", () => {
  const result = calculateChannelPermissions({
    basePermissions: ADMINISTRATOR,
    everyone: { deny: VIEW_CHANNEL | SEND_MESSAGES, allow: 0n },
    roleOverwrites: { deny: READ_HISTORY, allow: 0n },
    member: { deny: VIEW_CHANNEL, allow: 0n },
    modeledPermissionsMask: MASK,
  });

  assert.equal(result.administratorBypass, true);
  assert.equal(result.effectivePermissions, MASK);
  assert.equal(result.afterEveryone, MASK);
  assert.equal(result.afterRoles, MASK);
});

test("unknown decoded base bits are preserved by the overwrite calculation", () => {
  const futureBit = 1n << 55n;
  const result = calculateChannelPermissions({
    basePermissions: VIEW_CHANNEL | futureBit,
    everyone: { deny: VIEW_CHANNEL, allow: 0n },
    modeledPermissionsMask: MASK,
  });

  assert.equal(result.unknownBaseBits, futureBit);
  assert.equal(result.effectivePermissions, futureBit);
});

test("builds BigInt masks from selected known permission ids", () => {
  const definitions = [
    { id: "view", value: VIEW_CHANNEL },
    { id: "send", value: SEND_MESSAGES },
    { id: "history", value: READ_HISTORY },
  ];
  assert.equal(maskFromPermissionIds(["view", "history"], definitions), VIEW_CHANNEL | READ_HISTORY);
});

test("maps tri-state permission overrides to allow and deny masks", () => {
  const definitions = [
    { id: "view", value: VIEW_CHANNEL },
    { id: "send", value: SEND_MESSAGES },
    { id: "history", value: READ_HISTORY },
  ];
  const overwrite = overwriteFromStates(
    { view: "allow", send: "deny", history: "inherit" },
    definitions,
  );
  assert.deepEqual(overwrite, { allow: VIEW_CHANNEL, deny: SEND_MESSAGES });
});


const TEXT_RULES = {
  channelKind: "text",
  channelPermissionMask: VIEW_CHANNEL | SEND_MESSAGES | READ_HISTORY | (1n << 12n) | (1n << 14n) | (1n << 15n) | (1n << 17n),
  viewChannelBit: VIEW_CHANNEL,
  sendMessagesBit: SEND_MESSAGES,
  sendMessagesDependentMask: (1n << 12n) | (1n << 14n) | (1n << 15n) | (1n << 17n),
  connectBit: 1n << 20n,
  connectDependentMask: 1n << 4n,
};

test("denying View Channel implicitly masks all other channel permissions of that channel type", () => {
  const result = calculateChannelPermissions({
    basePermissions: VIEW_CHANNEL | SEND_MESSAGES | READ_HISTORY,
    everyone: { deny: VIEW_CHANNEL, allow: 0n },
    modeledPermissionsMask: MASK,
    implicitRules: TEXT_RULES,
  });
  assert.equal(result.implicitDeniedBits, TEXT_RULES.channelPermissionMask & ~VIEW_CHANNEL);
  assert.equal(result.effectivePermissions & VIEW_CHANNEL, 0n);
  assert.equal(result.effectivePermissions & SEND_MESSAGES, 0n);
  assert.equal(result.effectivePermissions & READ_HISTORY, 0n);
});

test("text channel without Send Messages masks TTS, embeds, attachments and mention-everyone", () => {
  const dependent = TEXT_RULES.sendMessagesDependentMask;
  const result = calculateChannelPermissions({
    basePermissions: VIEW_CHANNEL | dependent | READ_HISTORY,
    everyone: { deny: SEND_MESSAGES, allow: 0n },
    modeledPermissionsMask: MASK | dependent,
    implicitRules: TEXT_RULES,
  });
  assert.equal(result.implicitDeniedBits, dependent);
  assert.equal(result.effectivePermissions & dependent, 0n);
  assert.equal(result.effectivePermissions & READ_HISTORY, READ_HISTORY);
});

test("voice and stage channel without Connect implicitly masks Manage Channels", () => {
  const voiceRules = {
    ...TEXT_RULES,
    channelKind: "voice",
    connectDependentMask: 1n << 4n,
  };
  for (const channelKind of ["voice", "stage"]) {
    const result = calculateChannelPermissions({
      basePermissions: VIEW_CHANNEL | (1n << 4n) | (1n << 48n),
      modeledPermissionsMask: MASK | (1n << 4n) | (1n << 48n),
      implicitRules: { ...voiceRules, channelKind },
    });
    assert.equal(result.implicitDeniedBits, 1n << 4n);
    assert.equal(result.effectivePermissions & (1n << 4n), 0n);
    assert.equal(result.effectivePermissions & (1n << 48n), 1n << 48n);
  }
});

test("Administrator bypass skips implicit permission masking", () => {
  const result = calculateChannelPermissions({
    basePermissions: ADMINISTRATOR,
    modeledPermissionsMask: MASK,
    implicitRules: TEXT_RULES,
  });
  assert.equal(result.implicitDeniedBits, 0n);
  assert.equal(result.administratorBypass, true);
});
