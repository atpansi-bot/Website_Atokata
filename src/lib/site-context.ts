import {
  detectSiteFromHost,
  siteConfig,
  subdomains,
  type SiteVariant,
} from "../data/site.ts";

export interface RequestSiteContext {
  variant: SiteVariant;
  name: string;
  canonicalUrl: string;
  pathPrefix: string;
}

const VALID_VARIANTS = new Set<SiteVariant>([
  "main",
  "help",
  "botforge",
  "walkthruism",
]);

/** Resolve the public site represented by a request, including Vercel's explicit SEO rewrites. */
export function getRequestSiteContext(request: Request): RequestSiteContext {
  const url = new URL(request.url);
  const forwardedHost =
    request.headers.get("x-forwarded-host") ??
    request.headers.get("host") ??
    url.host;
  const host = forwardedHost.split(",")[0]?.trim() ?? url.host;
  let hostname = url.hostname;

  try {
    hostname = new URL(`https://${host}`).hostname.toLowerCase();
  } catch {
    // Retain the request URL host if a proxy supplied a malformed Host header.
  }

  // Vercel uses ?site= only for host-aware robots.txt and sitemap.xml rewrites.
  // Restrict this override to those endpoints so public query parameters cannot
  // alter the canonical identity of ordinary pages.
  const isSeoEndpoint = url.pathname === "/robots.txt" || url.pathname === "/sitemap.xml";
  const requestedVariant = isSeoEndpoint ? url.searchParams.get("site") : null;
  const variant =
    requestedVariant && VALID_VARIANTS.has(requestedVariant as SiteVariant)
      ? (requestedVariant as SiteVariant)
      : detectSiteFromHost(hostname);

  if (variant === "main") {
    return {
      variant,
      name: siteConfig.name,
      canonicalUrl: siteConfig.canonicalUrl,
      pathPrefix: "",
    };
  }

  const site = subdomains[variant];
  return {
    variant,
    name: site.brand,
    canonicalUrl: site.url,
    pathPrefix: site.path,
  };
}
