export const siteConfig = {
  name: "Atokata",
  tagline: "Web tools, game notes, drawings, and the work around them.",
  description:
    "Personal archive for compact web tools, community projects, game notes, drawings, and field notes by Atokata.",
  canonicalHost: "atokata.my.id",
  canonicalUrl: "https://atokata.my.id",
  locale: "en-US",
  language: "en",
  emailDestinationNote:
    "Messages forward to configured server endpoints. Private addresses are never exposed.",
  copyrightStart: 2026,
} as const;

export const subdomains = {
  walkthruism: {
    host: "walkthruism.atokata.my.id",
    url: "https://walkthruism.atokata.my.id",
    path: "/walkthruism",
    brand: "Walkthruism",
    tagline: "A structured game catalog, source-linked guides, and a growing reference archive.",
  },
  botforge: {
    host: "botforge.atokata.my.id",
    url: "https://botforge.atokata.my.id",
    path: "/botforge",
    brand: "BotForge",
    tagline: "A local-first workbench for portable, multi-platform bot flows.",
  },
  help: {
    host: "help.atokata.my.id",
    url: "https://help.atokata.my.id",
    path: "/help",
    brand: "Help",
    tagline: "Guides, service status, and direct contact for Atokata.",
  },
} as const;

export type EcosystemSite = keyof typeof subdomains;

/** Keep the previously deployed Help hostname working during the domain transition. */
export const ecosystemHostAliases: Record<EcosystemSite, readonly string[]> = {
  walkthruism: [],
  botforge: [],
  help: ["help.atokata.id"],
};

/** Layout / chrome variant for each logical site in the ecosystem. */
export type SiteVariant = "main" | "walkthruism" | "botforge" | "help";

export function isCanonicalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  return host === siteConfig.canonicalHost || host === `www.${siteConfig.canonicalHost}`;
}

export function isEcosystemHost(hostname: string, site: EcosystemSite): boolean {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  return host === subdomains[site].host || ecosystemHostAliases[site].includes(host);
}

export function detectSiteFromHost(hostname: string): SiteVariant {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  if (host === subdomains.walkthruism.host) return "walkthruism";
  if (host === subdomains.botforge.host) return "botforge";
  if (isEcosystemHost(host, "help")) return "help";
  return "main";
}

export function detectSiteFromPath(pathname: string): SiteVariant {
  if (pathname === "/walkthruism" || pathname.startsWith("/walkthruism/")) return "walkthruism";
  if (pathname === "/botforge" || pathname.startsWith("/botforge/")) return "botforge";
  if (pathname === "/help" || pathname.startsWith("/help/")) return "help";
  return "main";
}

export function browserPathToAppPath(pathname: string, hostname: string): string {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  const path = !pathname || pathname === "" ? "/" : pathname;

  const map: Record<string, string> = {
    [subdomains.help.host]: "/help",
    "help.atokata.id": "/help",
    [subdomains.walkthruism.host]: "/walkthruism",
    [subdomains.botforge.host]: "/botforge",
  };
  const prefix = map[host];
  if (!prefix) return path;

  if (path === "/" || path === "") return prefix;
  if (path === prefix || path.startsWith(prefix + "/")) return path;
  return `${prefix}${path.startsWith("/") ? path : `/${path}`}`;
}

export function appPathToBrowserPath(pathname: string, hostname: string): string {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  const path = !pathname || pathname === "" ? "/" : pathname;

  const map: Record<string, string> = {
    [subdomains.help.host]: "/help",
    "help.atokata.id": "/help",
    [subdomains.walkthruism.host]: "/walkthruism",
    [subdomains.botforge.host]: "/botforge",
  };
  const prefix = map[host];
  if (!prefix) return path;

  if (path === prefix || path === prefix + "/") return "/";
  if (path.startsWith(prefix + "/")) {
    const rest = path.slice(prefix.length);
    return rest.startsWith("/") ? rest : `/${rest}`;
  }
  return path;
}

export function sitePath(site: EcosystemSite, path = ""): string {
  const base = subdomains[site].path;
  if (!path || path === "/") return base;
  return `${base}${path.startsWith("/") ? path : `/${path}`}`;
}

export function ecosystemHref(site: EcosystemSite, path = "", hostname?: string): string {
  const suffix = !path || path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  if (hostname) {
    const host = hostname.toLowerCase().split(":")[0] ?? "";
    const onAtokata =
      host === siteConfig.canonicalHost ||
      host === `www.${siteConfig.canonicalHost}` ||
      host.endsWith(`.${siteConfig.canonicalHost}`) ||
      isAnyEcosystemHost(host);
    if (!onAtokata) {
      return sitePath(site, path);
    }
  }
  return `https://${subdomains[site].host}${suffix}`;
}

