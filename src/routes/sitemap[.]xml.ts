import { createFileRoute } from "@tanstack/react-router";
import { searchIndex } from "@/lib/search";
import { siteConfig } from "@/data/site";
import { games } from "@/data/games";
import walkthruismCatalog from "@/data/walkthruism/generated/catalog.json" with { type: "json" };

interface SitemapItem {
  loc: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: string;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async () => {
        const today = new Date().toISOString().split("T")[0];
        const sitemapMap = new Map<string, SitemapItem>();

        // 1. Core and search items
        for (const item of searchIndex) {
          const rawHref = item.href.split("#")[0] ?? item.href;
          const loc = rawHref.startsWith("http")
            ? rawHref
            : `${siteConfig.canonicalUrl}${rawHref === "/" ? "" : rawHref}`;

          let priority = "0.5";
          let changefreq: SitemapItem["changefreq"] = "monthly";

          if (rawHref === "/") {
            priority = "1.0";
            changefreq = "weekly";
          } else if (item.category === "game" || item.category === "project") {
            priority = "0.8";
            changefreq = "weekly";
          } else if (item.category === "help" || item.category === "faq") {
            priority = "0.6";
            changefreq = "monthly";
          }

          sitemapMap.set(loc, { loc, lastmod: today, changefreq, priority });
        }

        // 2. Ensure every actual game has its explicit sitemap entry
        for (const game of games) {
          const loc = `${siteConfig.canonicalUrl}/games/${game.slug}`;
          sitemapMap.set(loc, {
            loc,
            lastmod: today,
            changefreq: "weekly",
            priority: "0.8",
          });
        }

        const wtCatalog = walkthruismCatalog as {
          meta?: { sourceUpdatedAt?: string };
          games?: Array<{ slug: string }>;
        };
        const wtLastMod = wtCatalog.meta?.sourceUpdatedAt
          ? wtCatalog.meta.sourceUpdatedAt.split("T")[0]
          : today;

        if (Array.isArray(wtCatalog.games)) {
          for (const g of wtCatalog.games) {
            const loc = `https://walkthruism.atokata.my.id/games/${g.slug}`;
            sitemapMap.set(loc, {
              loc,
              lastmod: wtLastMod,
              changefreq: "weekly",
              priority: "0.8",
            });
          }
        }

        const wtGuides = (wtCatalog as any).guides;
        if (Array.isArray(wtGuides)) {
          for (const guide of wtGuides) {
            const loc = `https://walkthruism.atokata.my.id/guides/${guide.slug}`;
            sitemapMap.set(loc, {
              loc,
              lastmod: wtLastMod,
              changefreq: "monthly",
              priority: "0.7",
            });
          }
        }

        const entries = Array.from(sitemapMap.values());

        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries
  .map(
    (e) => `  <url>
    <loc>${e.loc}</loc>
    <lastmod>${e.lastmod || today}</lastmod>
    <changefreq>${e.changefreq || "monthly"}</changefreq>
    <priority>${e.priority || "0.5"}</priority>
  </url>`,
  )
  .join("\n")}
</urlset>
`;
        return new Response(body, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=86400",
          },
        });
      },
    },
  },
});
