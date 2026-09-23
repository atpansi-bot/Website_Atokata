import type { AdapterResult, DataSourceAdapter, SourceKind } from "./types.ts";
import { AdapterUnavailableError, AdapterValidationError } from "./types.ts";

/** Shared load() with validate → normalize and explicit failure surfacing. */
export async function runAdapterLoad<T>(
  adapter: DataSourceAdapter<T>,
  options?: { allowEmpty?: boolean },
): Promise<AdapterResult<T>> {
  const fetchedAt = new Date().toISOString();
  try {
    const raw = await adapter.fetch();
    await adapter.validate(raw);
    const data = await adapter.normalize(raw);
    if (!options?.allowEmpty && data.length === 0) {
      return {
        status: "unavailable",
        source: adapter.kind,
        data: [],
        message: `${adapter.kind}: empty after normalize`,
        fetchedAt,
        origin: (adapter as { origin?: string }).origin ?? adapter.kind,
      };
    }
    return {
      status: "ok",
      source: adapter.kind,
      data,
      message: `${adapter.kind}: ${data.length} records`,
      fetchedAt,
      origin: (adapter as { origin?: string }).origin ?? adapter.kind,
    };
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e);
    if (e instanceof AdapterValidationError) {
      return {
        status: "unavailable",
        source: adapter.kind,
        data: [],
        message: `${adapter.kind} validation failed: ${e.issues.slice(0, 5).join("; ")}`,
        fetchedAt,
        origin: (adapter as { origin?: string }).origin ?? adapter.kind,
      };
    }
    if (e instanceof AdapterUnavailableError) {
      return {
        status: "unavailable",
        source: e.kind,
        data: [],
        message: msg,
        fetchedAt,
        origin: (adapter as { origin?: string }).origin ?? adapter.kind,
      };
    }
    return {
      status: "unavailable",
      source: adapter.kind as SourceKind,
      data: [],
      message: `${adapter.kind} failed: ${msg}`,
      fetchedAt,
      origin: (adapter as { origin?: string }).origin ?? adapter.kind,
    };
  }
}
