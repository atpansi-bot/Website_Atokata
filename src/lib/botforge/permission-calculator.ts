export type PermissionOverwrite = {
  allow: bigint;
  deny: bigint;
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
};

export type ChannelPermissionResult = {
  basePermissions: bigint;
  afterEveryone: bigint;
  afterRoles: bigint;
  effectivePermissions: bigint;
  administratorBypass: boolean;
  unknownBaseBits: bigint;
};

/**
 * Apply Discord's channel overwrite sequence using BigInt bitfields:
 * @everyone deny → @everyone allow → combined role deny → combined role allow
 * → member deny → member allow.
 *
 * Role deny and allow are separate aggregate masks because different assigned
 * roles may explicitly deny and allow the same flag. Discord applies the
 * aggregate role allows after all aggregate role denies.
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

  return {
    basePermissions,
    afterEveryone,
    afterRoles,
    effectivePermissions: permissions,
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
