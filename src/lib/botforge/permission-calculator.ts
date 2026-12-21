export type PermissionOverwrite = {
  allow: bigint;
  deny: bigint;
};

export type DiscordChannelKind = "text" | "voice" | "stage";

export type ChannelImplicitRules = {
  channelKind: DiscordChannelKind;
  channelPermissionMask: bigint;
  viewChannelBit: bigint;
  sendMessagesBit: bigint;
  sendMessagesDependentMask: bigint;
  connectBit: bigint;
  /** Only the documented CONNECT → MANAGE_CHANNELS implicit dependency. */
  connectDependentMask: bigint;
};

export type ChannelPermissionInput = {
  /** Guild permissions already OR-combined from @everyone and assigned roles. */
  basePermissions: bigint;
  everyone?: PermissionOverwrite;
  /** Aggregate bitfields from every non-@everyone role assigned to the member. */
  roleOverwrites?: PermissionOverwrite;
  member?: PermissionOverwrite;
  /** Mask of permission flags understood by this calculator. */
  modeledPermissionsMask: bigint;
  administratorBit?: bigint;
  /** Optional type-aware Discord implicit permission rules. */
  implicitRules?: ChannelImplicitRules;
};

export type ChannelPermissionResult = {
  basePermissions: bigint;
  afterEveryone: bigint;
  afterRoles: bigint;
  effectivePermissions: bigint;
  implicitDeniedBits: bigint;
  administratorBypass: boolean;
  unknownBaseBits: bigint;
};

/**
 * Apply Discord's channel overwrite sequence using BigInt bitfields:
 * @everyone deny → @everyone allow → combined role deny → combined role allow
 * → member deny → member allow.
 *
 * The role allow and deny masks are aggregated separately before applying,
 * matching Discord's rule that all role denies are applied before all role allows.
 * Optional implicit rules then mask permissions whose parent action is unavailable.
 */
export function calculateChannelPermissions(
  input: ChannelPermissionInput,
): ChannelPermissionResult {
  const {
    basePermissions,
    everyone = { allow: 0n, deny: 0n },
    roleOverwrites = { allow: 0n, deny: 0n },
    member = { allow: 0n, deny: 0n },
    modeledPermissionsMask,
    administratorBit = 1n << 3n,
    implicitRules,
  } = input;

  const unknownBaseBits = basePermissions & ~modeledPermissionsMask;
  const administratorBypass = (basePermissions & administratorBit) === administratorBit;

  if (administratorBypass) {
    const allModeled = modeledPermissionsMask | unknownBaseBits;
    return {
      basePermissions,
      afterEveryone: allModeled,
      afterRoles: allModeled,
      effectivePermissions: allModeled,
      implicitDeniedBits: 0n,
      administratorBypass: true,
      unknownBaseBits,
    };
  }

  let permissions = basePermissions;
  permissions &= ~everyone.deny;
  permissions |= everyone.allow;
  const afterEveryone = permissions;

  permissions &= ~roleOverwrites.deny;
  permissions |= roleOverwrites.allow;
  const afterRoles = permissions;

  permissions &= ~member.deny;
  permissions |= member.allow;

  let implicitDeniedBits = 0n;
  if (implicitRules) {
    const canViewChannel = (permissions & implicitRules.viewChannelBit) === implicitRules.viewChannelBit;
    if (!canViewChannel) {
      implicitDeniedBits |= implicitRules.channelPermissionMask & ~implicitRules.viewChannelBit;
    } else if (
      implicitRules.channelKind === "text" &&
      (permissions & implicitRules.sendMessagesBit) !== implicitRules.sendMessagesBit
    ) {
      implicitDeniedBits |= implicitRules.sendMessagesDependentMask;
    }

    if (
      (implicitRules.channelKind === "voice" || implicitRules.channelKind === "stage") &&
      (permissions & implicitRules.connectBit) !== implicitRules.connectBit
    ) {
      implicitDeniedBits |= implicitRules.connectDependentMask;
    }
  }

  permissions &= ~implicitDeniedBits;

  return {
    basePermissions,
    afterEveryone,
    afterRoles,
    effectivePermissions: permissions,
    implicitDeniedBits,
    administratorBypass: false,
    unknownBaseBits,
  };
}

export function maskFromPermissionIds(
  permissionIds: readonly string[],
  definitions: readonly { id: string; value: bigint }[],
): bigint {
  const selected = new Set(permissionIds);
  return definitions.reduce(
    (mask, permission) => selected.has(permission.id) ? mask | permission.value : mask,
    0n,
  );
}

export type PermissionOverrideState = "inherit" | "allow" | "deny";

export function overwriteFromStates(
  states: Readonly<Record<string, PermissionOverrideState>>,
  definitions: readonly { id: string; value: bigint }[],
): PermissionOverwrite {
  let allow = 0n;
  let deny = 0n;

  for (const permission of definitions) {
    const state = states[permission.id] ?? "inherit";
    if (state === "allow") allow |= permission.value;
    if (state === "deny") deny |= permission.value;
  }

  return { allow, deny };
}
