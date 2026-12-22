import { useMemo, useState, useEffect } from "react";
import {
  runCalculation,
  listCalculationEngines,
  type CalculationResult,
  type Modifier,
} from "@/lib/walkthruism/formula";
import { listCharactersIfCapable, type Character } from "@/lib/walkthruism/characters";
import type { Game } from "@/lib/walkthruism/db/schema";
import {
  decodeDamageCalculatorState,
  encodeDamageCalculatorState,
} from "@/lib/walkthruism/calculator-url-state";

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
  const engines = useMemo(() => listCalculationEngines(), []);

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
  const [shareLink, setShareLink] = useState("");
  const [shareStatus, setShareStatus] = useState("");

  useEffect(() => {
    const saved = decodeDamageCalculatorState(window.location.search);
    if (!saved) return;

    const gameOption = games.find((entry) => entry.game.slug === saved.gameSlug);
    const engineOption = engines.find((entry) => entry.id === saved.engineId);
    if (!gameOption || !engineOption) return;

    const validCharacters = listCharactersIfCapable(saved.gameSlug);
    const validCharacter = validCharacters.find((entry) => entry.slug === saved.characterSlug);
    const validAbility = abilityOptions(validCharacter).find((entry) => entry.id === saved.abilityId);

    setGameSlug(saved.gameSlug);
    setEngineId(engineOption.id);
    setCharacterSlug(validCharacter?.slug ?? "");
    setAbilityId(validAbility?.id ?? "");
    setWeaponName(saved.weaponName);
    setAtk(saved.atk);
    setHp(saved.hp);
    setDefStat(saved.defStat);
    setCritRate(saved.critRate);
    setCritDmg(saved.critDmg);
    setDmgBonus(saved.dmgBonus);
    setSkillMul(saved.skillMul);
    setEnemyDef(saved.enemyDef);
    setEnemyRes(saved.enemyRes);
    setEnemyState(saved.enemyState);
    setCharState(saved.charState);
    setBuffAtkPct(saved.buffAtkPct);
    setBuffDmgPct(saved.buffDmgPct);
    setDebuffRes(saved.debuffRes);
    setForceCrit(saved.forceCrit);
    setShareStatus("Loaded this setup from the link.");
  }, [engines, games]);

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

  function clearShareLink() {
    setShareLink("");
    setShareStatus("");
  }

  function selectGame(nextGameSlug: string) {
    const nextGame = games.find((entry) => entry.game.slug === nextGameSlug);
    setGameSlug(nextGameSlug);
    setEngineId(nextGame?.engineId || "generic-stat");
    setCharacterSlug("");
    setAbilityId("");
    clearShareLink();
  }

  async function copyShareLink() {
    const query = encodeDamageCalculatorState({
      version: 1,
      gameSlug,
      engineId,
      characterSlug,
      abilityId,
      weaponName,
      atk,
      hp,
      defStat,
      critRate,
      critDmg,
      dmgBonus,
      skillMul,
      enemyDef,
      enemyRes,
      enemyState,
      charState,
      buffAtkPct,
      buffDmgPct,
      debuffRes,
      forceCrit,
    });
    if (!query) {
      setShareStatus("Check the numeric fields. The current setup cannot be shared yet.");
      return;
    }

    const url = new URL(window.location.href);
    url.search = query;
    url.hash = "";
    const nextLink = url.toString();
    setShareLink(nextLink);

    try {
      if (!navigator.clipboard?.writeText) throw new Error("Clipboard unavailable");
      await navigator.clipboard.writeText(nextLink);
      setShareStatus("Setup link copied.");
    } catch {
      setShareStatus("Select the link below and copy it.");
    }
  }

  function saveCompare() {
    if (!result) return;
    const id = `cfg-${Date.now()}`;
    setCompare((prev) => [
      ...prev.slice(-4),
      {
        id,
        label: `${selected?.game.title || gameSlug}, ${character?.name || "manual"}, ${ability?.name || "skill"}`,
        result,
        summary: `exp ${result.values.expectedDamage?.toFixed(1)}`,
      },
    ]);
  }

  const inputClass = "h-10 w-full rounded-sm border border-border bg-card px-3 text-sm text-foreground";

  if (!games.length) {
    return (
      <p className="text-sm text-muted-foreground">
        No titles currently support the damage calculator. Add{" "}
        <code className="text-xs">hasDamageCalculator</code> on a catalog game to enable it.
      </p>
    );
  }

  return (
    <div className="space-y-8">
      <div className="grid gap-3 md:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs text-muted-foreground">
          Game
          <select
            className={`${inputClass} mt-1`}
            value={gameSlug}
            onChange={(e) => selectGame(e.target.value)}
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
            onChange={(e) => { setEngineId(e.target.value); clearShareLink(); }}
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
              clearShareLink();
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
            onChange={(e) => { setAbilityId(e.target.value); clearShareLink(); }}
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
            onChange={(e) => { setWeaponName(e.target.value); clearShareLink(); }}
            placeholder={character?.weapon || "Weapon name"}
          />
        </label>
        <label className="text-xs text-muted-foreground">
          Skill multiplier
          <input
            className={`${inputClass} mt-1`}
            value={skillMul}
            onChange={(e) => { setSkillMul(e.target.value); clearShareLink(); }}
            inputMode="decimal"
          />
        </label>
      </div>

      <section className="border-y border-border py-5" aria-labelledby="calculator-share-heading">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <h2 id="calculator-share-heading" className="text-base font-semibold text-foreground">Share this setup</h2>
            <p className="mt-1 max-w-prose text-xs leading-relaxed text-muted-foreground">
              The link contains these calculator inputs only. It does not include account data or credentials.
            </p>
          </div>
          <button
            type="button"
            className="min-h-10 border border-border px-4 py-2 text-sm font-medium text-foreground transition-colors hover:border-primary"
            onClick={copyShareLink}
          >
            Copy setup link
          </button>
        </div>
        {shareLink ? (
          <label className="mt-3 grid gap-1.5 text-xs text-muted-foreground">
            Shareable URL
            <input className={inputClass} type="url" readOnly value={shareLink} onFocus={(event) => event.currentTarget.select()} />
          </label>
        ) : null}
        {shareStatus ? <p className="mt-2 text-xs text-muted-foreground" role="status" aria-live="polite">{shareStatus}</p> : null}
      </section>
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
          <input className={`${inputClass} mt-1`} value={enemyDef} onChange={(e) => { setEnemyDef(e.target.value); clearShareLink(); }} />
        </label>
        <label className="text-xs text-muted-foreground">
          Enemy RES
          <input className={`${inputClass} mt-1`} value={enemyRes} onChange={(e) => { setEnemyRes(e.target.value); clearShareLink(); }} />
        </label>
        <label className="text-xs text-muted-foreground">
          Enemy state (comma)
          <input
            className={`${inputClass} mt-1`}
            value={enemyState}
            onChange={(e) => { setEnemyState(e.target.value); clearShareLink(); }}
            placeholder="stunned, broken"
          />
        </label>
        <label className="text-xs text-muted-foreground">
          Character state (comma)
          <input
            className={`${inputClass} mt-1`}
            value={charState}
            onChange={(e) => { setCharState(e.target.value); clearShareLink(); }}
            placeholder="on-field, outro"
          />
        </label>
      </div>

      <div className="grid gap-3 md:grid-cols-3">
        <label className="text-xs text-muted-foreground">
          Buff ATK % (e.g. 0.25)
          <input className={`${inputClass} mt-1`} value={buffAtkPct} onChange={(e) => { setBuffAtkPct(e.target.value); clearShareLink(); }} />
        </label>
        <label className="text-xs text-muted-foreground">
          Buff DMG bonus
          <input className={`${inputClass} mt-1`} value={buffDmgPct} onChange={(e) => { setBuffDmgPct(e.target.value); clearShareLink(); }} />
        </label>
        <label className="text-xs text-muted-foreground">
          Debuff / RES shred
          <input className={`${inputClass} mt-1`} value={debuffRes} onChange={(e) => { setDebuffRes(e.target.value); clearShareLink(); }} />
        </label>
      </div>

      <label className="flex items-center gap-2 text-sm">
        <input type="checkbox" checked={forceCrit} onChange={(e) => { setForceCrit(e.target.checked); clearShareLink(); }} />
        Force critical (CRIT Rate = 100%)
      </label>

      {result ? (
        <div className="rounded-xl border border-border bg-card p-5">
          <h2 className="text-lg font-bold tracking-tight text-foreground">Results (engine: {result.engineId})</h2>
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
            Save to compare
          </button>
        </div>
      ) : null}

      {compare.length > 0 ? (
        <div className="rounded-xl border border-border bg-card p-5">
          <div className="flex items-center justify-between">
            <h2 className="text-lg font-bold tracking-tight text-foreground">Compare</h2>
            <button type="button" className="text-xs underline" onClick={() => setCompare([])}>
              Clear
            </button>
          </div>
          <ul className="mt-3 space-y-2 text-sm">
            {compare.map((c) => (
              <li key={c.id} className="flex flex-wrap justify-between gap-2 rounded-lg bg-secondary/50 px-3 py-2">
                <span>{c.label}</span>
                <span className="tabular-nums">
                  exp {Number(c.result.values.expectedDamage).toFixed(2)} / crit{" "}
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
