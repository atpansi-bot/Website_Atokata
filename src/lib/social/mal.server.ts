import { cacheGet, cacheSet } from "@/lib/cache";
import { fetchWithTimeout, withRetry } from "@/lib/fetch-timeout";
import type { ProviderResult } from "./types";

const USER = "Atocha";
const TTL = 30 * 60 * 1000;
const SOURCE = "https://api.jikan.moe/v4/users/Atocha/full";

type JikanUser = {
  data?: {
    username?: string;
    url?: string;
    images?: { jpg?: { image_url?: string } };
    joined?: string;
    about?: string | null;
    statistics?: {
      anime?: { days_watched?: number; episodes_watched?: number; mean_score?: number };
      manga?: { days_read?: number; volumes_read?: number; mean_score?: number };
    };
  };
};

export async function getMalBundle(): Promise<ProviderResult> {
  const cached = cacheGet<ProviderResult>("social:myanimelist");
  if (cached && !cached.stale) return cached.value;

  const empty = (): ProviderResult => ({
    profile: {
      platform: "myanimelist",
      displayName: USER,
      handle: USER,
      url: "https://myanimelist.net/profile/Atocha",
    },
    stats: {
      platform: "myanimelist",
      status: "unavailable",
      message:
        "Statistik MyAnimeList tidak tersedia dari sumber yang dihubungi. Profil resmi tetap bisa dibuka.",
      source: SOURCE,
      fetchedAt: null,
      ttlSeconds: TTL / 1000,
      stats: [],
    },
    activity: [],
  });

  try {
    const payload = await withRetry(async () => {
      const response = await fetchWithTimeout(SOURCE, {
        timeoutMs: 8000,
        headers: { Accept: "application/json", "User-Agent": "AtokataSite/1.0" },
      });
      if (!response.ok) throw new Error(`Jikan ${response.status}`);
      return (await response.json()) as JikanUser;
    });

    const record = payload.data;
    if (!record?.username) throw new Error("Profil MAL tidak ditemukan.");

    const anime = record.statistics?.anime;
    const manga = record.statistics?.manga;
    const result: ProviderResult = {
      profile: {
        platform: "myanimelist",
        displayName: record.username,
        handle: record.username,
        url: record.url ?? "https://myanimelist.net/profile/Atocha",
        avatarUrl: record.images?.jpg?.image_url ?? null,
        createdAt: record.joined ?? null,
        bio: record.about ?? null,
      },
      stats: {
        platform: "myanimelist",
        status: "ok",
        message: "Data melalui Jikan API, cermin tidak resmi dari MyAnimeList. Sumber dicantumkan apa adanya.",
        source: SOURCE,
        fetchedAt: new Date().toISOString(),
        ttlSeconds: TTL / 1000,
        stats: [
          {
            key: "anime-days",
            label: "Hari menonton anime",
            value: anime?.days_watched ?? null,
            status: anime?.days_watched == null ? "unavailable" : "ok",
          },
          {
            key: "anime-eps",
            label: "Episode ditonton",
            value: anime?.episodes_watched ?? null,
            status: anime?.episodes_watched == null ? "unavailable" : "ok",
          },
          {
            key: "manga-days",
            label: "Hari membaca manga",
            value: manga?.days_read ?? null,
            status: manga?.days_read == null ? "unavailable" : "ok",
          },
          {
            key: "joined",
            label: "Bergabung",
            value: record.joined ? record.joined.slice(0, 10) : null,
            status: record.joined ? "ok" : "unavailable",
          },
        ],
      },
      activity: [],
    };
    return cacheSet("social:myanimelist", result, TTL);
  } catch (error) {
    if (cached?.value) return cached.value;
    const result = empty();
    result.stats.status = "error";
    result.stats.message =
      error instanceof Error
        ? `MyAnimeList/Jikan tidak merespons (${error.message}).`
        : result.stats.message;
    return result;
  }
}
