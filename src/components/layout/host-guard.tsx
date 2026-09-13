import { useEffect } from "react";
import { isAnyEcosystemHost, mainSiteAbsolute, subdomains } from "@/data/site";

export function HostGuard() {
  useEffect(() => {
    const host = window.location.hostname.toLowerCase().split(":")[0] ?? "";
    if (!isAnyEcosystemHost(host)) return;
    const path = window.location.pathname || "/";

    // Accidental double prefix only
    if (host === subdomains.walkthruism.host && path.startsWith("/walkthruism/walkthruism")) {
      window.history.replaceState(
        null,
        "",
        path.replace(/^\/walkthruism/, "") + window.location.search + window.location.hash,
      );
      return;
    }
    if (host === subdomains.help.host && path.startsWith("/help/help")) {
      window.history.replaceState(
        null,
        "",
        path.replace(/^\/help/, "") + window.location.search + window.location.hash,
      );
      return;
    }

    // Hub-only pages on project host → main
    if (host !== "atokata.my.id" && host !== "www.atokata.my.id") {
      if (/^\/(profile|social|hobbies|activity|privacy|terms)(\/|$)/.test(path)) {
        window.location.replace(mainSiteAbsolute(path + window.location.search + window.location.hash));
      }
    }
  }, []);

  return null;
}
