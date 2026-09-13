import { createFileRoute } from "@tanstack/react-router";
import { handleContact } from "@/lib/contact/submit.server";

export const Route = createFileRoute("/api/contact")({
  server: {
    handlers: {
      POST: async ({ request }) => {
        let body: unknown = {};
        try {
          body = await request.json();
        } catch {
          return Response.json({ ok: false, error: "JSON tidak valid." }, { status: 400 });
        }
        const result = await handleContact(request, body);
        return Response.json(result, { status: result.ok ? 200 : 400 });
      },
    },
  },
});
