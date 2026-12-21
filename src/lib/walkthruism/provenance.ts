export type CatalogProvenance = {
  generatedAt: string | null;
  sourceUpdatedAt: string | null;
  datasetVersion: string | null;
  ingestionSource: string | null;
  freshness: string | null;
  sourceStatus: string | null;
  freshnessWindowDays: number | null;
  isSnapshotFallback: boolean;
  freshnessWarning: string | null;
  completeGameRecords: number | null;
  totalGames: number | null;
  gameCompletenessPercent: number | null;
  ratedGames: number | null;
  totalRatings: number | null;
  guidesWithReferences: number | null;
  totalGuides: number | null;
};

function readString(
  record: Record<string, unknown>,
  key: string,
): string | null {
  const value = record[key];
  return typeof value === "string" && value.trim().length > 0 ? value : null;
}

export function normalizeCatalogProvenance(
  value: unknown,
): CatalogProvenance | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return null;
  const record = value as Record<string, unknown>;
  const generatedAt = readString(record, "generatedAt");
  const sourceUpdatedAt = readString(record, "sourceUpdatedAt");
  const datasetVersion = readString(record, "datasetVersion");
  const ingestionSource =
    readString(record, "ingestionSource") ??
    readString(record, "primarySource");
  const freshness = readString(record, "freshness");
  const sourceStatus = readString(record, "sourceStatus");
  const freshnessWarning =
    readString(record, "freshnessWarning") ?? readString(record, "warning");
  const window = record.freshnessWindowDays;
  const quality =
    record.dataQuality &&
    typeof record.dataQuality === "object" &&
    !Array.isArray(record.dataQuality)
      ? (record.dataQuality as Record<string, unknown>)
      : {};
  const gameQuality =
    quality.games &&
    typeof quality.games === "object" &&
    !Array.isArray(quality.games)
      ? (quality.games as Record<string, unknown>)
      : {};
  const optionalFields =
    quality.optionalFields &&
    typeof quality.optionalFields === "object" &&
    !Array.isArray(quality.optionalFields)
      ? (quality.optionalFields as Record<string, unknown>)
      : {};
  const ratingQuality =
    optionalFields.metacritic &&
    typeof optionalFields.metacritic === "object" &&
    !Array.isArray(optionalFields.metacritic)
      ? (optionalFields.metacritic as Record<string, unknown>)
      : {};
  const guideQuality =
    quality.guides &&
    typeof quality.guides === "object" &&
    !Array.isArray(quality.guides)
      ? (quality.guides as Record<string, unknown>)
      : {};
  const asNumber = (value: unknown) =>
    typeof value === "number" && Number.isFinite(value) && value >= 0
      ? value
      : null;

  if (
    !generatedAt &&
    !sourceUpdatedAt &&
    !datasetVersion &&
    !ingestionSource &&
    !sourceStatus
  ) {
    return null;
  }

  return {
    generatedAt,
    sourceUpdatedAt,
    datasetVersion,
    ingestionSource,
    freshness,
    sourceStatus,
    freshnessWindowDays:
      typeof window === "number" && Number.isFinite(window) && window >= 0
        ? window
        : null,
    isSnapshotFallback: record.isSnapshotFallback === true,
    freshnessWarning,
    completeGameRecords: asNumber(gameQuality.completeRecords),
    totalGames: asNumber(gameQuality.total),
    gameCompletenessPercent: asNumber(gameQuality.completePercent),
    ratedGames: asNumber(ratingQuality.available),
    totalRatings:
      asNumber(ratingQuality.available) !== null &&
      asNumber(ratingQuality.unavailable) !== null
        ? asNumber(ratingQuality.available)! +
          asNumber(ratingQuality.unavailable)!
        : null,
    guidesWithReferences: asNumber(guideQuality.withReferences),
    totalGuides: asNumber(guideQuality.total),
  };
}
