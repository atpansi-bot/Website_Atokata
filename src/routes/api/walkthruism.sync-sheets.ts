import { createFileRoute } from "@tanstack/react-router";
import { validateSecureWebhookRequest } from "@/lib/security/webhook-validator.server";
import { processGoogleSheetsSync, type SyncSheetsPayload } from "@/lib/walkthruism/google-sheets-sync.server";

export const Route = createFileRoute("/api/walkthruism/sync-sheets")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        // 1. Comprehensive Webhook Security Validation
        // (Method, rate limiting, timestamp, replay attack protection, HMAC/Bearer auth, payload shape)
        const validation = await validateSecureWebhookRequest(request);
        if (!validation.valid) {
          return Response.json(
            { ok: false, error: validation.error },
            { status: validation.statusCode },
          );
        }

        // 2. Process Sync Payload
        const payload = validation.payload as SyncSheetsPayload;
        const result = await processGoogleSheetsSync(request, payload);
        return Response.json(result, { status: result.status });
      },
      GET: async () => {
        return Response.json(
          {
            service: "Walkthruism Google Sheets Sync Webhook",
            status: "protected",
            allowedMethod: "POST",
            supportedTabsCount: 22,
            securityRequirements: [
              "POST request only",
              "Authorization: Bearer <secret> OR X-Walkthruism-Signature: sha256=<hmac>",
              "Fresh X-Walkthruism-Timestamp (within 5 minutes)",
              "Replay protection enforced",
              "Rate limiting enforced (max 20 req/min)",
            ],
          },
          { status: 200 },
        );
      },
      PUT: async () => Response.json({ ok: false, error: "Method Not Allowed" }, { status: 405 }),
      DELETE: async () => Response.json({ ok: false, error: "Method Not Allowed" }, { status: 405 }),
      PATCH: async () => Response.json({ ok: false, error: "Method Not Allowed" }, { status: 405 }),
    },
  },
});
