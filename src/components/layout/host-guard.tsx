import { useEffect } from "react";
import {
  isAnyEcosystemHost,
  mainSiteAbsolute,
  subdomains,
} from "@/data/site";

/**
 * Soft redirects only when a path clearly belongs on another host.
 * Does not rewrite walkthruism short paths (router history handles that).
 */
export function HostGuard() {
  useEffect(() => {
    const host = window.location.hostname.toLowerCase().split(":")[0] ?? "";
    if (!isAnyEcosystemHost(host)) return;

    const path = window.location.pathname || "/";

    // Accidental double-prefix in address bar → strip one layer for display
    if (host === subdomains.walkthruism.host && path.startsWith("/walkthruism/walkthruism")) {
      const fixed = path.replace(/^\/walkthruism/, "") || "/";
      window.history.replaceState(null, "", fixed + window.location.search + window.location.hash);
      return;
    }
    if (host === subdomains.help.host && path.startsWith("/help/help")) {
      const fixed = path.replace(/^\/help/, "") || "/";
      window.history.replaceState(null, "", fixed + window.location.search + window.location.hash);
      return;
    }

    // Hub-only pages opened on project host → main site
    if (host !== "atokata.my.id" && host !== "www.atokata.my.id") {
      if (/^\/(profile|social|hobbies|activity|privacy|terms)(\/|$)/.test(path)) {
        window.location.replace(mainSiteAbsolute(path + window.location.search + window.location.hash));
      }
    }
  }, []);

  return null;
}
