/**
 * CANONICAL ATTRIBUTION & LEGAL METADATA REPOSITORY
 *
 * Implements strict compliance:
 * - Proper copyright holder attribution
 * - Official website link
 * - Direct source link & update timestamp
 * - Confidence classification (community vs official)
 * - Clear disclaimer preventing unauthorized claims over third-party assets
 */

import {
  type LegalContentMetadata,
  createDefaultDisclaimer,
} from "../lib/attribution/schema.ts";

export const KNOWN_LEGAL_METADATA: Record<string, LegalContentMetadata> = {
  "elden-ring": {
    entitySlug: "elden-ring",
    entityType: "game",
    copyrightHolder: "FromSoftware, Inc. / Bandai Namco Entertainment Inc.",
    officialWebsite: "https://eldenring.bn-ent.net/en/",
    license: "Hak Cipta Dilindungi (Dokumentasi Referensi Wajar / Transformative Information)",
    dataSource: "Kompilasi wiki komunitas dan dokumentasi gameplay terbuka (Fextralife & ER Wiki)",
    disclaimer: createDefaultDisclaimer("FromSoftware, Inc. / Bandai Namco Entertainment Inc.", false),
    sourceAttribution: {
      source: "Elden Ring Community Wiki & Fextralife",
      sourceUrl: "https://eldenring.wiki.fextralife.com/",
      sourceUpdatedAt: "2026-09-20T12:00:00Z",
      confidence: "community",
      isOfficial: false,
      notes: "Parameter scaling, drop rate, dan atribut bos diverifikasi melalui riset komunitas.",
    },
  },
  hades: {
    entitySlug: "hades",
    entityType: "game",
    copyrightHolder: "Supergiant Games, LLC",
    officialWebsite: "https://www.supergiantgames.com/games/hades",
    license: "Hak Cipta Dilindungi (Dokumentasi Gameplay & Panduan Komunitas)",
    dataSource: "Supergiant Press Kit & Hades Fandom Community Wiki",
    disclaimer: createDefaultDisclaimer("Supergiant Games, LLC", false),
    sourceAttribution: {
      source: "Hades Community Wiki",
      sourceUrl: "https://hades.fandom.com/wiki/Hades_Wiki",
      sourceUpdatedAt: "2026-09-18T10:00:00Z",
      confidence: "community",
      isOfficial: false,
      notes: "Boon scaling dan base weapon damage dikurasi oleh pemain komunitas.",
    },
  },
  "honkai-star-rail": {
    entitySlug: "honkai-star-rail",
    entityType: "game",
    copyrightHolder: "COGNOSPHERE PTE. LTD. / miHoYo",
    officialWebsite: "https://hsr.hoyoverse.com/",
    license: "Hak Cipta Dilindungi (Dokumentasi Database Karakter & Relik)",
    dataSource: "HoYoWiki Community & HoYoverse Public Web Data",
    disclaimer: createDefaultDisclaimer("COGNOSPHERE PTE. LTD. / miHoYo", false),
    sourceAttribution: {
      source: "HoYoWiki Community Database",
      sourceUrl: "https://wiki.hoyolab.com/pc/hsr/home",
      sourceUpdatedAt: "2026-09-22T08:30:00Z",
      confidence: "community",
      isOfficial: false,
      notes: "Statistika base character dan light cone dirangkum dari pengujian publik.",
    },
  },
  celeste: {
    entitySlug: "celeste",
    entityType: "game",
    copyrightHolder: "Maddy Makes Games Inc.",
    officialWebsite: "https://www.celestegame.com/",
    license: "Hak Cipta Dilindungi (Dokumentasi Level & Mechanical Analysis)",
    dataSource: "Celeste Speedrun Community & Official Media Kit",
    disclaimer: createDefaultDisclaimer("Maddy Makes Games Inc.", false),
    sourceAttribution: {
      source: "Celeste Community Speedrun & Archive",
      sourceUrl: "https://celestegame.fandom.com/wiki/Celeste_Wiki",
      sourceUpdatedAt: "2026-09-10T14:00:00Z",
      confidence: "community",
      isOfficial: false,
      notes: "Movement physics and stage strawberries cataloged by speedrun community.",
    },
  },
  "hollow-knight": {
    entitySlug: "hollow-knight",
    entityType: "game",
    copyrightHolder: "Team Cherry Pty Ltd",
    officialWebsite: "https://www.teamcherry.com.au/",
    license: "Hak Cipta Dilindungi (Metroidvania Catalog & Boss Documentation)",
    dataSource: "Team Cherry Press Kit & Hollow Knight Wiki",
    disclaimer: createDefaultDisclaimer("Team Cherry Pty Ltd", false),
    sourceAttribution: {
      source: "Hollow Knight Community Wiki",
      sourceUrl: "https://hollowknight.fandom.com/wiki/Hollow_Knight_Wiki",
      sourceUpdatedAt: "2026-09-12T09:00:00Z",
      confidence: "community",
      isOfficial: false,
      notes: "Charm notches, damage multipliers, and boss phases cataloged by community.",
    },
  },
  balatro: {
    entitySlug: "balatro",
    entityType: "game",
    copyrightHolder: "LocalThunk / Playstack Ltd.",
    officialWebsite: "https://www.playbalatro.com/",
    license: "Hak Cipta Dilindungi (Rogue Deckbuilder Analytical Archive)",
    dataSource: "Balatro Game Client & Community Wiki",
    disclaimer: createDefaultDisclaimer("LocalThunk / Playstack Ltd.", false),
    sourceAttribution: {
      source: "Balatro Community Database",
      sourceUrl: "https://balatrogame.fandom.com/wiki/Balatro_Wiki",
      sourceUpdatedAt: "2026-09-15T16:00:00Z",
      confidence: "community",
      isOfficial: false,
      notes: "Joker probability and ante scoring formulas checked by community members.",
    },
  },
};

