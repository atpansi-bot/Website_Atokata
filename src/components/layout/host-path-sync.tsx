import { useRouter } from "@tanstack/react-router";
import { useLayoutEffect, useRef } from "react";
import { browserPathToAppPath, detectSiteFromHost } from "@/data/site";

/**
 * Backup if host-path-bootstrap.js did not run: map short subdomain paths → app routes.
 */
export function HostPathSync() {
  const router = useRouter();
  const done = useRef(false);

  useLayoutEffect(() => {
    if (done.current) return;
    if (typeof window === "undefined") return;

    const host = window.location.hostname;
    if (detectSiteFromHost(host) === "main") {
      done.current = true;
      return;
    }

    const appPath = browserPathToAppPath(window.location.pathname, host);
    const current = router.state.location.pathname;

    if (appPath === current) {
      done.current = true;
      return;
    }

    done.current = true;
    const raw = window.location.search.startsWith("?")
      ? window.location.search.slice(1)
      : window.location.search;
    void router.navigate({
      to: appPath,
      replace: true,
      search: Object.fromEntries(new URLSearchParams(raw)),
    });
  }, [router]);

  return null;
}
