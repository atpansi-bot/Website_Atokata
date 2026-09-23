import Fuse from "fuse.js";
import safeIndex from "@/data/walkthruism/search/games-search-index.json";
import fuseOptions from "@/data/walkthruism/search/fuse-options.json";
import type { ContentMode } from "@/lib/walkthruism/content-mode";

export type SearchDocument = {
  id: string;
  slug: string;
  title: string;
  alternativeTitles: string[];
  publishers: string[];
  developers: string[];
  studios: string[];
  engines: string[];
  genres: string[];
  tags: string[];
  platforms: string[];
  languages: string[];
  regions: string[];
  description: string;
  releaseYear: number | null;
  status: string;
  ratingScore: number | null;
  haystack: string;
  contentVisibility?: "safe" | "mature" | "adult";
};

type IndexPayload = {
  meta: { documentCount: number; generatedAt: string; visibility?: string };
  documents: SearchDocument[];
};

/** Default client payload — Safe class only. Adult is never statically imported. */
const safeDocuments = (safeIndex as IndexPayload).documents;
const safeMeta = (safeIndex as IndexPayload).meta;

const cache: Partial<Record<ContentMode, SearchDocument[]>> = {
  safe: safeDocuments,
};

export function getSearchDocuments(): SearchDocument[] {
  return cache.safe || safeDocuments;
}

export function getSearchMeta() {
  return safeMeta;
}

/**
 * Load visibility-class payloads on demand.
 * - safe: already in memory (default bundle)
 * - mature: fetch public JSON when Mature is selected
 * - adult: fetch only after age-gate UX confirmation (caller responsibility)
 *
 * Age gate is UX access control, not a security/DRM barrier.
 * Hiding via CSS is never used as protection.
 */
export async function loadDocumentsForMode(mode: ContentMode): Promise<SearchDocument[]> {
  if (mode === "safe") {
    return cache.safe || safeDocuments;
  }

  if (cache[mode]) {
    const base = cache.safe || safeDocuments;
    if (mode === "mature") return [...base, ...(cache.mature || [])];
    return [...base, ...(cache.mature || []), ...(cache.adult || [])];
  }

  if (mode === "mature") {
    const res = await fetch("/walkthruism/data/search/mature.json");
    if (!res.ok) {
      return cache.safe || safeDocuments;
    }
    const payload = (await res.json()) as IndexPayload;
    cache.mature = payload.documents || [];
    return [...(cache.safe || safeDocuments), ...cache.mature];
  }

  // adult
  const [matureRes, adultRes] = await Promise.all([
    cache.mature
      ? Promise.resolve(null)
      : fetch("/walkthruism/data/search/mature.json"),
    fetch("/walkthruism/data/search/adult.json"),
  ]);
  if (matureRes && matureRes.ok) {
    const payload = (await matureRes.json()) as IndexPayload;
    cache.mature = payload.documents || [];
  }
  if (adultRes.ok) {
    const payload = (await adultRes.json()) as IndexPayload;
    cache.adult = payload.documents || [];
  } else {
    cache.adult = [];
  }
  return [
    ...(cache.safe || safeDocuments),
    ...(cache.mature || []),
    ...(cache.adult || []),
  ];
}

export function createGameFuse(documents: SearchDocument[] = getSearchDocuments()) {
  return new Fuse(documents, {
    keys: fuseOptions.keys as { name: string; weight: number }[],
    threshold: (fuseOptions as { threshold: number }).threshold ?? 0.38,
    ignoreLocation: true,
    includeScore: true,
  });
}

export type SearchFilters = {
  q?: string;
  genre?: string;
  platform?: string;
  sort?: "title" | "year" | "rating";
};

export function searchGames(
  filters: SearchFilters,
  documents: SearchDocument[] = getSearchDocuments(),
): SearchDocument[] {
  const fuse = createGameFuse(documents);
  let list: SearchDocument[];

  const q = filters.q?.trim() ?? "";
  if (q) {
    list = fuse.search(q).map((r) => r.item);
  } else {
    list = [...documents];
  }

  if (filters.genre) {
    const g = filters.genre.toLowerCase();
    list = list.filter((d) =>
      (d.genres || []).some((x) => x.toLowerCase() === g || x.toLowerCase().includes(g)),
    );
  }
  if (filters.platform) {
    const p = filters.platform.toLowerCase();
    list = list.filter((d) =>
      (d.platforms || []).some((x) => x.toLowerCase() === p || x.toLowerCase().includes(p)),
    );
  }

  const sort = filters.sort ?? "title";
  list = [...list].sort((a, b) => {
    if (sort === "year") return (b.releaseYear ?? 0) - (a.releaseYear ?? 0);
    if (sort === "rating") return (b.ratingScore ?? 0) - (a.ratingScore ?? 0);
    return a.title.localeCompare(b.title);
  });

  return list;
}


/** Lazy CDN indexes — prefer these over bundling full DB */
export {
  loadTypeIndex,
  loadGlobalIndex,
  loadSearchManifest,
  loadGamesIndexLazy,
  clearIndexCache,
} from "./index-loader";
