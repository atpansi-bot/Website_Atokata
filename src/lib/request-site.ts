import { createServerFn } from "@tanstack/react-start";
import { detectSiteFromHost, type SiteVariant } from "@/data/site";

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
