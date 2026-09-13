import type { SocialPlatform } from "@/data/social";
import type { ProviderResult } from "./types";

export function staticBundle(platform: SocialPlatform): ProviderResult {
  const requires =
    platform.provider === "none" &&
    ["spotify", "twitch", "x", "instagram", "facebook", "tiktok", "discord"].includes(
      platform.id,
    );
  return {
    profile: {
      platform: platform.id,
      displayName: platform.name,
      handle: platform.identity,
      url: platform.url,
    },
    stats: {
      platform: platform.id,
      status: requires ? "requires_connection" : "not_public",
      message: platform.statsNote,
      source: "tidak dihubungkan",
      fetchedAt: null,
      ttlSeconds: 0,
      stats: [],
    },
    activity: [],
  };
}
