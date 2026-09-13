import { useMemo, useState } from "react";
import {
  listCalculationEngines,
  runCalculation,
  type CalculationResult,
} from "@/lib/walkthruism/formula";
import { hasCapability } from "@/lib/walkthruism/capabilities";
import type { WtGameCapabilities } from "@/lib/walkthruism/types";

type Props = {
  gameId: string;
  gameSlug: string;
  caps: WtGameCapabilities;
  defaultEngineId?: string;
};

export function DamageCalculator({ gameId, gameSlug, caps, defaultEngineId }: Props) {
  if (!hasCapability(caps, "hasDamageCalculator")) {
    return null;
  }

  const engines = listCalculationEngines();
  const [engineId, setEngineId] = useState(
    defaultEngineId ||
      engines.find((e) => e.gameIds?.includes(gameSlug) || e.gameIds?.includes(gameId))?.id ||
      "generic-stat",
  );
  const [atk, setAtk] = useState("2000");
  const [critRate, setCritRate] = useState("0.5");
  const [critDmg, setCritDmg] = useState("1.5");
  const [skillMul, setSkillMul] = useState("1.5");
  const [enemyDef, setEnemyDef] = useState("800");
  const [enemyRes, setEnemyRes] = useState("0.1");
  const [dmgBonus, setDmgBonus] = useState("0.3");

  const result: CalculationResult = useMemo(
    () =>
      runCalculation({
        gameId: gameSlug || gameId,
        engineId,
        base: {
          atk: Number(atk) || 0,
          critRate: Number(critRate) || 0,
          critDmg: Number(critDmg) || 0,
          dmgBonus: Number(dmgBonus) || 0,
        },
        options: { skillMultiplier: Number(skillMul) || 1, talentMultiplier: Number(skillMul) || 1 },
        enemy: {
          defense: Number(enemyDef) || 0,
          resistance: { physical: Number(enemyRes) || 0 },
        },
        character: { level: 90 },
      }),
    [engineId, atk, critRate, critDmg, skillMul, enemyDef, enemyRes, dmgBonus, gameId, gameSlug],
  );

  const inputClass = "h-10 w-full rounded-md bg-secondary px-3 text-sm";

  return (
    <section className="mt-10 rounded-2xl bg-card p-5 shadow-[var(--shadow-border)]">
      <h2 className="font-serif text-2xl">Damage calculator</h2>
      <p className="mt-1 text-xs text-muted-foreground">
        Engine per game — bukan satu formula universal. Hasil deterministik dari input Anda.
      </p>
      <div className="mt-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
        <label className="text-xs text-muted-foreground">
          Engine
          <select className={`${inputClass} mt-1`} value={engineId} onChange={(e) => setEngineId(e.target.value)}>
            {engines.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </label>
        <label className="text-xs text-muted-foreground">
          ATK
          <input className={`${inputClass} mt-1`} value={atk} onChange={(e) => setAtk(e.target.value)} inputMode="decimal" />
        </label>
        <label className="text-xs text-muted-foreground">
          Skill / talent multiplier
          <input className={`${inputClass} mt-1`} value={skillMul} onChange={(e) => setSkillMul(e.target.value)} inputMode="decimal" />
        </label>
        <label className="text-xs text-muted-foreground">
          CRIT Rate (0–1)
          <input className={`${inputClass} mt-1`} value={critRate} onChange={(e) => setCritRate(e.target.value)} inputMode="decimal" />
        </label>
        <label className="text-xs text-muted-foreground">
          CRIT DMG (e.g. 1.5 = 150%)
          <input className={`${inputClass} mt-1`} value={critDmg} onChange={(e) => setCritDmg(e.target.value)} inputMode="decimal" />
        </label>
        <label className="text-xs text-muted-foreground">
          DMG bonus (0–1)
          <input className={`${inputClass} mt-1`} value={dmgBonus} onChange={(e) => setDmgBonus(e.target.value)} inputMode="decimal" />
        </label>
        <label className="text-xs text-muted-foreground">
          Enemy DEF
          <input className={`${inputClass} mt-1`} value={enemyDef} onChange={(e) => setEnemyDef(e.target.value)} inputMode="decimal" />
        </label>
        <label className="text-xs text-muted-foreground">
          Enemy RES
          <input className={`${inputClass} mt-1`} value={enemyRes} onChange={(e) => setEnemyRes(e.target.value)} inputMode="decimal" />
        </label>
      </div>
      <div className="mt-6 grid gap-2 text-sm sm:grid-cols-2">
        <p>
          Expected damage:{" "}
          <strong className="tabular-nums">{result.values.expectedDamage?.toFixed(1)}</strong>
        </p>
        <p>
          Non-crit: <strong className="tabular-nums">{result.values.rawDamage?.toFixed(1)}</strong>
        </p>
        <p>
          Crit hit: <strong className="tabular-nums">{result.values.criticalHit?.toFixed(1)}</strong>
        </p>
      </div>
      <ul className="mt-4 space-y-1 text-xs text-muted-foreground">
        {result.breakdown.map((l) => (
          <li key={l.key}>
            {l.label}: {l.value.toFixed(4)}
          </li>
        ))}
      </ul>
      {result.warnings?.length ? (
        <ul className="mt-2 text-xs text-amber-700 dark:text-amber-400">
          {result.warnings.map((w) => (
            <li key={w}>{w}</li>
          ))}
        </ul>
      ) : null}
    </section>
  );
}
