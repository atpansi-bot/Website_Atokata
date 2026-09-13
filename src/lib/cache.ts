type Entry<T> = {
  value: T;
  expiresAt: number;
  storedAt: number;
};

const store = new Map<string, Entry<unknown>>();

export function cacheGet<T>(key: string): { value: T; storedAt: number; stale: boolean } | null {
  const entry = store.get(key) as Entry<T> | undefined;
  if (!entry) return null;
  return {
    value: entry.value,
    storedAt: entry.storedAt,
    stale: Date.now() > entry.expiresAt,
  };
}

export function cacheSet<T>(key: string, value: T, ttlMs: number): T {
  const storedAt = Date.now();
  store.set(key, { value, storedAt, expiresAt: storedAt + ttlMs });
  return value;
}

export function cachePeek<T>(key: string): T | null {
  const entry = store.get(key) as Entry<T> | undefined;
  return entry ? entry.value : null;
}
