/**
 * GAME-SPECIFIC MODULES ARCHITECTURE & REGISTRY
 *
 * Implements the extensible module system:
 * interface GameModule {
 *   gameId: string;
 *   capabilities: GameCapabilities;
 *   calculators?: CalculationEngine;
 *   entities?: EntityRegistry;
 *   filters?: FilterDefinition[];
 * }
 *
 * New games can be registered dynamically without modifying core architecture.
 */

import type { WtGameCapabilities } from "../types";

export type GameCapabilities = WtGameCapabilities;

export interface CalculationEngine {
  id: string;
  name: string;
  description?: string;
  calculate: (formulaId: string, params: Record<string, number>) => number | Record<string, number>;
  formulas: Record<
    string,
    {
      name: string;
      description?: string;
      parameters: Array<{ name: string; label: string; default: number; min?: number; max?: number }>;
    }
  >;
}

export interface WeaponEntity {
  id: string;
  slug: string;
  name: string;
  type: string;
  rarity?: number | string;
  baseAttack?: number;
  secondaryStat?: string;
  passiveName?: string;
  passiveDescription?: string;
}

export interface BossEntity {
  id: string;
  slug: string;
  name: string;
  category: "boss" | "elite" | "common";
  stages: Array<{ id: string; slug: string; name: string }>;
  drops: Array<{ name: string; rate?: string; quantity?: string }>;
  mechanics: string[];
  weaknesses?: string[];
  counterCharacters?: Array<{ slug: string; name: string }>;
}

export interface StageEntity {
  id: string;
  slug: string;
  name: string;
  region: string;
  recommendedLevel?: number;
  bosses?: string[];
}

export interface CharacterEntity {
  id: string;
  slug: string;
  name: string;
  role: string;
  element?: string;
  weapon?: string;
  rarity?: number | string;
  weapons: Array<{ slug: string; name: string }>;
  materials: Array<{ name: string; quantity?: number; purpose?: string }>;
  bosses: Array<{ slug: string; name: string }>;
  guides: Array<{ slug: string; title: string }>;
  builds: Array<{ name: string; weapon: string; role: string; notes?: string }>;
}

export interface EntityRegistry {
  characters?: CharacterEntity[];
  weapons?: WeaponEntity[];
  bosses?: BossEntity[];
  stages?: StageEntity[];
  materials?: Array<{ id: string; name: string; category?: string }>;
  builds?: Array<{ id: string; title: string; characterSlug: string; details: string }>;
  mechanics?: Array<{ id: string; name: string; description: string }>;
}

export interface FilterDefinition {
  id: string;
  label: string;
  kind: "select" | "multi-select" | "range" | "boolean";
  options?: Array<{ label: string; value: string }>;
  min?: number;
  max?: number;
  capabilityRequired?: keyof GameCapabilities;
}

export interface GameModule {
  gameId: string;
  gameSlug?: string;
  title?: string;
  capabilities: GameCapabilities;
  calculators?: CalculationEngine;
  entities?: EntityRegistry;
  filters?: FilterDefinition[];
}

// ——— REGISTRY SINGLETON ———

class GameModuleRegistry {
  private modules = new Map<string, GameModule>();

  /**
   * Register a new or custom game module without touching core architecture.
   */
  register(module: GameModule): void {
    this.modules.set(module.gameId.toLowerCase(), module);
    if (module.gameSlug && module.gameSlug !== module.gameId) {
      this.modules.set(module.gameSlug.toLowerCase(), module);
    }
  }

  get(gameIdOrSlug: string): GameModule | undefined {
    return this.modules.get(gameIdOrSlug.toLowerCase());
  }

  has(gameIdOrSlug: string): boolean {
    return this.modules.has(gameIdOrSlug.toLowerCase());
  }

  list(): GameModule[] {
    // Unique list by gameId
    const seen = new Set<string>();
    const list: GameModule[] = [];
    for (const mod of this.modules.values()) {
      if (!seen.has(mod.gameId)) {
        seen.add(mod.gameId);
        list.push(mod);
      }
    }
    return list;
  }
}

export const gameModuleRegistry = new GameModuleRegistry();

// ——— BUILT-IN SEED MODULES ———

