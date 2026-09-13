import { useRouter } from "@tanstack/react-router";
import { useLayoutEffect, useRef } from "react";
import { browserPathToAppPath, detectSiteFromHost } from "@/data/site";

/**
 * Map subdomain short paths → app paths before paint when possible.
 */
export function HostPathSync() {
  const router = useRouter();
  const done = useRef(false);

  useLayoutEffect(() => {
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