/**
 * Resolves legal metadata and source attribution for any entity.
 * Synthesizes compliant metadata if not explicitly in KNOWN_LEGAL_METADATA.
 */
export function getEntityLegalMetadata(
  slug: string,
  entityType: "game" | "character" | "boss" | "weapon" | "guide" | "general" = "game",
  parentGameSlug?: string,
): LegalContentMetadata {
  const normSlug = slug.toLowerCase().trim();

  // 1. Direct hit
  if (KNOWN_LEGAL_METADATA[normSlug]) {
    return KNOWN_LEGAL_METADATA[normSlug];
  }

  // 2. Resolve via parent game if character/boss/weapon/guide
  const gameRef = parentGameSlug?.toLowerCase().trim() || "";
  if (gameRef && KNOWN_LEGAL_METADATA[gameRef]) {
    const parent = KNOWN_LEGAL_METADATA[gameRef];
    return {
      entitySlug: normSlug,
      entityType,
      copyrightHolder: parent.copyrightHolder,
      officialWebsite: parent.officialWebsite,
      license: parent.license,
      dataSource: `${parent.dataSource} (${entityType} archive)`,
      disclaimer: createDefaultDisclaimer(parent.copyrightHolder, parent.sourceAttribution.isOfficial),
      sourceAttribution: {
        ...parent.sourceAttribution,
        notes: `Atribut entitas ${entityType} dikurasi dari dokumentasi permainan ${parent.entitySlug}.`,
      },
    };
  }

  // 3. Fallback compliant generic record with strict disclaimers
  const fallbackHolder = "Pengembang & Penerbit Resmi Terkait";
  return {
    entitySlug: normSlug,
    entityType,
    copyrightHolder: fallbackHolder,
    officialWebsite: "https://walkthruism.atokata.my.id",
    license: "Hak Cipta Dilindungi (Dokumentasi Referensi Gameplay Non-Komersial)",
    dataSource: "Kompilasi data terbuka Walkthruism & editorial komunitas",
    disclaimer: createDefaultDisclaimer(fallbackHolder, false),
    sourceAttribution: {
      source: "Walkthruism Community Knowledge Base",
      sourceUrl: `https://walkthruism.atokata.my.id/${entityType}s/${normSlug}`,
      sourceUpdatedAt: "2026-09-20T00:00:00Z",
      confidence: "community",
      isOfficial: false,
      notes: "Data dihimpun dari kontribusi komunitas riset gameplay terbuka.",
    },
  };
}
