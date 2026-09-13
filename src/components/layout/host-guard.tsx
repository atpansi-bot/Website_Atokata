import { useEffect } from "react";
import {
  isAnyEcosystemHost,
  mainSiteAbsolute,
  subdomains,
  browserPathToAppPath,
} from "@/data/site";

/**
 * Only bounce paths that truly belong on the main hub when the visitor is on
 * a project/help host. Do NOT treat short subdomain paths like /games on
 * walkthruism.atokata.my.id as main-hub routes (that caused redirect loops).
 */
export function HostGuard() {
  useEffect(() => {
    const host = window.location.hostname.toLowerCase().split(":")[0] ?? "";
    if (!isAnyEcosystemHost(host)) return;

    const path = window.location.pathname || "/";
    const appPath = browserPathToAppPath(path, host);

    // Paths that are exclusive to the main hub (never valid on subdomains)
    const mainExclusive =
      /^\/(profile|social|hobbies|activity|privacy|terms)(\/|$)/.test(appPath) ||
      /^\/(profile|social|hobbies|activity|privacy|terms)(\/|$)/.test(path);

    if (mainExclusive) {
      window.location.replace(mainSiteAbsolute(path + window.location.search + window.location.hash));
      return;
    }

    // Wrong project prefix on another subdomain
    if (host === subdomains.help.host) {
      if (path.startsWith("/walkthruism") || path.startsWith("/botforge")) {
        window.location.replace(mainSiteAbsolute(path + window.location.search));
      }
    }
    if (host === subdomains.walkthruism.host) {
      if (path.startsWith("/help") || path.startsWith("/botforge")) {
        window.location.replace(
          path.startsWith("/help")
            ? `https://${subdomains.help.host}${path.slice("/help".length) || "/"}`
            : mainSiteAbsolute(path),
        );
      }
    }
    if (host === subdomains.botforge.host) {
      if (path.startsWith("/help") || path.startsWith("/walkthruism")) {
        window.location.replace(mainSiteAbsolute(path));
      }
    }
  }, []);

  return null;
}
