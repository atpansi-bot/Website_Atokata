import { createBrowserHistory, createRouter } from "@tanstack/react-router";
import { appPathToBrowserPath } from "@/data/site";
import { AppErrorComponent } from "@/lib/error-component";
import { routeTree } from "./routeTree.gen";

/**
 * On project subdomains the address bar uses short paths (`/games`).
 * Route modules for those short paths exist and pick content by Host.
 *
 * IMPORTANT: do NOT remap location.pathname on read (browser → app).
 * That caused SSR HTML for `/` to hydrate against client route `/walkthruism`
 * → React #418 hydration mismatch → visible blink.
 *
 * Only map app paths → short browser paths when pushing/replacing links.
 */
function createHostAwareHistory() {
  const base = createBrowserHistory();

  function toBrowser(path: string): string {
    if (typeof window === "undefined") return path;
    const hashIdx = path.indexOf("#");
    const searchIdx = path.indexOf("?");
    let cut = path.length;
    if (searchIdx >= 0) cut = Math.min(cut, searchIdx);
    if (hashIdx >= 0) cut = Math.min(cut, hashIdx);
    const pathname = path.slice(0, cut) || "/";
    const suffix = path.slice(cut);
    return appPathToBrowserPath(pathname, window.location.hostname) + suffix;
  }

  return {
    get location() {
      // Keep the real browser pathname so SSR and client match the same route.
      return base.location;
    },
    get subscribers() {
      return base.subscribers;
    },
    subscribe: base.subscribe.bind(base),
    push(to: string | { pathname?: string; search?: string; hash?: string }, state?: unknown) {
      if (typeof to === "string") return base.push(toBrowser(to), state as object);
      if (to && typeof to === "object") {
        const pathname = to.pathname ? toBrowser(to.pathname) : to.pathname;
        return base.push({ ...to, pathname }, state as object);
      }
      return base.push(to as string, state as object);
    },
    replace(to: string | { pathname?: string; search?: string; hash?: string }, state?: unknown) {
      if (typeof to === "string") return base.replace(toBrowser(to), state as object);
      if (to && typeof to === "object") {
        const pathname = to.pathname ? toBrowser(to.pathname) : to.pathname;
        return base.replace({ ...to, pathname }, state as object);
      }
      return base.replace(to as string, state as object);
    },
    go: base.go.bind(base),
    back: base.back.bind(base),
    forward: base.forward.bind(base),
    createHref: (to: string) => {
      const href = base.createHref?.(to) ?? to;
      return typeof window !== "undefined" ? toBrowser(href) : href;
    },
    notify: base.notify?.bind(base),
    destroy: base.destroy?.bind(base),
  };
}

export function getRouter() {
  const isBrowser = typeof document !== "undefined";
  return createRouter({
    routeTree,
    history: isBrowser
      ? (createHostAwareHistory() as ReturnType<typeof createBrowserHistory>)
      : undefined,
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
