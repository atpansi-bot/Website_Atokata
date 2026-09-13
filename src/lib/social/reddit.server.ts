import { cacheGet, cacheSet } from "@/lib/cache";
import { fetchWithTimeout, withRetry } from "@/lib/fetch-timeout";
import type { ProfileData, ProviderResult, StatsData } from "./types";

const USER = "ATOMNA";
const TTL = 30 * 60 * 1000;
const SOURCE = "https://www.reddit.com/user/ATOMNA/about.json";

type RedditAbout = {
  data?: {
    name?: string;
    icon_img?: string;
    created_utc?: number;
    total_karma?: number;
    link_karma?: number;
    comment_karma?: number;
    subreddit?: { public_description?: string };
  };
};

export async function getRedditBundle(): Promise<ProviderResult> {
  const cached = cacheGet<ProviderResult>("social:reddit");
  if (cached && !cached.stale) return cached.value;

  const fallback = (): ProviderResult => ({
    profile: {
      platform: "reddit",
      displayName: USER,
      handle: `u/${USER}`,
      url: "https://www.reddit.com/u/ATOMNA",
    },
    stats: {
      platform: "reddit",
      status: "error",
      message: "Reddit tidak mengembalikan data publik pada pemanggilan ini.",
      source: SOURCE,
      fetchedAt: null,
      ttlSeconds: TTL / 1000,
      stats: [],
    },
    activity: [],
  });

  try {
    const data = await withRetry(async () => {
      const response = await fetchWithTimeout(SOURCE, {
        timeoutMs: 7000,
        headers: {
          Accept: "application/json",
          "User-Agent": "AtokataSite/1.0 (personal site; contact via atokata.my.id/help/contact)",
        },
      });
      const contentType = response.headers.get("content-type") ?? "";
      if (!response.ok || !contentType.includes("json")) {
        throw new Error("Reddit merespons tanpa JSON publik.");
      }
      return (await response.json()) as RedditAbout;
    });

    const record = data.data;
    if (!record?.name) throw new Error("Profil Reddit tidak tersedia.");

    const createdAt =
      typeof record.created_utc === "number"
        ? new Date(record.created_utc * 1000).toISOString()
        : null;

    const result: ProviderResult = {
      profile: {
        platform: "reddit",
        displayName: record.name,
        handle: `u/${record.name}`,
        url: "https://www.reddit.com/u/ATOMNA",
        avatarUrl: record.icon_img?.split("?")[0] ?? null,
        createdAt,
        bio: record.subreddit?.public_description ?? null,
      },
      stats: {
        platform: "reddit",
        status: "ok",
        message: "Data publik dari about.json Reddit.",
        source: SOURCE,
        fetchedAt: new Date().toISOString(),
        ttlSeconds: TTL / 1000,
        stats: [
          {
            key: "karma",
            label: "Total karma",
            value: record.total_karma ?? null,
            status: record.total_karma == null ? "not_public" : "ok",
          },
          {
            key: "link",
            label: "Link karma",
            value: record.link_karma ?? null,
            status: record.link_karma == null ? "not_public" : "ok",
          },
          {
            key: "comment",
            label: "Comment karma",
            value: record.comment_karma ?? null,
            status: record.comment_karma == null ? "not_public" : "ok",
          },
          {
            key: "created",
            label: "Akun dibuat",
            value: createdAt ? createdAt.slice(0, 10) : null,
            status: createdAt ? "ok" : "unavailable",
          },
        ],
      },
      activity: [],
    };
    return cacheSet("social:reddit", result, TTL);
  } catch (error) {
    if (cached?.value) {
      return {
        ...cached.value,
        stats: {
          ...cached.value.stats,
          status: "error",
          message: "Reddit gagal dihubungi. Menampilkan data tersimpan.",
        },
      };
    }
    const result = fallback();
    result.stats.message =
      error instanceof Error ? error.message : result.stats.message;
    return result;
  }
}
