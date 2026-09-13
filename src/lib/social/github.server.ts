import { cacheGet, cacheSet } from "@/lib/cache";
import { fetchWithTimeout, withRetry } from "@/lib/fetch-timeout";
import type { ActivityItem, ProfileData, ProviderResult, StatsData } from "./types";

const USER = "atpansi-bot";
const TTL = 15 * 60 * 1000;
const SOURCE = "https://api.github.com";

type GithubUser = {
  login: string;
  name: string | null;
  bio: string | null;
  avatar_url: string;
  html_url: string;
  public_repos: number;
  public_gists: number;
  followers: number;
  following: number;
  created_at: string;
};

type GithubRepo = {
  id: number;
  name: string;
  html_url: string;
  description: string | null;
  stargazers_count: number;
  language: string | null;
  updated_at: string;
  pushed_at: string | null;
};

type GithubEvent = {
  id: string;
  type: string;
  created_at: string;
  repo: { name: string; url: string };
};

function headers(): HeadersInit {
  const token = process.env.GITHUB_TOKEN?.trim();
  return {
    Accept: "application/vnd.github+json",
    "User-Agent": "AtokataSite/1.0",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
}

async function githubJson<T>(path: string): Promise<T> {
  return withRetry(async () => {
    const response = await fetchWithTimeout(`${SOURCE}${path}`, {
      headers: headers(),
      timeoutMs: 7000,
    });
    if (!response.ok) {
      throw new Error(`GitHub ${response.status}`);
    }
    return (await response.json()) as T;
  });
}

export async function getGithubBundle(): Promise<ProviderResult> {
  const cached = cacheGet<ProviderResult>("social:github");
  if (cached && !cached.stale) return cached.value;

  try {
    const [user, repos, events] = await Promise.all([
      githubJson<GithubUser>(`/users/${USER}`),
      githubJson<GithubRepo[]>(`/users/${USER}/repos?per_page=10&sort=updated`),
      githubJson<GithubEvent[]>(`/users/${USER}/events/public?per_page=10`),
    ]);

    const stars = repos.reduce((sum, repo) => sum + (repo.stargazers_count ?? 0), 0);
    const profile: ProfileData = {
      platform: "github",
      displayName: user.name,
      handle: user.login,
      url: user.html_url,
      avatarUrl: user.avatar_url,
      createdAt: user.created_at,
      bio: user.bio,
    };
    const stats: StatsData = {
      platform: "github",
      status: "ok",
      message: "Data publik dari GitHub REST API.",
      source: SOURCE,
      fetchedAt: new Date().toISOString(),
      ttlSeconds: TTL / 1000,
      stats: [
        { key: "repos", label: "Repositori publik", value: user.public_repos, status: "ok" },
        { key: "gists", label: "Gist publik", value: user.public_gists, status: "ok" },
        { key: "followers", label: "Pengikut", value: user.followers, status: "ok" },
        { key: "following", label: "Mengikuti", value: user.following, status: "ok" },
        { key: "stars", label: "Bintang pada repositori publik", value: stars, status: "ok" },
        {
          key: "created",
          label: "Akun dibuat",
          value: user.created_at.slice(0, 10),
          status: "ok",
        },
      ],
    };
    const activity: ActivityItem[] = [
      ...repos.slice(0, 5).map((repo) => ({
        id: `repo-${repo.id}`,
        title: repo.name,
        detail: repo.description ?? repo.language ?? "Repositori publik",
        href: repo.html_url,
        at: repo.pushed_at ?? repo.updated_at,
      })),
      ...events.slice(0, 8).map((event) => ({
        id: event.id,
        title: event.type.replace(/Event$/, ""),
        detail: event.repo.name,
        href: `https://github.com/${event.repo.name}`,
        at: event.created_at,
      })),
    ];
    const result = { profile, stats, activity };
    return cacheSet("social:github", result, TTL);
  } catch (error) {
    const stale = cached?.value;
    if (stale) {
      return {
        ...stale,
        stats: {
          ...stale.stats,
          status: "error",
          message: "Sumber GitHub gagal dihubungi. Menampilkan data tersimpan.",
        },
      };
    }
    const message = error instanceof Error ? error.message : "GitHub tidak merespons";
    return {
      profile: {
        platform: "github",
        displayName: null,
        handle: USER,
        url: `https://github.com/${USER}`,
      },
      stats: {
        platform: "github",
        status: "error",
        message,
        source: SOURCE,
        fetchedAt: null,
        ttlSeconds: TTL / 1000,
        stats: [],
      },
      activity: [],
    };
  }
}
