import test from "node:test";
import assert from "node:assert/strict";
import {
  gameModuleRegistry,
  type GameModule,
  type GameCapabilities,
} from "./game-module.ts";

test("GameModule - Module registry allows registering and querying custom game modules without core changes", () => {
  const customModule: GameModule = {
    gameId: "custom-action-rpg",
    gameSlug: "custom-action-rpg",
    title: "Custom Action RPG",
    capabilities: {
      hasCharacters: true,
      hasWeapons: true,
      hasItems: false,
      hasEnemies: true,
      hasBosses: true,
      hasStages: true,
      hasMaps: false,
      hasLocations: true,
      hasAbilities: true,
      hasClasses: false,
      hasFactions: false,
      hasQuests: true,
      hasGuides: true,
      hasBuilds: true,
      hasTeams: false,
      hasAchievements: true,
      hasCollectibles: false,
      hasMaterials: true,
      hasCrafting: false,
      hasCurrency: true,
      hasElements: true,
      hasBanners: false,
      hasEvents: false,
      hasVersions: true,
      hasPatches: false,
      hasNews: false,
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
      hasDungeons: false,
    },
    calculators: {
      id: "custom-calc",
      name: "Custom Power Multiplier",
      calculate: (formulaId, params) => {
        return (params.base || 10) * (params.multiplier || 2);
      },
      formulas: {
        power: {
          name: "Power Formula",
          parameters: [
            { name: "base", label: "Base Power", default: 10 },
            { name: "multiplier", label: "Multiplier", default: 2 },
          ],
        },
      },
    },
    entities: {
      characters: [
        {
          id: "custom-hero",
          slug: "custom-hero",
          name: "Custom Hero",
          role: "Warrior",
          weapons: [{ slug: "custom-sword", name: "Custom Sword" }],
          materials: [{ name: "Hero Ingot", quantity: 5 }],
          bosses: [{ slug: "custom-boss", name: "Custom Boss" }],
          guides: [{ slug: "custom-guide", title: "Custom Guide" }],
          builds: [{ name: "Strength Burst", weapon: "custom-sword", role: "DPS" }],
        },
      ],
      weapons: [
        {
          id: "custom-sword",
          slug: "custom-sword",
          name: "Custom Sword",
          type: "Sword",
          baseAttack: 150,
        },
      ],
      bosses: [
        {
          id: "custom-boss",
          slug: "custom-boss",
          name: "Custom Boss",
          category: "boss",
          stages: [{ id: "custom-stage", slug: "custom-stage", name: "Tower" }],
          drops: [{ name: "Rare Gem", rate: "100%" }],
          mechanics: ["Sweep Attack", "Ground Slam"],
        },
      ],
    },
    filters: [
      {
        id: "element",
        label: "Elemental Type",
        kind: "select",
        capabilityRequired: "hasElements",
        options: [
          { label: "Fire", value: "fire" },
          { label: "Ice", value: "ice" },
        ],
      },
      {
        id: "class",
        label: "Character Class",
        kind: "select",
        capabilityRequired: "hasClasses",
        options: [{ label: "Knight", value: "knight" }],
      },
    ],
  };

  // Register dynamic module
  gameModuleRegistry.register(customModule);

  const retrieved = gameModuleRegistry.get("custom-action-rpg");
  assert.ok(retrieved);
  assert.equal(retrieved.gameId, "custom-action-rpg");
  assert.equal(retrieved.title, "Custom Action RPG");

  // Verify calculator execution
  assert.ok(retrieved.calculators);
  const result = retrieved.calculators.calculate("power", { base: 20, multiplier: 3 });
  assert.equal(result, 60);

  // Verify entities
  assert.equal(retrieved.entities?.characters?.length, 1);
  assert.equal(retrieved.entities?.characters?.[0]?.name, "Custom Hero");
  assert.equal(retrieved.entities?.weapons?.length, 1);
  assert.equal(retrieved.entities?.bosses?.length, 1);

  // Verify game-specific filter capability filtering:
  // "element" requires hasElements (which is true)
  // "class" requires hasClasses (which is false)
  const activeFilters = (retrieved.filters || []).filter(
    (f) => !f.capabilityRequired || Boolean(retrieved.capabilities[f.capabilityRequired]),
  );
  assert.equal(activeFilters.length, 1);
  assert.equal(activeFilters[0]?.id, "element");
});

test("GameModule - Seed modules Elden Ring, Hades, and Star Rail are registered and verified", () => {
  const elden = gameModuleRegistry.get("elden-ring");
  assert.ok(elden);
  assert.equal(elden.capabilities.hasWeapons, true);
  assert.equal(elden.capabilities.hasClasses, true);
  assert.ok(elden.entities?.weapons?.length);
  assert.ok(elden.entities?.bosses?.length);

  const hades = gameModuleRegistry.get("hades");
  assert.ok(hades);
  assert.equal(hades.capabilities.hasWeapons, true);
  assert.equal(hades.capabilities.hasClasses, false);

  const starRail = gameModuleRegistry.get("honkai-star-rail");
  assert.ok(starRail);
  assert.equal(starRail.capabilities.hasElements, true);
  assert.equal(starRail.capabilities.hasBanners, true);
});
