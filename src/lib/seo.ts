import { siteConfig } from "@/data/site";

export function pageHead({
  title,
  description,
  path,
}: {
  title: string;
  description: string;
  path: string;
}) {
  const url = `${siteConfig.canonicalUrl}${path === "/" ? "" : path}`;
  const pageTitle = title === siteConfig.name ? title : `${title} · ${siteConfig.name}`;
  return {
    meta: [
      { title: pageTitle },
      { name: "description", content: description },
      { name: "theme-color", content: "#0c0d0c" },
      { name: "application-name", content: siteConfig.name },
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
