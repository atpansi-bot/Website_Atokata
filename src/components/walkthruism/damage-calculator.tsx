import { useMemo, useState } from "react";
import {
  listCalculationEngines,
  runCalculation,
  type CalculationResult,
} from "@/lib/walkthruism/formula";
import { hasCapability } from "@/lib/walkthruism/capabilities";
import type { WtGameCapabilities } from "@/lib/walkthruism/types";
import { Calculator, AlertTriangle } from "lucide-react";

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

  const inputClass =
    "min-h-[44px] w-full rounded-xl border border-border/80 bg-background px-3 text-sm text-foreground focus:outline-none focus-visible:ring-2 focus-visible:ring-primary";

  return (
    <section aria-labelledby="damage-calculator-heading" className="mt-10 rounded-xl border border-border bg-card p-5 sm:p-6">
      <div className="flex items-center gap-2">
        <Calculator className="h-5 w-5 text-primary" />
        <h2 id="damage-calculator-heading" className="text-lg font-bold tracking-tight text-foreground">
          Damage Calculator
        </h2>
      </div>
      <p className="mt-1 text-xs text-muted-foreground">
        Game-specific formula engines running deterministically in the browser.
      </p>

      {/* Input controls with min-h-[44px] and connected htmlFor */}
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <div>
          <label htmlFor="calc-engine" className="block text-xs font-medium text-foreground mb-1">
            Formula Engine
          </label>
          <select
            id="calc-engine"
            className={inputClass}
            value={engineId}
            onChange={(e) => setEngineId(e.target.value)}
          >
            {engines.map((e) => (
              <option key={e.id} value={e.id}>
                {e.label}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label htmlFor="calc-atk" className="block text-xs font-medium text-foreground mb-1">
            Character ATK
          </label>
          <input
            id="calc-atk"
            type="number"
            className={inputClass}
            value={atk}
            onChange={(e) => setAtk(e.target.value)}
            inputMode="decimal"
          />
        </div>

        <div>
          <label htmlFor="calc-skill" className="block text-xs font-medium text-foreground mb-1">
            Skill / Talent Multiplier
          </label>
          <input
            id="calc-skill"
            type="number"
            step="0.1"
            className={inputClass}
            value={skillMul}
            onChange={(e) => setSkillMul(e.target.value)}
            inputMode="decimal"
          />
        </div>

        <div>
          <label htmlFor="calc-crit-rate" className="block text-xs font-medium text-foreground mb-1">
            CRIT Rate (0–1.0)
          </label>
          <input
            id="calc-crit-rate"
            type="number"
            step="0.05"
            min="0"
            max="1"
            className={inputClass}
            value={critRate}
            onChange={(e) => setCritRate(e.target.value)}
            inputMode="decimal"
          />
        </div>

        <div>
          <label htmlFor="calc-crit-dmg" className="block text-xs font-medium text-foreground mb-1">
            CRIT DMG (1.5 = 150%)
          </label>
          <input
            id="calc-crit-dmg"
            type="number"
            step="0.1"
            className={inputClass}
            value={critDmg}
            onChange={(e) => setCritDmg(e.target.value)}
            inputMode="decimal"
          />
        </div>

        <div>
          <label htmlFor="calc-dmg-bonus" className="block text-xs font-medium text-foreground mb-1">
            DMG Bonus (0–1.0)
          </label>
          <input
            id="calc-dmg-bonus"
            type="number"
            step="0.05"
            className={inputClass}
            value={dmgBonus}
            onChange={(e) => setDmgBonus(e.target.value)}
            inputMode="decimal"
          />
        </div>

        <div>
          <label htmlFor="calc-enemy-def" className="block text-xs font-medium text-foreground mb-1">
            Enemy DEF
          </label>
          <input
            id="calc-enemy-def"
            type="number"
            className={inputClass}
            value={enemyDef}
            onChange={(e) => setEnemyDef(e.target.value)}
            inputMode="decimal"
          />
        </div>

        <div>
          <label htmlFor="calc-enemy-res" className="block text-xs font-medium text-foreground mb-1">
            Enemy RES (0.1 = 10%)
          </label>
          <input
            id="calc-enemy-res"
            type="number"
            step="0.05"
            className={inputClass}
            value={enemyRes}
            onChange={(e) => setEnemyRes(e.target.value)}
            inputMode="decimal"
          />
        </div>
      </div>

      {/* Results output cards */}
      <div className="mt-6 grid gap-3 sm:grid-cols-3">
        <div className="rounded-xl border border-primary/20 bg-primary/5 p-4">
          <span className="text-xs font-semibold text-primary uppercase tracking-wider block">
            Expected Damage
          </span>
          <span className="text-2xl sm:text-3xl font-mono font-bold text-foreground mt-1 block tabular-nums">
            {result.values.expectedDamage != null ? Math.round(result.values.expectedDamage).toLocaleString() : "—"}
          </span>
          <span className="text-[11px] text-muted-foreground mt-0.5 block">
            Weighted average factoring CRIT rate
          </span>
        </div>

        <div className="rounded-xl border border-border/60 bg-background/50 p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
            Non-Crit Hit
          </span>
          <span className="text-2xl font-mono font-semibold text-foreground mt-1 block tabular-nums">
            {result.values.rawDamage != null ? Math.round(result.values.rawDamage).toLocaleString() : "—"}
          </span>
        </div>

        <div className="rounded-xl border border-border/60 bg-background/50 p-4">
          <span className="text-xs font-semibold text-muted-foreground uppercase tracking-wider block">
            Critical Hit
          </span>
          <span className="text-2xl font-mono font-semibold text-foreground mt-1 block tabular-nums">
            {result.values.criticalHit != null ? Math.round(result.values.criticalHit).toLocaleString() : "—"}
          </span>
        </div>
      </div>

      {/* Breakdown list */}
      {result.breakdown && result.breakdown.length > 0 && (
        <div className="mt-6 border-t border-border/50 pt-4">
          <h3 className="text-xs font-semibold uppercase tracking-wider text-muted-foreground mb-2">
            Factor Breakdown
          </h3>
          <ul className="grid gap-2 text-xs sm:grid-cols-2 lg:grid-cols-3 text-muted-foreground">
            {result.breakdown.map((l) => (
              <li key={l.key} className="flex justify-between rounded-lg bg-background/40 px-2.5 py-1.5 border border-border/40">
                <span>{l.label}</span>
                <span className="font-mono text-foreground font-medium">{l.value.toFixed(3)}</span>
              </li>
            ))}
          </ul>
        </div>
      )}

      {/* Warnings */}
      {result.warnings && result.warnings.length > 0 && (
        <div className="mt-4 rounded-xl border border-warn/30 bg-warn/10 p-3 text-xs text-amber-800 dark:text-amber-300 flex items-start gap-2">
          <AlertTriangle className="h-4 w-4 shrink-0 mt-0.5" />
          <ul className="space-y-1">
            {result.warnings.map((w) => (
              <li key={w}>{w}</li>
            ))}
          </ul>
        </div>
      )}
    </section>
  );
}
