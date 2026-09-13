import type { ContentMode, ContentVisibility } from "./types";

/**
 * Which game visibility levels are allowed under the active mode.
 * Safe  → safe only
 * Mature → safe + mature
 * Adult → safe + mature + adult
 */
export function allowedVisibilities(mode: ContentMode): ContentVisibility[] {
  switch (mode) {
    case "adult":
      return ["safe", "mature", "adult"];
    case "mature":
      return ["safe", "mature"];
    case "safe":
    default:
      return ["safe"];
  }
}

export function isVisibilityAllowed(
  visibility: ContentVisibility | string | undefined,
  mode: ContentMode,
): boolean {
  const v = (visibility || "safe") as ContentVisibility;
  if (v !== "safe" && v !== "mature" && v !== "adult") {
    // Unknown → treat as safe for display; do not hide whole catalog
    return true;
  }
  return allowedVisibilities(mode).includes(v);
}

/**
 * Adult mode only affects classification metadata — never generates sexual content.
 * Games without explicit visibility default to safe.
 */
export function resolveGameVisibility(game: {
  contentVisibility?: string;
  adultContent?: { hasSexualContent?: boolean; hasAdultThemes?: boolean };
  contentDescriptors?: string[];
}): ContentVisibility {
  if (game.contentVisibility === "adult" || game.contentVisibility === "mature") {
    return game.contentVisibility;
  }
  if (game.adultContent?.hasSexualContent) return "adult";
  if (game.adultContent?.hasAdultThemes) return "mature";
  const desc = (game.contentDescriptors || []).map((d) => d.toLowerCase());
  if (desc.some((d) => d.includes("sexual"))) return "adult";
  if (desc.some((d) => d.includes("mature") || d.includes("gore") || d.includes("horror"))) {
    return "mature";
  }
  return "safe";
}
