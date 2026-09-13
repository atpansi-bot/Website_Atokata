import { createFileRoute } from "@tanstack/react-router";
import { siteConfig } from "@/data/site";

export const Route = createFileRoute("/robots.txt")({
  server: {
    handlers: {
      GET: async () => {
        const body = `User-agent: *\nAllow: /\nSitemap: ${siteConfig.canonicalUrl}/sitemap.xml\n`;
        return new Response(body, {
          headers: { "content-type": "text/plain; charset=utf-8" },
        });
      },
    },
  },
});
