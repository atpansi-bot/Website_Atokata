import { createBrowserHistory, createRouter } from "@tanstack/react-router";
import { parseHref } from "@tanstack/history";
import { appPathToBrowserPath, browserPathToAppPath } from "@/data/site";
import { AppErrorComponent } from "@/lib/error-component";
import { routeTree } from "./routeTree.gen";

/**
 * On ecosystem subdomains (e.g. help.atokata.my.id), the browser displays
 * short paths (`/faq`, `/status`, `/contact`). The router tree defines them
 * with their logical prefixes (`/help/faq`, `/help/status`, `/help/contact`).
 *
 * createHostAwareHistory synchronizes both sides:
 * - parseLocation: maps short browser path back to internal app route on load & history pop
 * - createHref: maps internal app route to short browser path for links and address bar updates
 */
function createHostAwareHistory() {
  function toBrowser(path: string): string {
    if (typeof window === "undefined") return path;
    if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("mailto:")) {
      return path;
    }
    const hashIdx = path.indexOf("#");
    const searchIdx = path.indexOf("?");
    let cut = path.length;
    if (searchIdx >= 0) cut = Math.min(cut, searchIdx);
    if (hashIdx >= 0) cut = Math.min(cut, hashIdx);
    const pathname = path.slice(0, cut) || "/";
    const suffix = path.slice(cut);
    return appPathToBrowserPath(pathname, window.location.hostname) + suffix;
  }

  function toApp(path: string): string {
    if (typeof window === "undefined") return path;
    if (path.startsWith("http://") || path.startsWith("https://") || path.startsWith("mailto:")) {
      return path;
    }
    const hashIdx = path.indexOf("#");
    const searchIdx = path.indexOf("?");
    let cut = path.length;
    if (searchIdx >= 0) cut = Math.min(cut, searchIdx);
    if (hashIdx >= 0) cut = Math.min(cut, hashIdx);
    const pathname = path.slice(0, cut) || "/";
    const suffix = path.slice(cut);
    return browserPathToAppPath(pathname, window.location.hostname) + suffix;
  }

  return createBrowserHistory({
    parseLocation: () => {
      const pathname = window.location.pathname || "/";
      const search = window.location.search || "";
      const hash = window.location.hash || "";
      const appHref = toApp(`${pathname}${search}${hash}`);
      return parseHref(appHref, window.history.state);
    },
    createHref: (path: string) => {
      return toBrowser(path);
    },
  });
}

export function getRouter() {
  const isBrowser = typeof document !== "undefined";
  return createRouter({
    routeTree,
    history: isBrowser ? createHostAwareHistory() : undefined,
    defaultErrorComponent: AppErrorComponent,
    defaultPreload: "intent",
    scrollRestoration: true,
  });
}

declare module "@tanstack/react-router" {
  interface Register {
    router: ReturnType<typeof getRouter>;
  }
}
