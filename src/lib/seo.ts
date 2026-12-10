import { siteConfig, subdomains } from "../data/site.ts";

type SeoSiteContext = { name: string; url: string; prefix: string };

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
    : `${siteConfig.canonicalUrl}${image.startsWith("/") ? image : `/${image}`}`;

  return {
    meta: [
      { title: pageTitle },
      { name: "description", content: description },
      { name: "theme-color", content: "#111315" },
      { name: "application-name", content: site.name },

      // Open Graph
      { property: "og:type", content: type },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:site_name", content: site.name },
      { property: "og:locale", content: "en_US" },
      { property: "og:image", content: imageUrl },

      // Twitter / X
      { name: "twitter:card", content: "summary_large_image" },
      { name: "twitter:title", content: pageTitle },
      { name: "twitter:description", content: description },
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
}) {
  return {
    "@context": "https://schema.org",
    "@type": "SoftwareApplication",
    name: project.name,
    description: project.description,
    applicationCategory: project.category,
    operatingSystem: "Web Browser",
    url: project.subdomain,
    author: {
      "@type": "Person",
      name: "Atokata",
      url: siteConfig.canonicalUrl,
    },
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
  const authorName = game.developer || game.studio || "Unknown Studio";
  const publisherName = game.publisher || game.studio || authorName;
  const canonicalOrigin = new URL(canonicalUrl).origin;

  const jsonLd: Record<string, unknown> = {
    "@context": "https://schema.org",
    "@type": "VideoGame",
    name: game.title,
    description:
      game.description ||
      `${game.title} is a ${game.genres?.join(", ") || "video"} game developed by ${authorName}.`,
    url: canonicalUrl,
    image: game.image?.startsWith("http")
      ? game.image
      : `${canonicalOrigin}${game.image?.startsWith("/") ? game.image : "/og.jpg"}`,
    gamePlatform: game.platforms?.length ? game.platforms : ["PC", "Console"],
    genre: game.genres?.length ? game.genres : ["Video Game"],
    author: {
      "@type": "Organization",
      name: authorName,
    },
    publisher: {
      "@type": "Organization",
      name: publisherName,
    },
  };

  if (game.year) {
    jsonLd.datePublished = String(game.year);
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
  const pathPrefix = isWalkthruism ? "/games" : "/games";
  const canonicalUrl = `${baseDomain}${pathPrefix}/${game.slug}`;

  const brandSuffix = isWalkthruism ? "Walkthruism" : siteConfig.name;
  const yearSuffix = game.year ? ` (${game.year})` : "";
  const pageTitle = `${game.title}${yearSuffix} · ${isWalkthruism ? "Guides & Database" : "Notes & Rankings"} · ${brandSuffix}`;

  const developerOrStudio = game.developer || game.studio || "";
  const platformList = game.platforms?.length ? ` Available on ${game.platforms.join(", ")}.` : "";
  const rawDesc = game.description
    ? game.description.length > 155
      ? `${game.description.slice(0, 152)}...`
      : game.description
    : `Details, build notes, and reference data for ${game.title}${developerOrStudio ? ` by ${developerOrStudio}` : ""}.${platformList}`;

  const imageUrl = game.image?.startsWith("http")
    ? game.image
    : `${siteConfig.canonicalUrl}${game.image?.startsWith("/") ? game.image : "/og.jpg"}`;

  const jsonLd = createGameJsonLd(game, canonicalUrl);

  return {
    meta: [
      { title: pageTitle },
      { name: "description", content: rawDesc },
      { name: "theme-color", content: "#111315" },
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
