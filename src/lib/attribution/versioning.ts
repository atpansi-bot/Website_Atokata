/**
 * Dataset version derived from the generated catalog manifest.
 * The pipeline writes catalog.meta.datasetVersion before the application build,
 * so cache keys, UI metadata, and published JSON share one source of truth.
 */
import generatedCatalog from "../../data/walkthruism/generated/catalog.json" with { type: "json" };

type CatalogManifest = { meta?: { datasetVersion?: string } };
const manifest = generatedCatalog as CatalogManifest;
const generatedVersion = manifest.meta?.datasetVersion;
const fallbackDate = new Date();
const fallbackCycle = `${fallbackDate.getUTCFullYear()}.${String(fallbackDate.getUTCMonth() + 1).padStart(2, "0")}`;

export const DATASET_VERSION =
  typeof generatedVersion === "string" && isValidDatasetVersion(generatedVersion)
    ? generatedVersion
    : `${fallbackCycle}.local`;

const [versionYear, versionMonth, versionRevision] = DATASET_VERSION.split(".");
export const CURRENT_DATASET_CYCLE = `${versionYear}.${versionMonth}`;
export const CANONICAL_BUILD_REVISION = versionRevision;

/**
 * Format a version from the active cycle and a supplied revision or digest.
 */
export function formatDatasetVersion(revision: number | string = CANONICAL_BUILD_REVISION): string {
  const cleanRevision = String(revision).replace(/[^a-zA-Z0-9_-]/g, "");
  return `${CURRENT_DATASET_CYCLE}.${cleanRevision || CANONICAL_BUILD_REVISION}`;
}

export function getDatasetVersion(): string {
  return DATASET_VERSION;
}

export function isValidDatasetVersion(value: unknown): boolean {
  return (
    typeof value === "string" &&
    /^\\d{4}\\.(0[1-9]|1[0-2])\\.[a-zA-Z0-9_-]+$/.test(value.trim())
  );
}
