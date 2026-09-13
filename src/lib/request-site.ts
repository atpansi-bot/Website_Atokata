import { detectSiteFromHost, type SiteVariant } from "@/data/site";

/** Async host → site (safe on SSR and client). */
export async function resolveSiteVariantAsync(): Promise<SiteVariant> {
  if (typeof window !== "undefined") {
    return detectSiteFromHost(window.location.hostname);
  }
  try {
    const { getRequest } = await import("@tanstack/react-start/server");
    const req = getRequest();
    const host =
      req.headers.get("x-forwarded-host")?.split(",")[0]?.trim() ||
      req.headers.get("host") ||
      "";
    return detectSiteFromHost(host);
  } catch {
    return "main";
  }
}
