export const LIBRARY_STORAGE_KEY = "walkthruism.personal-library.v1";
export const LIBRARY_BACKUP_SCHEMA = "walkthruism.library.v1";
export const LIBRARY_MAX_ENTRIES = 500;

export const LIBRARY_STATUSES = ["planned", "playing", "paused", "completed"] as const;
export type LibraryStatus = (typeof LIBRARY_STATUSES)[number];

export type LibraryEntry = {
  slug: string;
  status: LibraryStatus;
  addedAt: string;
  updatedAt: string;
};
export type LibraryEntries = Record<string, LibraryEntry>;

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === "object" && value !== null && !Array.isArray(value);
}

function isValidSlug(value: unknown): value is string {
  return typeof value === "string" && value.length >= 2 && value.length <= 100 &&
    /^[a-z0-9]+(?:-[a-z0-9]+)*$/.test(value);
}

function isValidDate(value: unknown): value is string {
  return typeof value === "string" && value.length <= 40 && Number.isFinite(Date.parse(value));
}

function isStatus(value: unknown): value is LibraryStatus {
  return typeof value === "string" && (LIBRARY_STATUSES as readonly string[]).includes(value);
}

function normalizeEntry(value: unknown): LibraryEntry | null {
  if (!isRecord(value) || !isValidSlug(value.slug) || !isStatus(value.status) ||
      !isValidDate(value.addedAt) || !isValidDate(value.updatedAt)) return null;
  return {
    slug: value.slug,
    status: value.status,
    addedAt: value.addedAt,
    updatedAt: value.updatedAt,
  };
}

function entriesFromArray(values: unknown[], strict: boolean): LibraryEntries {
  if (values.length > LIBRARY_MAX_ENTRIES) throw new Error("The library backup contains too many titles.");
  const entries: LibraryEntries = {};
  for (const value of values) {
    const entry = normalizeEntry(value);
    if (!entry) {
      if (strict) throw new Error("The library backup contains an invalid entry.");
      continue;
    }
    entries[entry.slug] = entry;
  }
  return entries;
}

export function readLibraryStorage(raw: string | null): LibraryEntries {
  if (!raw) return {};
  try {
    const document: unknown = JSON.parse(raw);
    if (!isRecord(document) || document.schema !== LIBRARY_BACKUP_SCHEMA ||
        !Array.isArray(document.entries)) return {};
    return entriesFromArray(document.entries, false);
  } catch {
    return {};
  }
}

export function writeLibraryStorage(entries: LibraryEntries): string {
  return JSON.stringify({ schema: LIBRARY_BACKUP_SCHEMA, entries: Object.values(entries) });
}

export function parseLibraryBackup(raw: string): LibraryEntries {
  if (raw.length > 1_000_000) throw new Error("The backup file is larger than 1 MB.");

  let document: unknown;
  try {
    document = JSON.parse(raw);
  } catch {
    throw new Error("The selected file is not valid JSON.");
  }

  if (!isRecord(document) || document.schema !== LIBRARY_BACKUP_SCHEMA ||
      !Array.isArray(document.entries)) {
    throw new Error("This file is not a supported Walkthruism library backup.");
  }
  return entriesFromArray(document.entries, true);
}

export function createLibraryBackup(
  entries: LibraryEntries,
  exportedAt = new Date().toISOString(),
): string {
  return JSON.stringify({
    schema: LIBRARY_BACKUP_SCHEMA,
    exportedAt,
    entries: Object.values(entries).sort((a, b) => a.slug.localeCompare(b.slug)),
  }, null, 2);
}

export function updateLibraryEntry(
  current: LibraryEntries,
  slug: string,
  status: LibraryStatus,
  now = new Date().toISOString(),
): LibraryEntries {
  if (!isValidSlug(slug)) throw new Error("Invalid game slug.");
  if (!isStatus(status)) throw new Error("Invalid library status.");

  const existing = current[slug];
  return {
    ...current,
    [slug]: {
      slug,
      status,
      addedAt: existing?.addedAt ?? now,
      updatedAt: now,
    },
  };
}

export function removeLibraryEntry(
  current: LibraryEntries,
  slug: string,
): LibraryEntries {
  if (!Object.hasOwn(current, slug)) return current;
  const next = { ...current };
  delete next[slug];
  return next;
}

export function mergeLibraryEntries(
  current: LibraryEntries,
  incoming: LibraryEntries,
): LibraryEntries {
  return { ...current, ...incoming };
}
