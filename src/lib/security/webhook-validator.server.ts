import { createHmac, timingSafeEqual } from "node:crypto";

export interface WebhookValidationResult {
  valid: boolean;
  statusCode: number;
  error?: string;
  payload?: Record<string, unknown>;
}

// In-memory replay protection cache (stores signature/nonce -> expiry timestamp)
const seenSignatures = new Map<string, number>();

// In-memory sliding window rate limiter (stores IP/client -> array of timestamps)
const rateLimitMap = new Map<string, number[]>();

const MAX_TIMESTAMP_DRIFT_SEC = 300; // 5 minutes max clock drift
const RATE_LIMIT_MAX_REQUESTS = 20; // 20 requests per minute
const RATE_LIMIT_WINDOW_MS = 60_000; // 1 minute window

/**
 * Cleanup expired items from replay cache and rate limit map periodically.
 */
function cleanupSecurityCaches() {
  const now = Date.now();
  for (const [sig, expiry] of seenSignatures.entries()) {
    if (expiry < now) {
      seenSignatures.delete(sig);
    }
  }
  for (const [ip, timestamps] of rateLimitMap.entries()) {
    const valid = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);
    if (!valid.length) {
      rateLimitMap.delete(ip);
    } else {
      rateLimitMap.set(ip, valid);
    }
  }
}

/**
 * Checks and updates rate limit for a client identifier (e.g. IP or token prefix).
 */
export function checkRateLimit(clientKey: string): boolean {
  cleanupSecurityCaches();
  const now = Date.now();
  const timestamps = rateLimitMap.get(clientKey) || [];
  const validTimestamps = timestamps.filter((t) => now - t < RATE_LIMIT_WINDOW_MS);

  if (validTimestamps.length >= RATE_LIMIT_MAX_REQUESTS) {
    return false; // Rate limit exceeded
  }

  validTimestamps.push(now);
  rateLimitMap.set(clientKey, validTimestamps);
  return true;
}

/**
 * Constant-time string equality check to prevent timing attacks.
 */
export function safeCompareStrings(a: string, b: string): boolean {
  if (typeof a !== "string" || typeof b !== "string") return false;
  const bufA = Buffer.from(a, "utf8");
  const bufB = Buffer.from(b, "utf8");
  if (bufA.length !== bufB.length) return false;
  return timingSafeEqual(bufA, bufB);
}

/**
 * Computes HMAC SHA-256 hex digest of string data.
 */
export function computeHmacSha256(data: string, secret: string): string {
  return createHmac("sha256", secret).update(data, "utf8").digest("hex");
}

/**
 * Validates incoming webhook request with:
 * - Method validation (POST only)
 * - Rate limiting
 * - Timestamp freshness check (reject expired / clock skew)
 * - Replay attack prevention (reject seen signatures)
 * - HMAC SHA-256 signature / Bearer token authentication
 * - Payload structure verification
 */
