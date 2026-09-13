/**
 * Map subdomain Host → prefixed app path for SSR.
 * Browser: help.atokata.my.id/     → app: /help
 * Browser: help.atokata.my.id/faq  → app: /help/faq
 *
 * Vercel host rewrites should do the same; this middleware covers cases where
 * the serverless request still sees the public pathname `/`.
 */
type HostEvent = {
  node?: { req?: { url?: string; headers?: Record<string, string | string[] | undefined> } };
  path?: string;
};

const PREFIX: Record<string, string> = {
  "help.atokata.my.id": "/help",
  "walkthruism.atokata.my.id": "/walkthruism",
  "botforge.atokata.my.id": "/botforge",
};

function headerHost(headers?: Record<string, string | string[] | undefined>): string {
  if (!headers) return "";
  const raw = headers["x-forwarded-host"] ?? headers["host"] ?? "";
  const v = Array.isArray(raw) ? raw[0] : raw;
  return (v ?? "").split(",")[0]?.trim().split(":")[0]?.toLowerCase() ?? "";
}

export default async function hostPathMiddleware(
  event: HostEvent,
  next: () => unknown | Promise<unknown>,
): Promise<unknown> {
  const req = event.node?.req;
  if (!req?.url) return next();

  const host = headerHost(req.headers as Record<string, string | string[] | undefined>);
  const prefix = PREFIX[host];
  if (!prefix) return next();

  const raw = req.url;
  const q = raw.indexOf("?");
  const pathname = q >= 0 ? raw.slice(0, q) : raw;
  const search = q >= 0 ? raw.slice(q) : "";

  if (pathname === prefix || pathname.startsWith(`${prefix}/`)) {
    return next();
  }

  if (pathname === "/" || pathname === "") {
    req.url = `${prefix}${search}`;
  } else if (!pathname.startsWith("/__") && !pathname.startsWith("/api") && !pathname.startsWith("/assets")) {
    req.url = `${prefix}${pathname.startsWith("/") ? pathname : `/${pathname}`}${search}`;
  }

  return next();
}
