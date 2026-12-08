import { useMemo, useState } from "react";
import {
  calculateCurrency,
  type GameCurrencyProfile,
} from "@/lib/walkthruism/currency";
import { resolveLocalized, useI18n } from "@/lib/i18n";

type Props = { profile: GameCurrencyProfile };

export function CurrencyCalculator({ profile }: Props) {
  const { lang } = useI18n();
  const [mode, setMode] = useState<"7" | "14" | "30" | "custom" | "version">("30");
  const [customDays, setCustomDays] = useState("21");

  const result = useMemo(
    () =>
      calculateCurrency(profile, {
        mode,
        customDays: Number(customDays) || 0,
      }),
    [profile, mode, customDays],
  );

  const inputClass = "h-10 rounded-md bg-secondary px-3 text-sm";

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap gap-2">
        {(
          [
            ["7", "7 days"],
            ["14", "14 days"],
            ["30", "30 days"],
            ["custom", "Custom"],
            ["version", "Version period"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            className={`rounded-lg border px-3 py-1.5 text-sm transition-colors ${
              mode === id
                ? "border-foreground bg-foreground text-background font-medium"
                : "border-border bg-card text-muted-foreground hover:text-foreground"
            }`}
            onClick={() => setMode(id)}
          >
            {label}
          </button>
        ))}
      </div>
      {mode === "custom" ? (
        <label className="block text-xs text-muted-foreground">
          Days
          <input
            className={`${inputClass} mt-1 block w-32`}
            value={customDays}
            onChange={(e) => setCustomDays(e.target.value)}
            inputMode="numeric"
          />
        </label>
      ) : null}
      {mode === "version" && !profile.versionPeriod ? (
        <p className="text-sm text-muted-foreground">
          {resolveLocalized(
            lang,
            "No version period configured for this game — showing daily fallback.",
            "Dataset belum punya periode versi untuk game ini — memakai fallback hari.",
            "Durung ana periode versi kanggo game iki — nganggo fallback dina.",
            "このゲームのバージョン期間が未設定のため、日割りフォールバックを表示しています。",
          )}
        </p>
      ) : null}

      <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-3 text-sm">
        <Stat label="Period" value={result.periodLabel} />
        <Stat
          label={`Total ${result.currencyName}`}
          value={result.totalCurrency.toFixed(1)}
        />
        <Stat label="Total pulls" value={result.totalPulls.toFixed(2)} />
        <Stat label="F2P estimate" value={result.f2pEstimate.toFixed(1)} />
        <Stat label="P2P estimate" value={result.p2pEstimate.toFixed(1)} />
        <Stat label="Average daily" value={result.averageDaily.toFixed(2)} />
        <Stat label="Average weekly" value={result.averageWeekly.toFixed(2)} />
        <Stat label="Per pull" value={String(result.currencyPerPull)} />
      </div>

      <div>
        <h3 className="text-base font-bold text-foreground">Breakdown</h3>
        <ul className="mt-2 space-y-1 text-sm text-muted-foreground">
          {Object.entries(result.breakdown).map(([k, v]) =>
            v ? (
              <li key={k}>
                {k}: {v.toFixed(1)}
              </li>
            ) : null,
          )}
        </ul>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-border bg-card px-4 py-3">
      <p className="text-xs text-muted-foreground">{label}</p>
      <p className="mt-1 font-medium tabular-nums">{value}</p>
    </div>
  );
}
