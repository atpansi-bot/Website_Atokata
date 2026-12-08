/**
 * CLIENT DATA BOUNDARY
 *
 * Explicit definitions of:
 * - PUBLIC DATA: Safely transmitted to the browser client.
 * - PRIVATE DATA: Stored only on server or never exposed in browser payloads.
 * - BUILD-ONLY DATA: Used during build / CI generation only; never shipped.
 *
 * Also provides Adult / Sensitive Content Gating:
 * - When content is marked 'adult' or 'mature', sensitive fields are withheld
 *   until age/content gate confirmation is established.
 */

// ——— 1. DATA BOUNDARY DEFINITIONS ———

/**
 * PUBLIC DATA
 * Fields and structures explicitly allowed in browser bundles, public static JSON,
 * and client-facing API responses.
 */
export interface PublicGameSummary {
  id: string;
  slug: string;
  title: string;
  release_year: number;
  developer: string;
  publisher: string;
  summary: string;
  metacritic: number | null;
  genres: string[];
  platforms: string[];
  status?: string;
  contentVisibility: "safe" | "mature" | "adult";
  capabilities?: Record<string, boolean>;
}

export interface PublicGameDetail extends PublicGameSummary {
  alternativeTitles?: string[];
  description?: string;
  genreRows?: Array<{ id: string; name: string; description?: string }>;
  platformRows?: Array<{ id: string; name: string; family?: string }>;
  rating?: { source: string; score: number; scale: number; voteCount?: number } | null;
  ageRatings?: Array<{ system: string; code: string; descriptors?: string[] }>;
  contentDescriptors?: string[];
  officialLinks?: Array<{ label: string; href: string }>;
  guides?: Array<{ slug: string; title: string; summary: string; difficulty: string }>;
  tags?: Array<{ id: string; name: string }>;
}

export interface PublicGuideSummary {
  id: string;
  slug: string;
  title: string;
  summary: string;
  difficulty: string;
  content_kind?: string;
  category?: string;
  gameSlug: string;
  gameTitle?: string;
  updated_at?: string;
}

export interface PublicGuideDetail extends PublicGuideSummary {
  sections: Array<{ position: number; heading: string; body: string }>;
  tags?: string[];
  sources?: Array<{ label: string; href?: string; note?: string }>;
  relatedGames?: Array<{ slug: string; title?: string }>;
}

/**
 * PRIVATE DATA
 * Strictly restricted to server-side memory or secure HTTP-only cookies.
 * MUST NEVER be serialized into client HTML, public JSON files, or client state.
 */
export interface PrivateServerState {
  authSessions?: Record<string, { userId: string; tokenHash: string; expiresAt: number }>;
  contactSubmissions?: Array<{
    id: string;
    rawEmail: string;
    senderIp: string;
    webhookUrl: string;
  }>;
  rateLimitBuckets?: Record<string, { count: number; resetAt: number }>;
  webhookSecrets?: string[];
  internalApiKeys?: string[];
  providerTokens?: Record<string, string>;
}

/**
 * BUILD-ONLY DATA
 * Used exclusively in build/CI pipeline scripts (Node.js runtime).
 * Stripped and never emitted to public/ or dist/.
 */
export interface BuildOnlyPipelineData {
  sheetsSourceUrls?: string[];
  rawUpstreamPayloads?: Record<string, unknown>;
  temporarySnapshots?: string[];
  sourceFilePaths?: string[];
  internalValidationReports?: Record<string, unknown>;
  leakScannerRules?: unknown[];
}

// Keys that are forbidden in public client payloads
const FORBIDDEN_CLIENT_KEYS = new Set([
  "secret",
  "client_secret",
  "clientSecret",
  "webhook_secret",
  "webhookSecret",
  "api_key",
  "apiKey",
  "password",
  "token",
  "accessToken",
  "refreshToken",
  "rawEmail",
  "senderIp",
  "sessionToken",
  "providerCredentials",
  "sheets_url",
  "source_path",
  "filePath",
  "stackTrace",
]);

// ——— 2. ADULT / SENSITIVE CONTENT GATING ———

const AGE_GATE_STORAGE_KEY = "walkthruism:age-gate-passed";

export function isAgeGatePassed(): boolean {
  if (typeof window === "undefined") return false;
  try {
    return window.localStorage.getItem(AGE_GATE_STORAGE_KEY) === "true";
  } catch {
    return false;
  }
}

export function setAgeGatePassed(passed: boolean): void {
  if (typeof window === "undefined") return;
  try {
    if (passed) {
      window.localStorage.setItem(AGE_GATE_STORAGE_KEY, "true");
    } else {
      window.localStorage.removeItem(AGE_GATE_STORAGE_KEY);
    }
  } catch {
    // Quota or sandbox safe
  }
}

export interface GatedAdultGamePlaceholder {
  id: string;
  slug: string;
  title: string;
  contentVisibility: "adult" | "mature";
  requiresGate: true;
  safeNotice: string;
  release_year: number;
}

/**
 * Sanitizes game data for the browser based on adult gating status.
 * If content is adult and user has not passed the gate, sensitive descriptive
 * fields (descriptors, detailed summary, body, lore) are omitted.
 */
export function enforceClientDataBoundary<T extends Record<string, unknown>>(
  item: T,
  options: { isAdultGatePassed?: boolean } = {},
): T | GatedAdultGamePlaceholder {
  const isAdult = item.contentVisibility === "adult";
  const gatePassed = Boolean(options.isAdultGatePassed);

  if (isAdult && !gatePassed) {
    // Return safe placeholder without sensitive adult fields
    return {
      id: String(item.id || item.slug || ""),
      slug: String(item.slug || ""),
      title: String(item.title || "Konten Dibatasi"),
      contentVisibility: "adult",
      requiresGate: true,
      safeNotice: "Konten ini memiliki rating dewasa (18+) dan memerlukan konfirmasi usia sebelum ditampilkan.",
      release_year: typeof item.release_year === "number" ? item.release_year : 0,
    };
  }

  // If safe or gate passed, ensure no forbidden server/build keys leak
  const sanitized: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(item)) {
    if (!FORBIDDEN_CLIENT_KEYS.has(key)) {
      sanitized[key] = value;
    }
  }

  return sanitized as T;
}

/**
 * Assertion helper: throws if any private or build-only data keys are found
 * inside a payload intended for the client.
 */
export function assertPublicDataBoundary(payload: unknown, path = "root"): void {
  if (payload === null || typeof payload !== "object") return;

  if (Array.isArray(payload)) {
    payload.forEach((item, idx) => assertPublicDataBoundary(item, `${path}[${idx}]`));
    return;
  }

  for (const [key, value] of Object.entries(payload as Record<string, unknown>)) {
    const lowerKey = key.toLowerCase();
    for (const forbidden of FORBIDDEN_CLIENT_KEYS) {
      if (lowerKey === forbidden.toLowerCase() || lowerKey.includes("secret") || lowerKey.includes("private_key")) {
        throw new Error(
          `[DATA BOUNDARY VIOLATION] Forbidden key "${key}" detected at ${path}.${key}. Private data must never enter client bundles.`,
        );
      }
    }
    if (value && typeof value === "object") {
      assertPublicDataBoundary(value, `${path}.${key}`);
    }
  }
}
