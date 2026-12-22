export type DamageCalculatorUrlState = {
  version: 1;
  gameSlug: string;
  engineId: string;
  characterSlug: string;
  abilityId: string;
  weaponName: string;
  atk: string;
  hp: string;
  defStat: string;
  critRate: string;
  critDmg: string;
  dmgBonus: string;
  skillMul: string;
  enemyDef: string;
  enemyRes: string;
  enemyState: string;
  charState: string;
  buffAtkPct: string;
  buffDmgPct: string;
  debuffRes: string;
  forceCrit: boolean;
};

const PARAMETER = "calc";
const MAX_SEARCH_LENGTH = 4_096;
const MAX_ENCODED_LENGTH = 2_048;

const stringLimits: Record<Exclude<keyof DamageCalculatorUrlState, "version" | "forceCrit">, number> = {
  gameSlug: 100,
  engineId: 100,
  characterSlug: 120,
  abilityId: 120,
  weaponName: 120,
  atk: 32,
  hp: 32,
  defStat: 32,
  critRate: 32,
  critDmg: 32,
  dmgBonus: 32,
  skillMul: 32,
  enemyDef: 32,
  enemyRes: 32,
  enemyState: 240,
  charState: 240,
  buffAtkPct: 32,
  buffDmgPct: 32,
  debuffRes: 32,
};

const numericFields = [
  "atk", "hp", "defStat", "critRate", "critDmg", "dmgBonus", "skillMul",
  "enemyDef", "enemyRes", "buffAtkPct", "buffDmgPct", "debuffRes",
] as const;

const allowedKeys = new Set<string>([
  "version", "gameSlug", "engineId", "characterSlug", "abilityId", "weaponName",
  "atk", "hp", "defStat", "critRate", "critDmg", "dmgBonus", "skillMul",
  "enemyDef", "enemyRes", "enemyState", "charState", "buffAtkPct",
  "buffDmgPct", "debuffRes", "forceCrit",
]);

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function normalizeState(value: unknown): DamageCalculatorUrlState | null {
  if (!isRecord(value) || value.version !== 1) return null;
  if (Object.keys(value).some((key) => !allowedKeys.has(key))) return null;

  for (const [key, limit] of Object.entries(stringLimits)) {
    const field = value[key];
    if (typeof field !== "string" || field.length > limit) return null;
  }

  if (
    typeof value.gameSlug !== "string" ||
    value.gameSlug.trim().length === 0 ||
    typeof value.engineId !== "string" ||
    value.engineId.trim().length === 0 ||
    typeof value.forceCrit !== "boolean"
  ) return null;

  for (const key of numericFields) {
    const raw = value[key];
    if (typeof raw !== "string") return null;
    if (raw.trim() !== "" && !Number.isFinite(Number(raw))) return null;
  }

  return {
    version: 1,
    gameSlug: value.gameSlug,
    engineId: value.engineId,
    characterSlug: value.characterSlug as string,
    abilityId: value.abilityId as string,
    weaponName: value.weaponName as string,
    atk: value.atk as string,
    hp: value.hp as string,
    defStat: value.defStat as string,
    critRate: value.critRate as string,
    critDmg: value.critDmg as string,
    dmgBonus: value.dmgBonus as string,
    skillMul: value.skillMul as string,
    enemyDef: value.enemyDef as string,
    enemyRes: value.enemyRes as string,
    enemyState: value.enemyState as string,
    charState: value.charState as string,
    buffAtkPct: value.buffAtkPct as string,
    buffDmgPct: value.buffDmgPct as string,
    debuffRes: value.debuffRes as string,
    forceCrit: value.forceCrit,
  };
}

/** Return a compact, versioned query string for a shareable calculator setup. */
export function encodeDamageCalculatorState(value: DamageCalculatorUrlState): string | null {
  const state = normalizeState(value);
  if (!state) return null;
  const query = new URLSearchParams({ [PARAMETER]: JSON.stringify(state) }).toString();
  return query.length <= MAX_ENCODED_LENGTH ? `?${query}` : null;
}

/** Decode only the current allow-listed format; invalid or old links are ignored. */
export function decodeDamageCalculatorState(search: string): DamageCalculatorUrlState | null {
  if (!search || search.length > MAX_SEARCH_LENGTH) return null;
  try {
    const params = new URLSearchParams(search.startsWith("?") ? search.slice(1) : search);
    const raw = params.get(PARAMETER);
    if (!raw || raw.length > MAX_ENCODED_LENGTH) return null;
    return normalizeState(JSON.parse(raw));
  } catch {
    return null;
  }
}
