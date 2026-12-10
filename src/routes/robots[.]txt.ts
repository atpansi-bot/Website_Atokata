import { createFileRoute } from "@tanstack/react-router";
import { getRequestSiteContext } from "@/lib/site-context";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const site = getRequestSiteContext(request);
        const body = [
          "User-agent: *",
          "Allow: /",
          `Sitemap: ${site.canonicalUrl}/sitemap.xml`,
          "",
        ].join("\n");

        return new Response(body, {
          headers: {
            "Content-Type": "text/plain; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=86400",
          },
        });
      },
    },
  },
});
