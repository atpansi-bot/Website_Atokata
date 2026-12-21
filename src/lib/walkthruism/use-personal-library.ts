import { useCallback, useSyncExternalStore } from "react";
import {
  LIBRARY_STORAGE_KEY,
  mergeLibraryEntries,
  parseLibraryBackup,
  readLibraryStorage,
  removeLibraryEntry,
  updateLibraryEntry,
  writeLibraryStorage,
  type LibraryEntries,
  type LibraryStatus,
} from "./library";

const EMPTY_LIBRARY: LibraryEntries = Object.freeze({});
let snapshot: LibraryEntries = EMPTY_LIBRARY;
let initialized = false;
let listening = false;
const subscribers = new Set<() => void>();

function notify() {
  for (const subscriber of subscribers) subscriber();
}

function loadFromStorage() {
  try {
    snapshot = readLibraryStorage(window.localStorage.getItem(LIBRARY_STORAGE_KEY));
  } catch {
    snapshot = {};
  }
  notify();
}

function handleStorage(event: StorageEvent) {
  if (event.key === null || event.key === LIBRARY_STORAGE_KEY) loadFromStorage();
}

function subscribe(subscriber: () => void) {
  subscribers.add(subscriber);
  if (typeof window !== "undefined") {
    if (!initialized) {
      initialized = true;
      try {
        snapshot = readLibraryStorage(window.localStorage.getItem(LIBRARY_STORAGE_KEY));
      } catch {
        snapshot = {};
      }
    }
    if (!listening) {
      window.addEventListener("storage", handleStorage);
      listening = true;
    }
  }
  return () => subscribers.delete(subscriber);
}

function getSnapshot() {
  return snapshot;
}

function getServerSnapshot() {
  return EMPTY_LIBRARY;
}

function commit(next: LibraryEntries): boolean {
  snapshot = next;
  let persisted = true;
  try {
    window.localStorage.setItem(LIBRARY_STORAGE_KEY, writeLibraryStorage(next));
  } catch {
    persisted = false;
  }
  notify();
  return persisted;
}

export function usePersonalLibrary() {
  const entries = useSyncExternalStore(subscribe, getSnapshot, getServerSnapshot);

  const setStatus = useCallback((slug: string, status: LibraryStatus) => {
    return commit(updateLibraryEntry(snapshot, slug, status));
  }, []);

  const remove = useCallback((slug: string) => {
    return commit(removeLibraryEntry(snapshot, slug));
  }, []);

  const importBackup = useCallback((raw: string) => {
    const imported = parseLibraryBackup(raw);
    return commit(mergeLibraryEntries(snapshot, imported));
  }, []);

  return { entries, setStatus, remove, importBackup };
}
