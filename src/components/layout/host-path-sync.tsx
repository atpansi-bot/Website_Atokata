import { useRouter } from "@tanstack/react-router";
import { useEffect, useRef } from "react";
import { browserPathToAppPath, detectSiteFromHost } from "@/data/site";

/**
 * Sync router path with subdomain short URLs without dropping ?query= params
 * (previous navigate({ to }) wiped search and caused "flash then empty").
 */
export function HostPathSync() {
  const router = useRouter();
  const done = useRef(false);

  useEffect(() => {
    if (done.current) return;
    if (typeof window === "undefined") return;

    const host = window.location.hostname;
    if (detectSiteFromHost(host) === "main") return;

    const appPath = browserPathToAppPath(window.location.pathname, host);
    const current = router.state.location.pathname;
    if (appPath === current) {
      done.current = true;
      return;
    }

    done.current = true;
    const search = window.location.search.startsWith("?")
      ? window.location.search.slice(1)
      : window.location.search;
    void router.navigate({
      to: appPath,
      replace: true,
      search: Object.fromEntries(new URLSearchParams(search)),
    });
  }, [router]);

  return null;
}
