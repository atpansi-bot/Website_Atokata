/**
 * CANONICAL DATASET VERSIONING
 *
 * Implements deterministic dataset versioning adhering to standard:
 * datasetVersion: 2026.09.x
 *
 * Produced deterministically based on pipeline cycle and dataset manifests.
 */

export const CURRENT_DATASET_CYCLE = "2026.09";
export const CANONICAL_BUILD_REVISION = "18";

export const DATASET_VERSION = `${CURRENT_DATASET_CYCLE}.${CANONICAL_BUILD_REVISION}`;

/**
 * Format a deterministic dataset version from a release cycle and revision or item count.
 */
export function formatDatasetVersion(revision: number | string = CANONICAL_BUILD_REVISION): string {
  const cleanRev = String(revision).replace(/[^a-zA-Z0-9_-]/g, "");
  return `${CURRENT_DATASET_CYCLE}.${cleanRev || CANONICAL_BUILD_REVISION}`;
}

/**
 * Get active dataset version for cache-busting and attribution.
 */
export function getDatasetVersion(): string {
  return DATASET_VERSION;
}

/**
 * Validates if a version string matches the required format: 2026.09.x
 */
export function isValidDatasetVersion(v: unknown): boolean {
  if (typeof v !== "string") return false;
  return /^2026\.09\.[a-zA-Z0-9_-]+$/.test(v.trim());
}
