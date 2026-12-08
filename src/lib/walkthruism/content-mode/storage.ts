/** localStorage preference — UX only, not a security barrier. */
import type { ContentMode, ContentModePreference } from "./types";
import { CONTENT_MODE_STORAGE_KEY, DEFAULT_CONTENT_MODE } from "./types";

function canUseStorage(): boolean {
  return typeof window !== "undefined" && typeof localStorage !== "undefined";
}

export function readContentModePreference(): ContentModePreference {
  if (!canUseStorage()) {
    return { mode: DEFAULT_CONTENT_MODE };
  }
  try {
    const raw = localStorage.getItem(CONTENT_MODE_STORAGE_KEY);
    if (!raw) return { mode: DEFAULT_CONTENT_MODE };
    const parsed = JSON.parse(raw) as ContentModePreference;
    if (parsed.mode !== "safe" && parsed.mode !== "mature" && parsed.mode !== "adult") {
      return { mode: DEFAULT_CONTENT_MODE };
    }
    // Adult mode requires prior affirmation — otherwise force safe
    if (parsed.mode === "adult" && !parsed.adultAffirmed) {
      return { mode: DEFAULT_CONTENT_MODE };
    }
    return parsed;
  } catch {
    return { mode: DEFAULT_CONTENT_MODE };
  }
}

export function writeContentModePreference(pref: ContentModePreference): void {
  if (!canUseStorage()) return;
  localStorage.setItem(CONTENT_MODE_STORAGE_KEY, JSON.stringify(pref));
}

export function setContentModeSafe(): void {
  writeContentModePreference({ mode: "safe" });
}

export function setContentModeMature(): void {
  const prev = readContentModePreference();
  writeContentModePreference({
    ...prev,
    mode: "mature",
  });
}

/** Only call after age gate affirmation */
export function setContentModeAdultConfirmed(): void {
  writeContentModePreference({
    mode: "adult",
    adultAffirmed: true,
    adultConfirmedAt: new Date().toISOString(),
  });
}

export function clearAdultAccess(): void {
  writeContentModePreference({ mode: "safe" });
}

export function setClientContentMode(mode: ContentMode): void {
  if (mode === "safe") {
    setContentModeSafe();
  } else if (mode === "mature") {
    setContentModeMature();
  } else if (mode === "adult") {
    setContentModeAdultConfirmed();
  }
}

export function getEffectiveMode(): ContentMode {
  return readContentModePreference().mode;
}
