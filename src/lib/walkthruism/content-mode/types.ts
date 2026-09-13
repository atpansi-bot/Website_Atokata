/** Content mode is separate from search filters. */

export type ContentMode = "safe" | "mature" | "adult";

export type ContentVisibility = "safe" | "mature" | "adult";

export type ContentModePreference = {
  mode: ContentMode;
  /** ISO timestamp of age confirmation; only set after explicit gate */
  adultConfirmedAt?: string;
  /** User affirmed they meet legal age in their region */
  adultAffirmed?: boolean;
};

export const CONTENT_MODE_STORAGE_KEY = "walkthruism.content-mode.v1";

export const DEFAULT_CONTENT_MODE: ContentMode = "safe";
