/**
 * Map subdomain Host → app path prefix before routing/SSR.
 * walkthruism.atokata.my.id/guides → /walkthruism/guides
 */
import { defineEventHandler, getRequestHeader, getRequestURL } from "h3";

const PREFIX: Record<string, string> = {
  "help.atokata.my.id": "/help",
  "walkthruism.atokata.my.id": "/walkthruism",
  "botforge.atokata.my.id": "/botforge",
};

function normalizeHost(raw: string | undefined): string {
  if (!raw) return "";
  return raw.split(",")[0]?.trim().split(":")[0]?.toLowerCase() ?? "";
}

export default defineEventHandler((event) => {
  const host = normalizeHost(
    getRequestHeader(event, "x-forwarded-host") ?? getRequestHeader(event, "host"),
  );
  const prefix = PREFIX[host];
  if (!prefix) return;

  const url = getRequestURL(event);
  let pathname = url.pathname || "/";

  // Already prefixed
  if (pathname === prefix || pathname.startsWith(`${prefix}/`)) return;

  // Skip assets / internal / static build files
  if (
    pathname.startsWith("/__") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/assets") ||
    pathname.startsWith("/_server") ||
    pathname.startsWith("/_build") ||
    pathname.includes(".")
  ) {
    return;
  }

  const nextPath =
    pathname === "/" || pathname === ""
      ? prefix
      : `${prefix}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;

  const search = url.search || "";
  const nextPathWithSearch = `${nextPath}${search}`;
  const fullNextUrl = new URL(nextPathWithSearch, url);

  // Update URL on H3Event so getters (event.path, etc.) compute the rewritten route
  event.url = fullNextUrl;

  // Rewrite Web Standard Request passed by Nitro to ssrRenderer({ req })
  if (event.req) {
    try {
      (event as unknown as { req: Request }).req = new Request(fullNextUrl.href, event.req);
    } catch {
      try {
        (event as unknown as { req: Request }).req = new Request(fullNextUrl.href, {
          method: event.req.method,
          headers: event.req.headers,
        });
      } catch {
        /* ignore */
      }
    }
  }

  // Rewrite Node.js req for classic server environments
  if (event.node?.req) {
    event.node.req.url = nextPathWithSearch;
  }

  // Also set path on event when available
  try {
    (event as { path?: string }).path = nextPath;
  } catch {
    /* ignore */
  }
});
