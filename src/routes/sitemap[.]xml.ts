import { createFileRoute } from "@tanstack/react-router";
import { searchIndex } from "@/lib/search";
import { siteConfig } from "@/data/site";

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const urls = [...new Set(searchIndex.map((item) => item.href.split("#")[0] ?? item.href))];
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${urls
  .map(
    (path) => `  <url><loc>${siteConfig.canonicalUrl}${path === "/" ? "" : path}</loc></url>`,
  )
  .join("\n")}
</urlset>
`;
        return new Response(body, {
          headers: { "content-type": "application/xml; charset=utf-8" },
        });
      },
    },
  },
});