// 1. Elden Ring Module
gameModuleRegistry.register({
  gameId: "elden-ring",
  gameSlug: "elden-ring",
  title: "Elden Ring",
  capabilities: {
    hasCharacters: true,
    hasWeapons: true,
    hasItems: true,
    hasEnemies: true,
    hasBosses: true,
    hasStages: true,
    hasMaps: true,
    hasLocations: true,
    hasAbilities: true,
    hasClasses: true,
    hasFactions: true,
    hasQuests: true,
    hasGuides: true,
    hasBuilds: true,
    hasTeams: false,
    hasAchievements: true,
    hasCollectibles: true,
    hasMaterials: true,
    hasCrafting: true,
    hasCurrency: true,
    hasElements: false,
    hasBanners: false,
    hasEvents: false,
    hasVersions: true,
    hasPatches: true,
    hasNews: true,
    hasDlc: true,
    hasExpansions: true,
    hasDamageCalculator: true,
    hasVehicles: false,
    hasTracks: false,
    hasLiveries: false,
    hasChampionships: false,
    hasDeck: false,
    hasSkills: true,
    hasEquipment: true,
    hasDungeons: true,
  },
  calculators: {
    id: "elden-ring-scaling",
    name: "Elden Ring Weapon Scaling & Damage",
    calculate: (formulaId, params) => {
      const baseAtk = params.baseAttack || 100;
      const strScaling = (params.strength || 10) * 1.5;
      const dexScaling = (params.dexterity || 10) * 1.2;
      return Math.round(baseAtk + strScaling + dexScaling);
    },
    formulas: {
      physicalDamage: {
        name: "AR Calculation",
        parameters: [
          { name: "baseAttack", label: "Base Weapon Attack", default: 120, min: 50, max: 400 },
          { name: "strength", label: "Strength Stat", default: 40, min: 10, max: 99 },
          { name: "dexterity", label: "Dexterity Stat", default: 40, min: 10, max: 99 },
        ],
      },
    },
  },
  entities: {
    characters: [
      {
        id: "tarnished",
        slug: "tarnished",
        name: "Tarnished",
        role: "Protagonist / Elden Lord Candidate",
        weapons: [
          { slug: "moonveil", name: "Moonveil Katana" },
          { slug: "rivers-of-blood", name: "Rivers of Blood" },
        ],
        materials: [
          { name: "Somber Smithing Stone", quantity: 10, purpose: "Special weapon upgrade" },
          { name: "Golden Seed", quantity: 14, purpose: "Sacred flask upgrade" },
        ],
        bosses: [
          { slug: "margit-the-fell-omen", name: "Margit, the Fell Omen" },
          { slug: "malenia-blade-of-miquella", name: "Malenia, Blade of Miquella" },
        ],
        guides: [
          { slug: "elden-ring-limgrave-opening", title: "Limgrave: pembukaan dan orientasi" },
        ],
        builds: [
          { name: "Rivers of Blood Bleed Build", weapon: "Rivers of Blood", role: "Melee Bleed DPS" },
          { name: "Moonveil Int/Dex Sorcerer", weapon: "Moonveil", role: "Hybrid Caster" },
        ],
      },
    ],
    weapons: [
      {
        id: "moonveil",
        slug: "moonveil",
        name: "Moonveil",
        type: "Katana",
        rarity: "Unique",
        baseAttack: 180,
        secondaryStat: "Intelligence B",
        passiveName: "Transient Moonlight",
        passiveDescription: "Sheathe katana to release horizontal or vertical wave of magic.",
      },
      {
        id: "rivers-of-blood",
        slug: "rivers-of-blood",
        name: "Rivers of Blood",
        type: "Katana",
        rarity: "Unique",
        baseAttack: 186,
        secondaryStat: "Arcane B",
        passiveName: "Corpse Piler",
        passiveDescription: "Unleash rapid successive blood slashing attacks.",
      },
    ],
    bosses: [
      {
        id: "margit-the-fell-omen",
        slug: "margit-the-fell-omen",
        name: "Margit, the Fell Omen",
        category: "boss",
        stages: [{ id: "stormveil-castle", slug: "stormveil-castle", name: "Stormveil Castle Gate" }],
        drops: [
          { name: "Talisman Pouch", rate: "100%", quantity: "1" },
          { name: "Runes", rate: "100%", quantity: "12,000" },
        ],
        mechanics: [
          "Delayed Overhead Cane Slam",
          "Golden Throwing Daggers",
          "Phase 2 Holy Great Hammer Swing",
          "Poise Stagger Vulnerability",
        ],
        weaknesses: ["Bleed", "Frostbite", "Standard Physical"],
        counterCharacters: [{ slug: "tarnished", name: "Tarnished" }],
      },
      {
        id: "malenia-blade-of-miquella",
        slug: "malenia-blade-of-miquella",
        name: "Malenia, Blade of Miquella",
        category: "boss",
        stages: [{ id: "haligtree", slug: "haligtree", name: "Elphael, Brace of the Haligtree" }],
        drops: [
          { name: "Remembrance of the Rot Goddess", rate: "100%", quantity: "1" },
          { name: "Malenia's Great Rune", rate: "100%", quantity: "1" },
        ],
        mechanics: [
          "Lifesteal on Hit (even through shields)",
          "Waterfowl Dance Triple Flurry",
          "Phase 2 Scarlet Rot Aeonia Bloom",
          "Clones Phantom Assault",
        ],
        weaknesses: ["Frostbite", "Fire", "Poise Break"],
        counterCharacters: [{ slug: "tarnished", name: "Tarnished" }],
      },
    ],
    stages: [
      { id: "stormveil-castle", slug: "stormveil-castle", name: "Stormveil Castle", region: "Limgrave" },
      { id: "haligtree", slug: "haligtree", name: "Miquella's Haligtree", region: "Consecrated Snowfield" },
    ],
  },
  filters: [
    {
      id: "weapon",
      label: "Weapon Type",
      kind: "select",
      options: [
        { label: "Colossal Sword", value: "colossal-sword" },
        { label: "Katana", value: "katana" },
        { label: "Straight Sword", value: "straight-sword" },
        { label: "Staff", value: "staff" },
        { label: "Curved Greatsword", value: "curved-greatsword" },
      ],
      capabilityRequired: "hasWeapons",
    },
    {
      id: "class",
      label: "Starting Class",
      kind: "select",
      options: [
        { label: "Vagabond", value: "vagabond" },
        { label: "Samurai", value: "samurai" },
        { label: "Astrologer", value: "astrologer" },
        { label: "Hero", value: "hero" },
        { label: "Wretch", value: "wretch" },
      ],
      capabilityRequired: "hasClasses",
    },
    {
      id: "bossMechanic",
      label: "Boss Mechanic",
      kind: "select",
      options: [
        { label: "Multi-phase", value: "multi-phase" },
        { label: "Status Effect (Rot/Poison)", value: "status-effect" },
        { label: "High Poise", value: "high-poise" },
        { label: "Aerial Flight", value: "aerial" },
      ],
      capabilityRequired: "hasBosses",
    },
  ],
});

