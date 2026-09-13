import { createServerFn } from "@tanstack/react-start";
import { detectSiteFromHost, type SiteVariant } from "@/data/site";

/**
 * Resolve ecosystem site from the incoming request Host header (server).
 * Called from route loaders — runs on server during SSR; on client navigations
 * TanStack Start invokes this via RPC so Host is still correct.
 */
export const resolveSiteVariantAsync = createServerFn({ method: "GET" }).handler(
  async (): Promise<SiteVariant> => {
    const { getRequest } = await import("@tanstack/react-start/server");
    const req = getRequest();
    const host =
      req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      req.headers.get("host") ||
      "";
    return detectSiteFromHost(host);
  },
);
