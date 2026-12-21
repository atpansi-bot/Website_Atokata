import { siteConfig, subdomains } from "../data/site.ts";

type SeoSiteContext = { name: string; url: string; prefix: string };

/** Truncate search/social descriptions without leaving a visibly broken word. */
export function truncateMetaDescription(value: string, maxLength = 155): string {
  if (!Number.isInteger(maxLength) || maxLength < 1) return "";
  const normalized = value.replace(/\s+/g, " ").trim();
  if (normalized.length <= maxLength) return normalized;
  if (maxLength === 1) return "…";
  const candidate = normalized.slice(0, maxLength - 1);
  const boundary = candidate.lastIndexOf(" ");
  if (boundary < 0) return normalized.split(" ", 1)[0] ?? "";
  return `${candidate.slice(0, boundary).trimEnd()}…`;
}

function resolveSeoSite(path: string): SeoSiteContext {
  const candidates: SeoSiteContext[] = [
    { name: subdomains.help.brand, url: subdomains.help.url, prefix: subdomains.help.path },
    { name: subdomains.botforge.brand, url: subdomains.botforge.url, prefix: subdomains.botforge.path },
    { name: subdomains.walkthruism.brand, url: subdomains.walkthruism.url, prefix: subdomains.walkthruism.path },
  ];
  return candidates.find((site) => path === site.prefix || path.startsWith(`${site.prefix}/`))
    ?? { name: siteConfig.name, url: siteConfig.canonicalUrl, prefix: "" };
}

export function pageHead({
  title,
  description,
  path,
  image = "/og.jpg",
  type = "website",
}: {
  title: string;
  description: string;
  path: string;
  image?: string;
  type?: "website" | "article" | "profile";
}) {
  const site = resolveSeoSite(path);
  const publicPath = site.prefix ? path.slice(site.prefix.length) || "/" : path || "/";
  const url = `${site.url}${publicPath === "/" ? "" : publicPath}`;
  const pageTitle = title === site.name ? title : `${title} · ${site.name}`;
  const imageUrl = image.startsWith("http")
    ? image
    : `${site.url}${image.startsWith("/") ? image : `/${image}`}`;
  const pageDescription = truncateMetaDescription(description);

  return {
    meta: [
      { title: pageTitle },
      { name: "description", content: pageDescription },
      { name: "theme-color", content: "#0c0d0c" },
      { name: "application-name", content: site.name },

      // Open Graph
      { property: "og:type", content: type },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: pageDescription },
      { property: "og:url", content: url },
      { property: "og:site_name", content: site.name },
      { property: "og:locale", content: "en_US" },
      { property: "og:image", content: imageUrl },

      // Twitter / X
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: pageTitle },
      { name: "twitter:description", content: pageDescription },
      { name: "twitter:image", content: imageUrl },
    ],
    links: [{ rel: "canonical", href: url }],
  };
}

export const personJsonLd = {
  "@context": "https://schema.org",
  "@type": "Person",
  name: "Atokata",
  url: siteConfig.canonicalUrl,
  sameAs: [
    "https://discord.gg/snYEEKxm",
    "https://www.facebook.com/share/1C6i5AJjHg/",
    "https://github.com/atpansi-bot",
    "https://www.instagram.com/atokataa",
    "https://www.instagram.com/atart_tm",
    "https://myanimelist.net/profile/Atocha",
    "https://www.reddit.com/u/ATOMNA",
    "https://open.spotify.com/user/31gqbp2ckqe3z3ouvzyq6tjdyfwm",
    "https://www.tiktok.com/@atokata",
    "https://www.twitch.tv/atokataog",
    "https://x.com/AtokataOG",
  ],
};

export const profileJsonLd = {
  "@context": "https://schema.org",
  "@type": "ProfilePage",
  name: `Atokata Profile · ${siteConfig.name}`,
  url: `${siteConfig.canonicalUrl}/profile`,
  mainEntity: personJsonLd,
};

export const websiteJsonLd = {
  "@context": "https://schema.org",
  "@type": "WebSite",
  name: "Atokata",
  url: siteConfig.canonicalUrl,
  potentialAction: {
    "@type": "SearchAction",
    target: `${siteConfig.canonicalUrl}/search?q={search_term_string}`,
    "query-input": "required name=search_term_string",
  },
};

