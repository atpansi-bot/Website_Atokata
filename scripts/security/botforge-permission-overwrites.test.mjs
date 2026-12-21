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
