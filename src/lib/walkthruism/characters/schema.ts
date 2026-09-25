import { z } from "zod";

/**
 * Character / kit schema — extensible.
 * Only used when a game enables hasCharacters / module kind "character".
 * No field is required beyond id, gameId, slug, name.
 */

export const CharacterStatSchema = z.object({
  key: z.string(),
  label: z.string().optional(),
  value: z.union([z.number(), z.string()]),
  unit: z.string().optional(),
});

export const CharacterAbilitySchema = z.object({
  id: z.string(),
  name: z.string(),
  type: z.string().optional(), // skill | talent | passive | burst | …
  description: z.string().optional(),
  attributes: z.record(z.string(), z.unknown()).optional(),
});

export const CharacterMaterialSchema = z.object({
  id: z.string().optional(),
  name: z.string(),
  quantity: z.number().optional(),
  purpose: z.string().optional(), // ascension | talent | …
});

export const CharacterSchema = z.object({
  id: z.string().min(1),
  gameId: z.string().min(1),
  gameSlug: z.string().min(1),
  slug: z.string().min(1),
  name: z.string().min(1),

  rarity: z.union([z.number(), z.string()]).optional(),
  element: z.string().optional(),
  weapon: z.string().optional(),
  weaponId: z.string().optional(),
  class: z.string().optional(),
  role: z.string().optional(),

  summary: z.string().optional(),
  stats: z.array(CharacterStatSchema).optional(),
  abilities: z.array(CharacterAbilitySchema).optional(),
  passives: z.array(CharacterAbilitySchema).optional(),
  talents: z.array(CharacterAbilitySchema).optional(),
  skills: z.array(CharacterAbilitySchema).optional(),

  /** Constellation / eidolon / mindscape / potential-style systems */
  progressionSystem: z
    .object({
      kind: z.string(), // constellation | eidolon | potential | other
      label: z.string().optional(),
      ranks: z
        .array(
          z.object({
            rank: z.number(),
            name: z.string().optional(),
            description: z.string().optional(),
          }),
        )
        .optional(),
    })
    .optional(),

  materials: z.array(CharacterMaterialSchema).optional(),
  relatedWeaponIds: z.array(z.string()).optional(),
  relatedBossIds: z.array(z.string()).optional(),
  relatedCharacterIds: z.array(z.string()).optional(),

  /** Escape hatch for game-specific kit fields */
  extensions: z.record(z.string(), z.unknown()).optional(),
  updatedAt: z.string().optional(),
});

export type Character = z.infer<typeof CharacterSchema>;
export type CharacterAbility = z.infer<typeof CharacterAbilitySchema>;

export const CharacterDatabaseSchema = z.object({
  meta: z.object({
    generatedAt: z.string(),
    count: z.number(),
  }),
  characters: z.array(CharacterSchema),
  byGame: z.record(z.string(), z.array(z.string())),
});
export type CharacterDatabase = z.infer<typeof CharacterDatabaseSchema>;
