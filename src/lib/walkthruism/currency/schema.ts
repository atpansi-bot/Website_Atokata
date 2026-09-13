import { z } from "zod";

/**
 * Gacha / currency income module — only for games with hasCurrency / hasBanners.
 * All calculator outputs derive from these rates; nothing hardcoded in the UI.
 */

export const CurrencyIncomeSchema = z.object({
  /** Amount of the primary pull currency (or equivalent) */
  amount: z.number(),
  /** Optional note e.g. "assuming full clear" */
  note: z.string().optional(),
});

export const GameCurrencyProfileSchema = z.object({
  id: z.string().min(1),
  gameId: z.string().min(1),
  gameSlug: z.string().min(1),

  currencyName: z.string().min(1),
  /** How many currency units = 1 pull */
  currencyPerPull: z.number().positive(),

  daily: CurrencyIncomeSchema.optional(),
  weekly: CurrencyIncomeSchema.optional(),
  event: CurrencyIncomeSchema.optional(),
  endgame: CurrencyIncomeSchema.optional(),
  maintenance: CurrencyIncomeSchema.optional(),
  mail: CurrencyIncomeSchema.optional(),
  achievement: CurrencyIncomeSchema.optional(),
  permanent: CurrencyIncomeSchema.optional(),
  other: CurrencyIncomeSchema.optional(),

  /** Optional version-period income (e.g. full patch F2P estimate from dataset) */
  versionPeriod: z
    .object({
      label: z.string().optional(),
      days: z.number().positive().optional(),
      amount: z.number(),
      note: z.string().optional(),
    })
    .optional(),

  /** Simple P2P monthly pack estimate in same currency units (from dataset, not invented UI) */
  p2pMonthly: CurrencyIncomeSchema.optional(),

  sources: z
    .array(z.object({ label: z.string(), href: z.string().optional() }))
    .optional(),
  updatedAt: z.string().optional(),
});

export type GameCurrencyProfile = z.infer<typeof GameCurrencyProfileSchema>;

export const CurrencyDatabaseSchema = z.object({
  meta: z.object({
    generatedAt: z.string(),
    count: z.number(),
  }),
  profiles: z.array(GameCurrencyProfileSchema),
});
export type CurrencyDatabase = z.infer<typeof CurrencyDatabaseSchema>;
