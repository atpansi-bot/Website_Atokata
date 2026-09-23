import { siteConfig } from "@/data/site";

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
  const url = `${siteConfig.canonicalUrl}${path === "/" ? "" : path}`;
  const pageTitle = title === siteConfig.name ? title : `${title} · ${siteConfig.name}`;
  const imageUrl = image.startsWith("http")
    ? image
    : `${siteConfig.canonicalUrl}${image.startsWith("/") ? image : `/${image}`}`;

  return {
    meta: [
      { title: pageTitle },
      { name: "description", content: description },
      { name: "theme-color", content: "#faf7f2" },
      { name: "application-name", content: siteConfig.name },

      // Open Graph
      { property: "og:type", content: type },
      { property: "og:title", content: pageTitle },
      { property: "og:description", content: description },
      { property: "og:url", content: url },
      { property: "og:site_name", content: siteConfig.name },
      { property: "og:locale", content: "id_ID" },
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
  name: `Profil Atokata · ${siteConfig.name}`,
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