export async function validateSecureWebhookRequest(
  request: Request,
  options: {
    secret?: string;
    requireSignature?: boolean;
    clientIdentifier?: string;
  } = {},
): Promise<WebhookValidationResult> {
  cleanupSecurityCaches();

  // 1. Method Validation
  if (request.method !== "POST") {
    return {
      valid: false,
      statusCode: 405,
      error: `Method '${request.method}' not allowed. Only POST is accepted.`,
    };
  }

  // 2. Client Identification & Rate Limiting
  const clientKey =
    options.clientIdentifier ||
    request.headers.get("x-forwarded-for")?.split(",")[0]?.trim() ||
    request.headers.get("x-real-ip") ||
    "global-webhook-client";

  if (!checkRateLimit(clientKey)) {
    return {
      valid: false,
      statusCode: 429,
      error: "Too Many Requests. Rate limit exceeded for webhook endpoint.",
    };
  }

  // 3. Secret Resolution
  const configuredSecret =
    options.secret ||
    process.env.WALKTRUISM_WEBHOOK_SECRET ||
    process.env.SHEETS_WEBHOOK_SECRET;

  if (!configuredSecret) {
    return {
      valid: false,
      statusCode: 500,
      error: "Webhook configuration error: Server secret is not defined in environment.",
    };
  }

  // 4. Timestamp Validation & Replay Prevention
  const timestampHeader =
    request.headers.get("x-walkthruism-timestamp") ||
    request.headers.get("x-timestamp");

  let parsedTimestampMs: number | null = null;
  if (timestampHeader) {
    const parsed = new Date(timestampHeader).getTime();
    if (!Number.isNaN(parsed)) {
      parsedTimestampMs = parsed;
      const now = Date.now();
      const diffSec = Math.abs(now - parsed) / 1000;

      if (diffSec > MAX_TIMESTAMP_DRIFT_SEC) {
        return {
          valid: false,
          statusCode: 401,
          error: `Expired or invalid timestamp. Clock drift exceeds ${MAX_TIMESTAMP_DRIFT_SEC}s threshold.`,
        };
      }
    }
  }

  // 5. Raw Body Reading & Malformed JSON Protection
  let rawBodyText = "";
  try {
    rawBodyText = await request.text();
  } catch {
    return {
      valid: false,
      statusCode: 400,
      error: "Failed to read request payload body.",
    };
  }

  if (!rawBodyText.trim()) {
    return {
      valid: false,
      statusCode: 400,
      error: "Request body is empty. Valid JSON payload required.",
    };
  }

  let parsedBody: Record<string, unknown>;
  try {
    parsedBody = JSON.parse(rawBodyText) as Record<string, unknown>;
  } catch (err) {
    return {
      valid: false,
      statusCode: 400,
      error: `Malformed JSON payload: ${err instanceof Error ? err.message : String(err)}`,
    };
  }

  // 6. Signature & Authentication Verification
  const signatureHeader =
    request.headers.get("x-walkthruism-signature") ||
    request.headers.get("x-hub-signature-256");
  const authHeader =
    request.headers.get("authorization") ||
    request.headers.get("Authorization");

  let authPassed = false;

  // Case A: HMAC Signature validation (if signature header provided or required)
  if (signatureHeader) {
    const rawSig = signatureHeader.replace(/^sha256=/i, "").trim().toLowerCase();
    const dataToSign = parsedTimestampMs
      ? `${timestampHeader}.${rawBodyText}`
      : rawBodyText;
    const expectedSig = computeHmacSha256(dataToSign, configuredSecret).toLowerCase();

    // Also test raw body without timestamp prefix if sender signed just the body
    const expectedRawSig = computeHmacSha256(rawBodyText, configuredSecret).toLowerCase();

    if (safeCompareStrings(rawSig, expectedSig) || safeCompareStrings(rawSig, expectedRawSig)) {
      authPassed = true;

      // Replay Protection check on valid signature
      if (seenSignatures.has(rawSig)) {
        return {
          valid: false,
          statusCode: 403,
          error: "Replay attack detected: This signature was already used.",
        };
      }
      // Store in replay protection cache with TTL
      seenSignatures.set(rawSig, Date.now() + MAX_TIMESTAMP_DRIFT_SEC * 1000);
    } else {
      return {
        valid: false,
        statusCode: 401,
        error: "Invalid webhook signature (HMAC SHA-256 verification failed).",
      };
    }
  }

  // Case B: Bearer token validation (if signature was not sent)
  if (!authPassed) {
    if (options.requireSignature) {
      return {
        valid: false,
        statusCode: 401,
        error: "Missing required X-Walkthruism-Signature header.",
      };
    }

    if (authHeader) {
      const match = authHeader.match(/^Bearer\s+(.+)$/i);
      if (match && match[1]) {
        const token = match[1].trim();
        if (safeCompareStrings(token, configuredSecret)) {
          authPassed = true;
        }
      }
    }
  }

  if (!authPassed) {
    return {
      valid: false,
      statusCode: 401,
      error: "Unauthorized request: Invalid or missing authorization credentials.",
    };
  }

  // 7. Payload Schema Validation
  if (!parsedBody || typeof parsedBody !== "object" || Array.isArray(parsedBody)) {
    return {
      valid: false,
      statusCode: 400,
      error: "Unexpected payload: Expected root JSON object.",
    };
  }

  if (!parsedBody.data && !parsedBody.games) {
    return {
      valid: false,
      statusCode: 400,
      error: "Unexpected payload: Missing required 'data' or 'games' property in payload.",
    };
  }

  return {
    valid: true,
    statusCode: 200,
    payload: parsedBody,
  };
}
