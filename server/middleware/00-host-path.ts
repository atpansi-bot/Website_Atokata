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

  // Skip assets / internal
  if (
    pathname.startsWith("/__") ||
    pathname.startsWith("/api") ||
    pathname.startsWith("/assets") ||
    pathname.startsWith("/_server") ||
    pathname.includes(".")
  ) {
    return;
  }

  const nextPath =
    pathname === "/" || pathname === ""
      ? prefix
      : `${prefix}${pathname.startsWith("/") ? pathname : `/${pathname}`}`;

  // Rewrite internal path for Nitro / TanStack router
  if (event.node?.req) {
    const search = url.search || "";
    event.node.req.url = `${nextPath}${search}`;
  }
  // Also set path on event when available
  try {
    (event as { path?: string }).path = nextPath;
  } catch {
    /* ignore */
  }
});