export function ecosystemAbsolute(site: EcosystemSite, path = ""): string {
  const suffix = !path || path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `https://${subdomains[site].host}${suffix}`;
}

export function isAnyEcosystemHost(hostname: string): boolean {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  return (
    (Object.values(subdomains) as { host: string }[]).some((s) => s.host === host) ||
    Object.values(ecosystemHostAliases).some((hosts) => hosts.includes(host))
  );
}

export function mainSiteAbsolute(path = "/"): string {
  if (!path || path === "/") return siteConfig.canonicalUrl;
  return `${siteConfig.canonicalUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

export function mainSiteHref(path = "/", hostname?: string): string {
  const normalized = !path || path === "/" ? "/" : path.startsWith("/") ? path : `/${path}`;
  if (hostname && isAnyEcosystemHost(hostname)) {
    return mainSiteAbsolute(normalized);
  }
  if (hostname && !isCanonicalHost(hostname) && !isAnyEcosystemHost(hostname)) {
    return normalized;
  }
  return mainSiteAbsolute(normalized);
}

export function resolveNavHref(href: string, hostname?: string): string {
  if (href.startsWith("http://") || href.startsWith("https://")) return href;

  if (!hostname) {
    if (href.startsWith("/help")) return ecosystemAbsolute("help", href.slice("/help".length) || "/");
    if (href.startsWith("/walkthruism"))
      return ecosystemAbsolute("walkthruism", href.slice("/walkthruism".length) || "/");
    if (href.startsWith("/botforge"))
      return ecosystemAbsolute("botforge", href.slice("/botforge".length) || "/");
    return href;
  }

  const host = hostname.toLowerCase().split(":")[0] ?? "";

  if (isAnyEcosystemHost(host)) {
    if (href.startsWith("/help")) {
      return ecosystemAbsolute("help", href.slice("/help".length) || "/");
    }
    if (href.startsWith("/walkthruism")) {
      return ecosystemAbsolute("walkthruism", href.slice("/walkthruism".length) || "/");
    }
    if (href.startsWith("/botforge")) {
      return ecosystemAbsolute("botforge", href.slice("/botforge".length) || "/");
    }
    return mainSiteAbsolute(href === "/" ? "/" : href);
  }

  if (isCanonicalHost(host)) {
    if (href.startsWith("/help")) return ecosystemAbsolute("help", href.slice("/help".length) || "/");
    if (href.startsWith("/walkthruism"))
      return ecosystemAbsolute("walkthruism", href.slice("/walkthruism".length) || "/");
    if (href.startsWith("/botforge"))
      return ecosystemAbsolute("botforge", href.slice("/botforge".length) || "/");
  }

  return href;
}

export const mainNav = [
  { to: "/profile", label: "About" },
  { to: "/gallery", label: "Gallery" },
  { to: "/logbook", label: "Logbook" },
  { to: "/projects", label: "Projects" },
  { to: "/help", label: "Help Center" },
  { to: "/games", label: "Games" },
  { to: "/", label: "Home" },
] as const;

/** Help site navigation — only real routes that exist. */
export const helpNav = [
  { to: "/help", label: "Home" },
  { to: "/help/faq", label: "FAQ" },
  { to: "/help/troubleshooting", label: "Troubleshooting" },
  { to: "/help/projects", label: "Projects" },
  { to: "/help/status", label: "Status" },
  { to: "/help/contact", label: "Contact" },
] as const;

/** Project site navigation — only real content pages (no fake sections). */
export const walkthruismNav = [
  { to: "/walkthruism", label: "Home" },
  { to: "/walkthruism/games", label: "Browse" },
  { to: "/walkthruism/guides", label: "Guides" },
  { to: "/walkthruism/calculator", label: "Calculator" },
  { to: "/walkthruism/taxonomy", label: "Taxonomy" },
] as const;

export const botforgeNav = [{ to: "/botforge", label: "Home" }] as const;

export const mobileNav = [
  { to: "/", label: "Home", icon: "home" },
  { to: "/gallery", label: "Gallery", icon: "gallery" },
  { to: "/logbook", label: "Logbook", icon: "logbook" },
  { to: "/projects", label: "Projects", icon: "projects" },
  { to: "/games", label: "Games", icon: "games" },
] as const;

export const helpMobileNav = [
  { to: "/help", label: "Home", icon: "home" },
  { to: "/help/faq", label: "FAQ", icon: "faq" },
  { to: "/help/search", label: "Search", icon: "search" },
  { to: "/help/status", label: "Status", icon: "status" },
  { to: "/help/contact", label: "Contact", icon: "contact" },
] as const;
