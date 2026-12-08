import { createFileRoute } from "@tanstack/react-router";
import { handleContact } from "@/lib/contact/submit.server";
import {
  validateApiMethod,
  safeApiErrorResponse,
  sanitizeApiOutput,
} from "@/lib/security/api-security.server";

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown = {};
        try {
          body = await request.json();
        } catch {
          return safeApiErrorResponse(400, "Format data JSON tidak valid.", "INVALID_JSON");
        }

        try {
          const result = await handleContact(request, body);
          const sanitized = sanitizeApiOutput(result);
          return Response.json(sanitized, { status: result.ok ? 200 : 400 });
        } catch {
          return safeApiErrorResponse(
            500,
            "Terjadi kesalahan saat memproses formulir. Silakan coba lagi.",
            "CONTACT_PROCESSING_ERROR",
          );
        }
      },
      GET: async ({ request }) => validateApiMethod(request, ["POST"])!,
      PUT: async ({ request }) => validateApiMethod(request, ["POST"])!,
      DELETE: async ({ request }) => validateApiMethod(request, ["POST"])!,
      PATCH: async ({ request }) => validateApiMethod(request, ["POST"])!,
    },
  },
});
