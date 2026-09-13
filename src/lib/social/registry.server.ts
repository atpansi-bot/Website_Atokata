import { getSocialPlatform, type SocialPlatform } from "@/data/social";
import { getGithubBundle } from "./github.server";
import { getMalBundle } from "./mal.server";
import { getRedditBundle } from "./reddit.server";
import { staticBundle } from "./static";
import type { ProviderResult } from "./types";

export async function loadSocial(platform: SocialPlatform): Promise<ProviderResult> {
  switch (platform.provider) {
    case "github":
      return getGithubBundle();
    case "reddit":
      return getRedditBundle();
    case "myanimelist":
      return getMalBundle();
    default:
      return staticBundle(platform);
  }
}

export async function loadSocialById(id: string): Promise<ProviderResult | null> {
  const platform = getSocialPlatform(id);
  if (!platform) return null;
  return loadSocial(platform);
}

export async function loadAllSocial(): Promise<Record<string, ProviderResult>> {
  const { socialPlatforms } = await import("@/data/social");
  const entries = await Promise.all(
    socialPlatforms.map(async (platform) => [platform.id, await loadSocial(platform)] as const),
  );
  return Object.fromEntries(entries);
}
