import { createFileRoute } from "@tanstack/react-router";
import { searchIndex } from "@/lib/search";
import { siteConfig } from "@/data/site";
import { games } from "@/data/games";
import walkthruismCatalog from "@/data/walkthruism/generated/catalog.json" with { type: "json" };
import { getRequestSiteContext } from "@/lib/site-context";

interface SitemapItem {
  loc: string;
  lastmod?: string;
  changefreq?: "daily" | "weekly" | "monthly" | "yearly";
  priority?: string;
}

function xmlEscape(value: string): string {
  return value.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;").replace(/'/g, "&apos;");
}

function publicPathForHref(href: string, context: ReturnType<typeof getRequestSiteContext>): string | null {
  let target: URL;
  try {
    target = new URL(href.split("#")[0] ?? href, siteConfig.canonicalUrl);
  } catch {
    return null;
  }

  const targetHost = target.hostname.toLowerCase();
  const mainHost = new URL(siteConfig.canonicalUrl).hostname.toLowerCase();
  const productHost = context.variant === "main" ? mainHost : new URL(context.canonicalUrl).hostname.toLowerCase();

  if (context.variant === "main") {
    if (targetHost !== mainHost && targetHost !== `www.${mainHost}`) return null;
    if (["/help", "/botforge", "/walkthruism"].some((prefix) => target.pathname === prefix || target.pathname.startsWith(`${prefix}/`))) return null;
    return target.pathname;
  }

  if (targetHost === productHost) return target.pathname;
  if (targetHost === mainHost && context.pathPrefix &&
    (target.pathname === context.pathPrefix || target.pathname.startsWith(`${context.pathPrefix}/`))) {
    return target.pathname.slice(context.pathPrefix.length) || "/";
  }
  return null;
}

export const Route = createFileRoute("/sitemap.xml")({
  server: {
    handlers: {
      GET: async ({ request }) => {
        const context = getRequestSiteContext(request);
        const sitemapMap = new Map<string, SitemapItem>();

        const add = (
          href: string,
          options: { changefreq?: SitemapItem["changefreq"]; priority?: string; lastmod?: string; localPath?: boolean } = {},
        ) => {
          const { localPath = false, ...sitemapOptions } = options;
          const logicalHref =
            localPath && context.pathPrefix && !href.startsWith("http") &&
            href !== context.pathPrefix && !href.startsWith(`${context.pathPrefix}/`)
              ? `${context.pathPrefix}${href.startsWith("/") ? href : `/${href}`}`
              : href;
          const path = publicPathForHref(logicalHref, context);
          if (path === null) return;
          const loc = `${context.canonicalUrl}${path === "/" ? "" : path}`;
          sitemapMap.set(loc, { loc, ...sitemapOptions });
        };

        // Keep only entries belonging to the hostname serving this sitemap.
        for (const item of searchIndex) {
          const priority =
            item.category === "game" || item.category === "project" ? "0.8" :
            item.category === "help" || item.category === "faq" ? "0.6" :
            item.href === "/" ? "1.0" : "0.5";
          add(item.href, {
            priority,
            changefreq: item.category === "game" || item.category === "project" ? "weekly" : "monthly",
          });
        }

        if (context.variant === "main") {
          for (const game of games) {
            add(`/games/${game.slug}`, { changefreq: "weekly", priority: "0.8" });
          }
        }

        if (context.variant === "help") {
          for (const path of ["/", "/faq", "/troubleshooting", "/projects", "/status", "/contact", "/search"]) {
            add(path, { changefreq: "monthly", priority: path === "/" ? "1.0" : "0.6", localPath: true });
          }
        }

        if (context.variant === "botforge") {
          add("/", { changefreq: "monthly", priority: "1.0", localPath: true });
        }

        if (context.variant === "walkthruism") {
          for (const path of [
            "/", "/games", "/guides", "/calculator", "/taxonomy", "/genres",
            "/platforms", "/developers", "/publishers", "/studios", "/engines",
            "/releases", "/updates",
          ]) {
            add(path, { changefreq: "weekly", priority: path === "/" ? "1.0" : "0.7", localPath: true });
          }

          const wtCatalog = walkthruismCatalog as {
            meta?: { sourceUpdatedAt?: string };
            games?: Array<{ slug: string }>;
            guides?: Array<{ slug: string }>;
          };
          const rawLastmod = wtCatalog.meta?.sourceUpdatedAt?.slice(0, 10);
          const lastmod = rawLastmod && /^\d{4}-\d{2}-\d{2}$/.test(rawLastmod) ? rawLastmod : undefined;

          for (const game of wtCatalog.games ?? []) {
            add(`/games/${game.slug}`, { changefreq: "weekly", priority: "0.8", localPath: true, ...(lastmod ? { lastmod } : {}) });
          }
          for (const guide of wtCatalog.guides ?? []) {
            add(`/guides/${guide.slug}`, { changefreq: "monthly", priority: "0.7", localPath: true, ...(lastmod ? { lastmod } : {}) });
          }
        }

        const entries = [...sitemapMap.values()].sort((a, b) => a.loc.localeCompare(b.loc));
        const body = `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${entries.map((item) => `  <url>
    <loc>${xmlEscape(item.loc)}</loc>
    ${item.lastmod ? `<lastmod>${item.lastmod}</lastmod>` : ""}
    ${item.changefreq ? `<changefreq>${item.changefreq}</changefreq>` : ""}
    ${item.priority ? `<priority>${item.priority}</priority>` : ""}
  </url>`).join("\n")}
</urlset>
`;

        return new Response(body, {
          headers: {
            "Content-Type": "application/xml; charset=utf-8",
            "Cache-Control": "public, max-age=3600, s-maxage=86400, stale-while-revalidate=604800",
          },
        });
      },
    },
  },
});
