import { useMemo, useState, useEffect } from "react";
import {
  runCalculation,
  listCalculationEngines,
  type CalculationResult,
  type Modifier,
} from "@/lib/walkthruism/formula";
import { listCharactersIfCapable, type Character } from "@/lib/walkthruism/characters";
import type { Game } from "@/lib/walkthruism/db/schema";

export type CalculatorGameOption = { game: Game; engineId: string };

type ConfigSnapshot = {
  id: string;
  label: string;
  result: CalculationResult;
  summary: string;
};

type Props = {
  games: CalculatorGameOption[];
};

function abilityOptions(c: Character | undefined) {
  const list = [
    ...(c?.abilities || []),
    ...(c?.skills || []),
    ...(c?.talents || []),
  ];
  return list;
}

export function FullDamageCalculator({ games }: Props) {
  const engines = listCalculationEngines();

  const [gameSlug, setGameSlug] = useState(games[0]?.game.slug ?? "");
  const selected = games.find((g) => g.game.slug === gameSlug);
  const defaultEngine = selected?.engineId || "generic-stat";

  const [engineId, setEngineId] = useState(defaultEngine);
  const characters = useMemo(
    () => (gameSlug ? listCharactersIfCapable(gameSlug) : []),
    [gameSlug],
  );
  const [characterSlug, setCharacterSlug] = useState("");
  const character = characters.find((c) => c.slug === characterSlug);

  const abilities = abilityOptions(character);
  const [abilityId, setAbilityId] = useState("");
  const ability = abilities.find((a) => a.id === abilityId);

  const [weaponName, setWeaponName] = useState("");
  const [atk, setAtk] = useState("2000");
  const [hp, setHp] = useState("0");
  const [defStat, setDefStat] = useState("0");
  const [critRate, setCritRate] = useState("0.5");
  const [critDmg, setCritDmg] = useState("1.5");
  const [dmgBonus, setDmgBonus] = useState("0.3");
  const [skillMul, setSkillMul] = useState("1.5");
  const [enemyDef, setEnemyDef] = useState("800");
  const [enemyRes, setEnemyRes] = useState("0.1");
  const [enemyState, setEnemyState] = useState("");
  const [charState, setCharState] = useState("");
  const [buffAtkPct, setBuffAtkPct] = useState("0");
  const [buffDmgPct, setBuffDmgPct] = useState("0");
  const [debuffRes, setDebuffRes] = useState("0");
  const [forceCrit, setForceCrit] = useState(false);
  const [compare, setCompare] = useState<ConfigSnapshot[]>([]);

  useEffect(() => {
    if (selected?.engineId) setEngineId(selected.engineId);
    setCharacterSlug("");
    setAbilityId("");
  }, [gameSlug, selected?.engineId]);

  const talentFromAbility = useMemo(() => {
    const attr = ability?.attributes as { multiplier?: number } | undefined;
    if (attr?.multiplier != null) return String(attr.multiplier);
    return skillMul;
  }, [ability, skillMul]);

  const modifiers: Modifier[] = useMemo(() => {
    const mods: Modifier[] = [];
    if (Number(buffAtkPct)) {
      mods.push({ id: "buff-atk", label: "ATK buff", percent: { atk: Number(buffAtkPct) } });
    }
    if (Number(buffDmgPct)) {
      mods.push({
        id: "buff-dmg",
        label: "DMG bonus buff",
        percent: { dmgBonus: Number(buffDmgPct) },
      });
    }
    if (Number(debuffRes)) {
      mods.push({
        id: "debuff-res",
        label: "RES shred",
        flat: { penetration: Number(debuffRes) },
        percent: { [`res_physical`]: -Number(debuffRes) },
      });
    }
    return mods;
  }, [buffAtkPct, buffDmgPct, debuffRes]);

  const result = useMemo(() => {
    if (!gameSlug) {
      return null;
    }
    const critRateVal = forceCrit ? 1 : Number(critRate) || 0;
    return runCalculation({
      gameId: gameSlug,
      engineId,
      base: {
        atk: Number(atk) || 0,
        hp: Number(hp) || 0,
        def: Number(defStat) || 0,
        critRate: critRateVal,
        critDmg: Number(critDmg) || 0,
        dmgBonus: Number(dmgBonus) || 0,
      },
      modifiers,
      characterStates: charState ? charState.split(",").map((s) => s.trim()).filter(Boolean) : [],
      enemyStates: enemyState ? enemyState.split(",").map((s) => s.trim()).filter(Boolean) : [],
      enemy: {
        defense: Number(enemyDef) || 0,
        resistance: { physical: Number(enemyRes) || 0 },
      },
      character: { level: 90 },
      options: {
        skillMultiplier: Number(talentFromAbility) || 1,
        talentMultiplier: Number(talentFromAbility) || 1,
        weaponName: weaponName || undefined,
        abilityId: ability?.id,
        abilityName: ability?.name,
      },
    });
  }, [
    gameSlug,
    engineId,
    atk,
    hp,
    defStat,
    critRate,
    critDmg,
    dmgBonus,
    forceCrit,
    modifiers,
    charState,
    enemyState,
    enemyDef,
    enemyRes,
    talentFromAbility,
    weaponName,
    ability,
  ]);

  function saveCompare() {
    if (!result) return;
    const id = `cfg-${Date.now()}`;
    setCompare((prev) => [
      ...prev.slice(-4),
      {
        id,
        label: `${selected?.game.title || gameSlug} · ${character?.name || "manual"} · ${ability?.name || "skill"}`,
        result,
        summary: `exp ${result.values.expectedDamage?.toFixed(1)}`,
      },
    ]);
  }

  const inputClass = "h-10 w-full rounded-md bg-secondary px-3 text-sm";

  if (!games.length) {
    return (
      <p className="text-sm text-muted-foreground">
        Belum ada game dengan calculation module. Tambahkan entri di{" "}
        <code className="text-xs">source/calculator-modules.json</code> atau set{" "}
        <code className="text-xs">hasDamageCalculator</code> pada game.
      </p>
    );
  }

  return (
    <div className="space-y-6">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs text-muted-foreground">
          Game
          <select
            className={`${inputClass} mt-1`}
            value={gameSlug}
            onChange={(e) => setGameSlug(e.target.value)}
          >
            {games.map(({ game }) => (
              <option key={game.slug} value={game.slug}>
                {game.title}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-muted-foreground">
          Engine
          <select
            className={`${inputClass} mt-1`}
            value={engineId}
            onChange={(e) => setEngineId(e.target.value)}
          >
            {engines.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-muted-foreground">
          Character / entity
          <select
            className={`${inputClass} mt-1`}
            value={characterSlug}
            onChange={(e) => {
              setCharacterSlug(e.target.value);
              setAbilityId("");
            }}
          >
            <option value="">Manual stats</option>
            {characters.map((c) => (
              <option key={c.slug} value={c.slug}>
                {c.name}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-muted-foreground">
          Ability
          <select
            className={`${inputClass} mt-1`}
            value={abilityId}
            onChange={(e) => setAbilityId(e.target.value)}
            disabled={!abilities.length}
          >
            <option value="">Custom multiplier</option>
            {abilities.map((a) => (
              <option key={a.id} value={a.id}>
                {a.name}
                {a.type ? ` (${a.type})` : ""}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-muted-foreground">
          Weapon / equipment
          <input
            className={`${inputClass} mt-1`}
            value={weaponName}
            onChange={(e) => setWeaponName(e.target.value)}
            placeholder={character?.weapon || "Nama weapon"}
          />
        </label>
        <label className="text-xs text-muted-foreground">
          Skill multiplier
          <input
            className={`${inputClass} mt-1`}
            value={skillMul}
            onChange={(e) => setSkillMul(e.target.value)}
            inputMode="decimal"
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-3 lg:grid-cols-6">
        {(
          [
            ["ATK", atk, setAtk],
            ["HP", hp, setHp],
            ["DEF", defStat, setDefStat],
            ["CRIT Rate", critRate, setCritRate],
            ["CRIT DMG", critDmg, setCritDmg],
            ["DMG Bonus", dmgBonus, setDmgBonus],
          ] as const
        ).map(([label, val, set]) => (
          <label key={label} className="text-xs text-muted-foreground">
            {label}
            <input
              className={`${inputClass} mt-1`}
              value={val}
              onChange={(e) => set(e.target.value)}
              inputMode="decimal"
            />
          </label>
        ))}
      </div>

      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
        <label className="text-xs text-muted-foreground">
          Enemy DEF
          <input className={`${inputClass} mt-1`} value={enemyDef} onChange={(e) => setEnemyDef(e.target.value)} />
        </label>
        <label className="text-xs text-muted-foreground">
          Enemy RES
          <input className={`${inputClass} mt-1`} value={enemyRes} onChange={(e) => setEnemyRes(e.target.value)} />
        </label>
        <label className="text-xs text-muted-foreground">
          Enemy state (comma)
          <input
            className={`${inputClass} mt-1`}
            value={enemyState}
            onChange={(e) => setEnemyState(e.target.value)}
            placeholder="stunned, broken"
          />
        </label>
        <label className="text-xs text-muted-foreground">
          Character state (comma)
          <input
            className={`${inputClass} mt-1`}
            value={charState}
            onChange={(e) => setCharState(e.target.value)}
            placeholder="on-field, outro"
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="text-xs text-muted-foreground">
          Buff ATK % (e.g. 0.25)
          <input className={`${inputClass} mt-1`} value={buffAtkPct} onChange={(e) => setBuffAtkPct(e.target.value)} />
        </label>
        <label className="text-xs text-muted-foreground">
          Buff DMG bonus
          <input className={`${inputClass} mt-1`} value={buffDmgPct} onChange={(e) => setBuffDmgPct(e.target.value)} />
        </label>
        <label className="text-xs text-muted-foreground">
          Debuff / RES shred
          <input className={`${inputClass} mt-1`} value={debuffRes} onChange={(e) => setDebuffRes(e.target.value)} />
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={forceCrit} onChange={(e) => setForceCrit(e.target.checked)} />
        Force critical (CRIT Rate = 100%)
      </label>

      {result ? (
        <div className="rounded-2xl border border-border bg-card p-5">
          <h2 className="font-serif text-2xl">Hasil (engine: {result.engineId})</h2>
          <div className="mt-3 grid gap-2 text-sm sm:grid-cols-3">
            <p>
              Expected:{" "}
              <strong className="tabular-nums">{Number(result.values.expectedDamage).toFixed(2)}</strong>
            </p>
            <p>
              Non-crit:{" "}
              <strong className="tabular-nums">{Number(result.values.rawDamage).toFixed(2)}</strong>
            </p>
            <p>
              Crit hit:{" "}
              <strong className="tabular-nums">{Number(result.values.criticalHit).toFixed(2)}</strong>
            </p>
          </div>
          <ul className="mt-4 space-y-1 text-xs text-muted-foreground">
            {result.breakdown.map((l) => (
              <li key={l.key}>
                {l.label}: {l.value.toFixed(4)}
              </li>
            ))}
          </ul>
          {result.appliedModifierIds.length ? (
            <p className="mt-2 text-xs text-muted-foreground">
              Modifiers: {result.appliedModifierIds.join(", ")}
            </p>
          ) : null}
          <button
            type="button"
            className="mt-4 h-10 rounded-md bg-secondary px-4 text-sm"
            onClick={saveCompare}
          >
            Simpan ke compare
          </button>
        </div>
      ) : null}

      {compare.length > 0 ? (
        <div className="rounded-2xl border border-border p-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-2xl">Compare</h2>
            <button type="button" className="text-xs underline" onClick={() => setCompare([])}>
              Clear
            </button>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {compare.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-secondary/50 px-3 py-2">
                <span>{c.label}</span>
                <span className="tabular-nums">
                  exp {Number(c.result.values.expectedDamage).toFixed(2)} · crit{" "}
                  {Number(c.result.values.criticalHit).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>
      ) : null}
    </div>
  );
}
