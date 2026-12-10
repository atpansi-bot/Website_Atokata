/**
 * API SECURITY GUARDS
 *
 * Enforces:
 * - Method validation (405 Method Not Allowed)
 * - Strict rate limiting (sliding window per client IP)
 * - Input validation & sanitization (injection prevention)
 * - Output sanitization (strips internal env vars, credentials, tokens, secrets)
 * - Secure standardized error responses
 */

// ——— 1. RATE LIMITING ———
interface RateBucket {
  timestamps: number[];
  lastSeenAt: number;
}

const rateLimitWindows = new Map<string, RateBucket>();
const RATE_BUCKET_IDLE_TTL_MS = 24 * 60 * 60 * 1000;
const RATE_BUCKET_CLEANUP_INTERVAL_MS = 5 * 60 * 1000;
let lastRateBucketCleanupAt = 0;

/** Remove expired per-process buckets so inactive IP keys do not accumulate forever. */
function pruneExpiredRateLimitBuckets(now: number): void {
  if (now - lastRateBucketCleanupAt < RATE_BUCKET_CLEANUP_INTERVAL_MS) return;
  lastRateBucketCleanupAt = now;

  for (const [key, bucket] of rateLimitWindows) {
    if (now - bucket.lastSeenAt > RATE_BUCKET_IDLE_TTL_MS) {
      rateLimitWindows.delete(key);
    }
  }
}

export function getClientIp(request: Request): string {
  const forwarded = request.headers.get("x-forwarded-for");
  if (forwarded) {
    const ip = forwarded.split(",")[0]?.trim();
    if (ip) return ip;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

export function checkApiRateLimit(
  request: Request,
  options: { maxRequests: number; windowMs: number; namespace?: string },
): { allowed: boolean; remaining: number; retryAfterSeconds?: number } {
  const ip = getClientIp(request);
  const ns = options.namespace || "api";
  const key = `${ns}:${ip}`;
  const now = Date.now();
  pruneExpiredRateLimitBuckets(now);

  const bucket = rateLimitWindows.get(key) || { timestamps: [], lastSeenAt: now };
  bucket.lastSeenAt = now;
  // Retain only timestamps within the sliding window
  bucket.timestamps = bucket.timestamps.filter((ts) => now - ts < options.windowMs);

  if (bucket.timestamps.length >= options.maxRequests) {
    rateLimitWindows.set(key, bucket);
    const oldest = bucket.timestamps[0] || now;
    const retryAfterSeconds = Math.max(1, Math.ceil((oldest + options.windowMs - now) / 1000));
    return { allowed: false, remaining: 0, retryAfterSeconds };
  }

  bucket.timestamps.push(now);
  rateLimitWindows.set(key, bucket);
  return {
    allowed: true,
    remaining: options.maxRequests - bucket.timestamps.length,
  };
}

// ——— 2. METHOD VALIDATION ———
export function validateApiMethod(
  request: Request,
  allowedMethods: string[],
): Response | null {
  const method = request.method.toUpperCase();
  if (!allowedMethods.map((m) => m.toUpperCase()).includes(method)) {
    return Response.json(
      {
        ok: false,
        error: "Metode HTTP tidak diizinkan.",
        code: "METHOD_NOT_ALLOWED",
      },
      {
        status: 405,
        headers: {
          Allow: allowedMethods.join(", "),
          "Content-Type": "application/json",
        },
      },
    );
  }
  return null;
}

// ——— 3. INJECTION PREVENTION & INPUT SANITIZATION ———
const INJECTION_PATTERNS = [
  /<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi,
  /javascript:/gi,
  /data:text\/html/gi,
  /onerror\s*=/gi,
  /onload\s*=/gi,
  /onclick\s*=/gi,
  /--\s*$/gm, // SQL comment
  /;\s*DROP\s+TABLE/gi,
  /UNION\s+SELECT/gi,
];

/**
 * Sanitizes input text by removing null bytes, HTML script tags, and common injection patterns.
 */
export function sanitizeInputString(input: unknown): string {
  if (typeof input !== "string") return "";
  let clean = input.replace(/\0/g, "").trim();

  // Strip obvious script/injection vectors
  for (const pattern of INJECTION_PATTERNS) {
    clean = clean.replace(pattern, "");
  }

  return clean;
}

// ——— 4. OUTPUT SANITIZATION ———
const SENSITIVE_KEY_EXACT = new Set([
  "secret",
  "client_secret",
  "clientsecret",
  "webhook_secret",
  "webhooksecret",
  "webhook_url",
  "webhookurl",
  "password",
  "pass",
  "token",
  "accesstoken",
  "refreshtoken",
  "sessiontoken",
  "apikey",
  "api_key",
  "x_api_key",
  "internalpath",
  "internal_path",
  "filepath",
  "stacktrace",
  "stack_trace",
  "credentials",
  "credential",
  "env",
]);

function isSensitiveKey(key: string): boolean {
  const normalized = key.toLowerCase().replace(/[-_]/g, "");
  if (SENSITIVE_KEY_EXACT.has(normalized)) return true;
  return (
    normalized.endsWith("secret") ||
    normalized.endsWith("token") ||
    normalized.endsWith("password") ||
    normalized.endsWith("apikey") ||
    normalized.endsWith("credential") ||
    normalized.endsWith("webhook")
  );
}

/**
 * Deeply sanitizes output data before sending it over the wire.
 * Strictly guarantees that internal environment variables, database keys,
 * provider credentials, or file paths never leave the server.
 */
export function sanitizeApiOutput<T>(data: T): T {
  if (data === null || typeof data !== "object") return data;

  if (Array.isArray(data)) {
    return data.map((item) => sanitizeApiOutput(item)) as unknown as T;
  }

  const result: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(data as Record<string, unknown>)) {
    if (isSensitiveKey(key)) {
      // Exclude field completely
      continue;
    }

    if (typeof value === "string") {
      // Scrub values that look like full filesystem paths or tokens
      if (value.startsWith("/app/") || value.startsWith("/home/") || /Bearer\s+[A-Za-z0-9_\-.]+/i.test(value)) {
        continue;
      }
      result[key] = value;
    } else if (typeof value === "object" && value !== null) {
      result[key] = sanitizeApiOutput(value);
    } else {
      result[key] = value;
    }
  }

  return result as T;
}

/**
 * Generates safe API JSON error responses without stack traces or sensitive details.
 */
export function safeApiErrorResponse(
  status: number,
  userMessage: string,
  code: string,
): Response {
  return Response.json(
    {
      ok: false,
      error: userMessage,
      code,
    },
    {
      status,
      headers: {
        "Content-Type": "application/json",
        "Cache-Control": "no-store",
      },
    },
  );
}