// 2. Hades Module
gameModuleRegistry.register({
  gameId: "hades",
  gameSlug: "hades",
  title: "Hades",
  capabilities: {
    hasCharacters: true,
    hasWeapons: true,
    hasItems: true,
    hasEnemies: true,
    hasBosses: true,
    hasStages: true,
    hasMaps: true,
    hasLocations: true,
    hasAbilities: true,
    hasClasses: false,
    hasFactions: true,
    hasQuests: true,
    hasGuides: true,
    hasBuilds: true,
    hasTeams: false,
    hasAchievements: true,
    hasCollectibles: true,
    hasMaterials: true,
    hasCrafting: false,
    hasCurrency: true,
    hasElements: false,
    hasBanners: false,
    hasEvents: false,
    hasVersions: true,
    hasPatches: true,
    hasNews: true,
    hasDlc: false,
    hasExpansions: false,
    hasDamageCalculator: true,
    hasVehicles: false,
    hasTracks: false,
    hasLiveries: false,
    hasChampionships: false,
    hasDeck: false,
    hasSkills: true,
    hasEquipment: true,
    hasDungeons: true,
  },
  entities: {
    characters: [
      {
        id: "zagreus",
        slug: "zagreus",
        name: "Zagreus",
        role: "Prince of the Underworld",
        weapons: [
          { slug: "stygius", name: "Stygius, Blade of the Underworld" },
          { slug: "varatha", name: "Varatha, the Eternal Spear" },
        ],
        materials: [
          { name: "Darkness", quantity: 500, purpose: "Mirror of Night upgrades" },
          { name: "Titan Blood", quantity: 5, purpose: "Weapon Aspect unlocks" },
        ],
        bosses: [
          { slug: "megaera", name: "Megaera the Fury" },
          { slug: "hades-lord", name: "Hades, Lord of the Dead" },
        ],
        guides: [
          { slug: "hades-tartarus-first-clear", title: "Tartarus: rute escape pertama" },
        ],
        builds: [
          { name: "Aspect of Nemesis Crit Sword", weapon: "Stygius", role: "Critical Burst Melee" },
          { name: "Heart-Seeker Chiron Bow", weapon: "Coronacht", role: "Homing Special Dps" },
        ],
      },
    ],
    weapons: [
      {
        id: "stygius",
        slug: "stygius",
        name: "Stygius",
        type: "Sword",
        rarity: "Infernal Arm",
        baseAttack: 20,
        passiveName: "Aspect of Zagreus",
        passiveDescription: "Bonus attack & move speed.",
      },
    ],
    bosses: [
      {
        id: "megaera",
        slug: "megaera",
        name: "Megaera the Fury",
        category: "boss",
        stages: [{ id: "tartarus", slug: "tartarus", name: "Chamber of Tartarus" }],
        drops: [{ name: "Titan Blood", rate: "100%", quantity: "1" }],
        mechanics: ["Whip Slash Combo", "Wing Torment Ring", "Skull Projectile Volley"],
        counterCharacters: [{ slug: "zagreus", name: "Zagreus" }],
      },
      {
        id: "hades-lord",
        slug: "hades-lord",
        name: "Hades, Lord of the Dead",
        category: "boss",
        stages: [{ id: "surface", slug: "surface", name: "Underworld Surface Gate" }],
        drops: [{ name: "Titan Blood", rate: "100%", quantity: "1" }],
        mechanics: ["Gungnir Spear Sweep", "Boiling Blood Skulls", "Invisibility Ambush", "Laser Beam Barrage"],
        counterCharacters: [{ slug: "zagreus", name: "Zagreus" }],
      },
    ],
    stages: [
      { id: "tartarus", slug: "tartarus", name: "Tartarus", region: "Lower Underworld" },
      { id: "asphodel", slug: "asphodel", name: "Asphodel", region: "Lava Plains" },
    ],
  },
  filters: [
    {
      id: "weapon",
      label: "Infernal Arm",
      kind: "select",
      options: [
        { label: "Stygius (Blade)", value: "stygius" },
        { label: "Varatha (Spear)", value: "varatha" },
        { label: "Aegis (Shield)", value: "aegis" },
        { label: "Coronacht (Bow)", value: "coronacht" },
        { label: "Malphon (Fists)", value: "malphon" },
        { label: "Exagryph (Rail)", value: "exagryph" },
      ],
      capabilityRequired: "hasWeapons",
    },
  ],
});

