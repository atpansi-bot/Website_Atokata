/**
 * SOURCE ATTRIBUTION & LEGAL / CONTENT HANDLING SCHEMA
 *
 * Implements strict data provenance and intellectual property governance:
 * - source
 * - sourceUrl
 * - sourceUpdatedAt
 * - confidence
 * - copyrightHolder
 * - officialWebsite
 * - license
 * - dataSource
 * - disclaimer (explicit non-ownership of third-party IP)
 */

export type AttributionConfidence = "official" | "verified" | "community" | "provisional";

export interface ExternalSourceAttribution {
  /** Name of the origin source (e.g. "Elden Ring Community Documentation") */
  source: string;
  /** Direct URL to documentation or source record */
  sourceUrl: string;
  /** ISO 8601 date when the source was last verified or pulled */
  sourceUpdatedAt: string;
  /** Confidence classification */
  confidence: AttributionConfidence;
  /** Explicitly marks whether data originates from an official publisher or community API */
  isOfficial: boolean;
  /** Descriptive notes regarding source scope or quirks */
  notes?: string;
}

export interface LegalContentMetadata {
  /** Entity identifier or slug */
  entitySlug: string;
  /** Entity type classification */
  entityType: "game" | "character" | "boss" | "weapon" | "guide" | "general";
  /** External source attribution details */
  sourceAttribution: ExternalSourceAttribution;
  /** Legal copyright holder (e.g. "FromSoftware, Inc. / Bandai Namco Entertainment Inc.") */
  copyrightHolder: string;
  /** Official website of publisher or developer */
  officialWebsite: string;
  /** Applicable license or fair use status */
  license: string;
  /** Data collection methodology description */
  dataSource: string;
  /** Explicit intellectual property non-claim disclaimer */
  disclaimer: string;
}

/**
 * Validates that an attribution record complies with all mandatory fields.
 */
export function isValidAttribution(attr: unknown): attr is ExternalSourceAttribution {
  if (!attr || typeof attr !== "object") return false;
  const a = attr as Partial<ExternalSourceAttribution>;
  return (
    typeof a.source === "string" &&
    a.source.length > 0 &&
    typeof a.sourceUrl === "string" &&
    a.sourceUrl.startsWith("http") &&
    typeof a.sourceUpdatedAt === "string" &&
    typeof a.confidence === "string" &&
    typeof a.isOfficial === "boolean"
  );
}

/**
 * Standard legal disclaimer template for games and interactive entities.
 */
export function createDefaultDisclaimer(copyrightHolder: string, isOfficial: boolean): string {
  const base = `Seluruh hak cipta, merek dagang, nama permainan, dan materi terkait adalah milik eksklusif ${copyrightHolder}.`;
  const claim = "Platform ini menyajikan data semata-mata untuk tujuan dokumentasi informatif, edukasi gameplay, dan referensi non-komersial, serta secara tegas tidak mengklaim kepemilikan atas kekayaan intelektual pihak ketiga.";
  const sourceNote = isOfficial
    ? "Data ini diverifikasi dari publikasi resmi."
    : "Data ini dihimpun dari kontribusi komunitas riset gameplay dan bukan merupakan pernyataan resmi penerbit.";
  return `${base} ${claim} ${sourceNote}`;
}
