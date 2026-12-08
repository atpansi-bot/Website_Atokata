import { createFileRoute } from "@tanstack/react-router";
import {
  checkApiRateLimit,
  validateApiMethod,
  safeApiErrorResponse,
  sanitizeApiOutput,
} from "@/lib/security/api-security.server";

export const Route = createFileRoute("/api/health")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        // 1. Rate limiting (max 60 req/min for health checks)
        const rateCheck = checkApiRateLimit(request, {
          maxRequests: 60,
          windowMs: 60 * 1000,
          namespace: "health",
        });

        if (!rateCheck.allowed) {
          return safeApiErrorResponse(
            429,
            "Terlalu banyak permintaan health check.",
            "RATE_LIMITED",
          );
        }

        // 2. Return strictly sanitized public status, never internal env vars
        const output = sanitizeApiOutput({
          ok: true,
          status: "healthy",
          timestamp: new Date().toISOString(),
        });

        return Response.json(output, {
          status: 200,
          headers: {
            "Content-Type": "application/json",
            "Cache-Control": "no-cache",
          },
        });
      },
      POST: async ({ request }) => validateApiMethod(request, ["GET"])!,
      PUT: async ({ request }) => validateApiMethod(request, ["GET"])!,
      DELETE: async ({ request }) => validateApiMethod(request, ["GET"])!,
      PATCH: async ({ request }) => validateApiMethod(request, ["GET"])!,
    },
  },
});
