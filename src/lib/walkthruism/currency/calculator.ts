import type { GameCurrencyProfile } from "./schema";

export type IncomeBreakdown = {
  daily: number;
  weekly: number;
  event: number;
  endgame: number;
  maintenance: number;
  mail: number;
  achievement: number;
  permanent: number;
  other: number;
};

export type CurrencyCalculation = {
  gameSlug: string;
  currencyName: string;
  days: number;
  periodLabel: string;
  breakdown: IncomeBreakdown;
  totalCurrency: number;
  totalPulls: number;
  f2pEstimate: number;
  p2pEstimate: number;
  averageDaily: number;
  averageWeekly: number;
  currencyPerPull: number;
};

function amt(v: { amount: number } | undefined): number {
  return v?.amount ?? 0;
}

/** Sum F2P sources (excludes p2pMonthly). */
export function f2pDailyEquivalent(profile: GameCurrencyProfile): number {
  const daily = amt(profile.daily);
  const weekly = amt(profile.weekly) / 7;
  const event = amt(profile.event) / 30; // treat as monthly-ish spread unless versionPeriod used
  const endgame = amt(profile.endgame) / 30;
  const maintenance = amt(profile.maintenance) / 30;
  const mail = amt(profile.mail) / 30;
  const achievement = amt(profile.achievement) / 30;
  const permanent = amt(profile.permanent) / 30;
  const other = amt(profile.other) / 30;
  return daily + weekly + event + endgame + maintenance + mail + achievement + permanent + other;
}

export function breakdownForDays(profile: GameCurrencyProfile, days: number): IncomeBreakdown {
  const d = Math.max(0, days);
  return {
    daily: amt(profile.daily) * d,
    weekly: amt(profile.weekly) * (d / 7),
    event: amt(profile.event) * (d / 30),
    endgame: amt(profile.endgame) * (d / 30),
    maintenance: amt(profile.maintenance) * (d / 30),
    mail: amt(profile.mail) * (d / 30),
    achievement: amt(profile.achievement) * (d / 30),
    permanent: amt(profile.permanent) * (d / 30),
    other: amt(profile.other) * (d / 30),
  };
}

export function sumBreakdown(b: IncomeBreakdown): number {
  return (
    b.daily +
    b.weekly +
    b.event +
    b.endgame +
    b.maintenance +
    b.mail +
    b.achievement +
    b.permanent +
    b.other
  );
}

/**
 * Calculate currency/pulls for a period entirely from profile dataset.
 */
export function calculateCurrency(
  profile: GameCurrencyProfile,
  opts: {
    days?: number;
    mode?: "7" | "14" | "30" | "custom" | "version";
    customDays?: number;
    periodLabel?: string;
  },
): CurrencyCalculation {
  let days = opts.days ?? 30;
  let periodLabel = opts.periodLabel || `${days} days`;

  if (opts.mode === "7") {
    days = 7;
    periodLabel = "7 days";
  } else if (opts.mode === "14") {
    days = 14;
    periodLabel = "14 days";
  } else if (opts.mode === "30") {
    days = 30;
    periodLabel = "30 days";
  } else if (opts.mode === "custom") {
    days = Math.max(0, opts.customDays ?? opts.days ?? 0);
    periodLabel = opts.periodLabel || `${days} days (custom)`;
  } else if (opts.mode === "version") {
    if (profile.versionPeriod) {
      days = profile.versionPeriod.days ?? 42;
      periodLabel = profile.versionPeriod.label || `Version period (${days}d)`;
      const total = profile.versionPeriod.amount;
      const pulls = total / profile.currencyPerPull;
      const p2pExtra = amt(profile.p2pMonthly) * (days / 30);
      return {
        gameSlug: profile.gameSlug,
        currencyName: profile.currencyName,
        days,
        periodLabel,
        breakdown: {
          daily: 0,
          weekly: 0,
          event: 0,
          endgame: 0,
          maintenance: 0,
          mail: 0,
          achievement: 0,
          permanent: 0,
          other: total,
        },
        totalCurrency: total,
        totalPulls: pulls,
        f2pEstimate: total,
        p2pEstimate: total + p2pExtra,
        averageDaily: days ? total / days : 0,
        averageWeekly: days ? (total / days) * 7 : 0,
        currencyPerPull: profile.currencyPerPull,
      };
    }
    days = opts.days ?? 42;
    periodLabel = "Version period (fallback days)";
  }

  const breakdown = breakdownForDays(profile, days);
  const totalCurrency = sumBreakdown(breakdown);
  const p2pExtra = amt(profile.p2pMonthly) * (days / 30);
  const totalPulls = totalCurrency / profile.currencyPerPull;

  return {
    gameSlug: profile.gameSlug,
    currencyName: profile.currencyName,
    days,
    periodLabel,
    breakdown,
    totalCurrency,
    totalPulls,
    f2pEstimate: totalCurrency,
    p2pEstimate: totalCurrency + p2pExtra,
    averageDaily: days ? totalCurrency / days : 0,
    averageWeekly: days ? (totalCurrency / days) * 7 : 0,
    currencyPerPull: profile.currencyPerPull,
  };
}
