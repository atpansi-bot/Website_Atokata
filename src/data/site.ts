export const siteConfig = {
  name: "Atokata",
  tagline: "Profil digital untuk proyek, komunitas, dan minat yang sedang dikerjakan.",
  description:
    "Situs personal Atokata: profil, direktori proyek, tautan sosial, minat, preferensi game, dan pusat bantuan.",
  canonicalHost: "atokata.my.id",
  canonicalUrl: "https://atokata.my.id",
  locale: "id-ID",
  language: "id",
  emailDestinationNote:
    "Pesan dikirim ke tujuan yang dikonfigurasi di server. Alamat pribadi tidak dipublikasikan.",
  copyrightStart: 2026,
} as const;

export const subdomains = {
  walkthruism: {
    host: "walkthruism.atokata.my.id",
    url: "https://walkthruism.atokata.my.id",
    path: "/walkthruism",
    brand: "Walkthruism",
    tagline: "Global Video Game Database, Guide, Archive & Interactive Analysis Platform.",
  },
  botforge: {
    host: "botforge.atokata.my.id",
    url: "https://botforge.atokata.my.id",
    path: "/botforge",
    brand: "Botforge",
    tagline: "Bengkel bot yang benar-benar dipakai.",
  },
  help: {
    host: "help.atokata.my.id",
    url: "https://help.atokata.my.id",
    path: "/help",
    brand: "Help",
    tagline: "Bantuan, dokumentasi, dan dukungan Atokata.",
  },
} as const;

export type EcosystemSite = keyof typeof subdomains;

/** Layout / chrome variant for each logical site in the ecosystem. */
export type SiteVariant = "main" | "walkthruism" | "botforge" | "help";

export function isCanonicalHost(hostname: string): boolean {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  return host === siteConfig.canonicalHost || host === `www.${siteConfig.canonicalHost}`;
}

export function isEcosystemHost(hostname: string, site: EcosystemSite): boolean {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  return host === subdomains[site].host;
}

export function detectSiteFromHost(hostname: string): SiteVariant {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  if (host === subdomains.walkthruism.host) return "walkthruism";
  if (host === subdomains.botforge.host) return "botforge";
  if (host === subdomains.help.host) return "help";
  return "main";
}

export function detectSiteFromPath(pathname: string): SiteVariant {
  if (pathname === "/walkthruism" || pathname.startsWith("/walkthruism/")) return "walkthruism";
  if (pathname === "/botforge" || pathname.startsWith("/botforge/")) return "botforge";
  if (pathname === "/help" || pathname.startsWith("/help/")) return "help";
  return "main";
}


/**
 * Browser URL on a subdomain uses short paths (`help.atokata.my.id/faq`).
 * The route tree still uses prefixed paths (`/help/faq`). These helpers
 * map between them so the client router matches the same pages SSR saw
 * after Vercel host rewrites.
 */
export function browserPathToAppPath(pathname: string, hostname: string): string {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  const path = !pathname || pathname === "" ? "/" : pathname;

  const map: Record<string, string> = {
    [subdomains.help.host]: "/help",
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

/**
 * Cross-site link into the ecosystem.
 * - Production (atokata.my.id / *.atokata.my.id): always absolute subdomain
 *   e.g. help.atokata.my.id — never atokata.my.id/help
 * - Preview / local only: in-app path so the sandbox stays usable without DNS
 */
export function ecosystemHref(site: EcosystemSite, path = "", hostname?: string): string {
  const suffix = !path || path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  if (hostname) {
    const host = hostname.toLowerCase().split(":")[0] ?? "";
    const onAtokata =
      host === siteConfig.canonicalHost ||
      host === `www.${siteConfig.canonicalHost}` ||
      host.endsWith(`.${siteConfig.canonicalHost}`);
    if (!onAtokata) {
      // Preview / localhost / sandbox
      return sitePath(site, path);
    }
  }
  // Default and production: real subdomain URL
  return `https://${subdomains[site].host}${suffix}`;
}

/** Absolute URL for a site (always subdomain form). */
export function ecosystemAbsolute(site: EcosystemSite, path = ""): string {
  const suffix = !path || path === "/" ? "" : path.startsWith("/") ? path : `/${path}`;
  return `https://${subdomains[site].host}${suffix}`;
}

export function isAnyEcosystemHost(hostname: string): boolean {
  const host = hostname.toLowerCase().split(":")[0] ?? "";
  return (Object.values(subdomains) as { host: string }[]).some((s) => s.host === host);
}

/** Absolute URL on the main hub (atokata.my.id). */
export function mainSiteAbsolute(path = "/"): string {
  if (!path || path === "/") return siteConfig.canonicalUrl;
  return `${siteConfig.canonicalUrl}${path.startsWith("/") ? path : `/${path}`}`;
}

/**
 * When the visitor is on a project/help subdomain, main-hub paths must open
 * atokata.my.id — never stay on help.atokata.my.id/games etc.
 */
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

/**
 * Resolve any in-app href to the correct host.
 * Prevents help.atokata.my.id/games and atokata.my.id/help.
 */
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
    // Main hub paths (and anything else not belonging to this subdomain)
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
  { to: "/profile", label: "Profil" },
  { to: "/projects", label: "Proyek" },
  { to: "/social", label: "Sosial" },
  { to: "/hobbies", label: "Minat" },
  { to: "/games", label: "Game" },
  { to: "/activity", label: "Aktivitas" },
] as const;

/** Help site navigation — only real routes that exist. */
export const helpNav = [
  { to: "/help", label: "Beranda" },
  { to: "/help/faq", label: "FAQ" },
  { to: "/help/troubleshooting", label: "Pemecahan masalah" },
  { to: "/help/projects", label: "Proyek" },
  { to: "/help/status", label: "Status" },
  { to: "/help/contact", label: "Kontak" },
] as const;

/** Project site navigation — only real content pages (no fake sections). */
export const walkthruismNav = [
  { to: "/walkthruism", label: "Beranda" },
  { to: "/walkthruism/games", label: "Cari" },
  { to: "/walkthruism/guides", label: "Panduan" },
] as const;

export const botforgeNav = [{ to: "/botforge", label: "Beranda" }] as const;

export const mobileNav = [
  { to: "/", label: "Beranda", icon: "home" },
  { to: "/projects", label: "Proyek", icon: "projects" },
  { to: "/social", label: "Sosial", icon: "social" },
  { to: "/games", label: "Game", icon: "games" },
  { to: "/help", label: "Bantuan", icon: "help" },
] as const;

export const helpMobileNav = [
  { to: "/help", label: "Beranda", icon: "home" },
  { to: "/help/faq", label: "FAQ", icon: "faq" },
  { to: "/help/search", label: "Cari", icon: "search" },
  { to: "/help/status", label: "Status", icon: "status" },
  { to: "/help/contact", label: "Kontak", icon: "contact" },
] as const;