// 3. Honkai: Star Rail Module
gameModuleRegistry.register({
  gameId: "honkai-star-rail",
  gameSlug: "honkai-star-rail",
  title: "Honkai: Star Rail",
  capabilities: {
    hasCharacters: true,
    hasWeapons: true,
    hasItems: true,
    hasEnemies: true,
    hasBosses: true,
    hasStages: true,
    hasMaps: true,
    hasLocations: true,
    hasAbilities: true,
    hasClasses: true,
    hasFactions: true,
    hasQuests: true,
    hasGuides: true,
    hasBuilds: true,
    hasTeams: true,
    hasAchievements: true,
    hasCollectibles: true,
    hasMaterials: true,
    hasCrafting: true,
    hasCurrency: true,
    hasElements: true,
    hasBanners: true,
    hasEvents: true,
    hasVersions: true,
    hasPatches: true,
    hasNews: true,
    hasDlc: false,
    hasExpansions: false,
    hasDamageCalculator: true,
    hasVehicles: false,
    hasTracks: false,
    hasLiveries: false,
    hasChampionships: false,
    hasDeck: false,
    hasSkills: true,
    hasEquipment: true,
    hasDungeons: true,
  },
  filters: [
    {
      id: "element",
      label: "Element",
      kind: "select",
      options: [
        { label: "Lightning", value: "lightning" },
        { label: "Imaginary", value: "imaginary" },
        { label: "Quantum", value: "quantum" },
        { label: "Fire", value: "fire" },
        { label: "Ice", value: "ice" },
        { label: "Wind", value: "wind" },
        { label: "Physical", value: "physical" },
      ],
      capabilityRequired: "hasElements",
    },
    {
      id: "class",
      label: "Path (Class)",
      kind: "select",
      options: [
        { label: "Nihility", value: "nihility" },
        { label: "Preservation", value: "preservation" },
        { label: "Destruction", value: "destruction" },
        { label: "Hunt", value: "hunt" },
        { label: "Erudition", value: "erudition" },
        { label: "Harmony", value: "harmony" },
        { label: "Abundance", value: "abundance" },
      ],
      capabilityRequired: "hasClasses",
    },
    {
      id: "rarity",
      label: "Rarity",
      kind: "select",
      options: [
        { label: "5-Star", value: "5" },
        { label: "4-Star", value: "4" },
      ],
      capabilityRequired: "hasCharacters",
    },
    {
      id: "banner",
      label: "Banner Availability",
      kind: "select",
      options: [
        { label: "Limited Event Warp", value: "limited" },
        { label: "Regular Stellar Warp", value: "standard" },
      ],
      capabilityRequired: "hasBanners",
    },
  ],
});