export function createProjectJsonLd(project: {
  name: string;
  description: string;
  category: string;
  subdomain: string;
  slug: string;
  releaseStage?: "available" | "experimental" | "released";
}) {
  const author = {
    "@type": "Person",
    name: "Atokata",
    url: siteConfig.canonicalUrl,
  };
  if (project.releaseStage === "experimental") {
    return {
      "@context": "https://schema.org",
      "@type": "CreativeWork",
      name: project.name,
      description: project.description,
      url: project.subdomain,
      author,
    };
  }
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.name,
    description: project.description,
    applicationCategory: project.category,
    operatingSystem: "Web Browser",
    url: project.subdomain,
    author,
  };
}

export interface GameSeoInput {
  title: string;
  slug: string;
  description?: string;
  year?: number | string;
  developer?: string;
  publisher?: string;
  studio?: string;
  platforms?: string[];
  genres?: string[];
  image?: string;
  rating?: { score: number; scale?: number; voteCount?: number };
  siteSubdomain?: "main" | "walkthruism";
}

export function createGameJsonLd(game: GameSeoInput, canonicalUrl: string) {
  const canonicalOrigin = new URL(canonicalUrl).origin;
  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: game.title,
    url: canonicalUrl,
    image: game.image?.startsWith("http")
      ? game.image
      : `${canonicalOrigin}${game.image?.startsWith("/") ? game.image : "/og.jpg"}`,
  };

  if (game.description?.trim()) jsonLd.description = game.description.trim();
  if (game.platforms?.length) jsonLd.gamePlatform = game.platforms;
  if (game.genres?.length) jsonLd.genre = game.genres;
  if (game.year) jsonLd.datePublished = String(game.year);

  const developer = game.developer || game.studio;
  if (developer) {
    jsonLd.author = {
      "@type": "Organization",
      name: developer,
    };
  }
  if (game.publisher) {
    jsonLd.publisher = {
      "@type": "Organization",
      name: game.publisher,
    };
  }

  if (
    game.rating &&
    Number.isFinite(game.rating.score) &&
    Number.isFinite(game.rating.scale) &&
    Number.isInteger(game.rating.voteCount) &&
    (game.rating.voteCount ?? 0) > 0
  ) {
    jsonLd.aggregateRating = {
      "@type": "AggregateRating",
      ratingValue: game.rating.score,
      bestRating: game.rating.scale || 100,
      worstRating: 1,
      ratingCount: game.rating.voteCount,
    };
  }

  return jsonLd;
}

export function gameDetailHead(game: GameSeoInput) {
  const isWalkthruism = game.siteSubdomain === "walkthruism";
  const baseDomain = isWalkthruism ? subdomains.walkthruism.url : siteConfig.canonicalUrl;
  const canonicalUrl = `${baseDomain}/games/${game.slug}`;

  const brandSuffix = isWalkthruism ? "Walkthruism" : siteConfig.name;
  const yearSuffix = game.year ? ` (${game.year})` : "";
  const pageTitle = `${game.title}${yearSuffix} · ${isWalkthruism ? "Guides & Database" : "Notes & Rankings"} · ${brandSuffix}`;

  const developerOrStudio = game.developer || game.studio || "";
  const platformList = game.platforms?.length ? ` Available on ${game.platforms.join(", ")}.` : "";
  const rawDesc = truncateMetaDescription(
    game.description ||
      `Details, build notes, and reference data for ${game.title}${developerOrStudio ? ` by ${developerOrStudio}` : ""}.${platformList}`,
  );

  const imageUrl = game.image?.startsWith("http")
    ? game.image
    : `${baseDomain}${game.image?.startsWith("/") ? game.image : "/og.jpg"}`;

  const jsonLd = createGameJsonLd(game, canonicalUrl);

  return {
    meta: [
      { title: pageTitle },
      { name: "description", content: rawDesc },
      { name: "theme-color", content: "#0c0d0c" },
      { name: "application-name", content: brandSuffix },

      // Open Graph
      { property: "og:type", content: "video.other" },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: rawDesc },
      { property: "og:url", content: canonicalUrl },
      { property: "og:site_name", content: brandSuffix },
      { property: "og:locale", content: "en_US" },
      { property: "og:image", content: imageUrl },

      // Twitter / X Social Preview
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: pageTitle },
      { name: "twitter:description", content: rawDesc },
      { name: "twitter:image", content: imageUrl },
    ],
    links: [{ rel: "canonical", href: canonicalUrl }],
    scripts: [
      {
        type: "application/ld+json",
        children: JSON.stringify(jsonLd),
      },
    ],
  };
}
