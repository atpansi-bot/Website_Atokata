import { BOTFORGE_FLOW_DRAFT_KEY } from "./flow-draft.ts";

const DATABASE_NAME = "botforge-workspace";
const DATABASE_VERSION = 1;
const STORE_NAME = "drafts";
const DRAFT_ID = "flow-sketcher";

export type DraftStorage = "indexeddb" | "localstorage" | "unavailable";
export type LoadedDraft = { raw: string | null; storage: DraftStorage };

function openDatabase(): Promise<IDBDatabase> {
  return new Promise((resolve, reject) => {
    if (typeof window === "undefined" || !window.indexedDB) {
      reject(new Error("IndexedDB is unavailable."));
      return;
    }
    const request = window.indexedDB.open(DATABASE_NAME, DATABASE_VERSION);
    request.onupgradeneeded = () => {
      const database = request.result;
      if (!database.objectStoreNames.contains(STORE_NAME)) database.createObjectStore(STORE_NAME);
    };
    request.onsuccess = () => resolve(request.result);
    request.onerror = () => reject(request.error ?? new Error("Could not open the BotForge draft database."));
    request.onblocked = () => reject(new Error("The BotForge draft database is blocked by another tab."));
  });
}

function readDatabase(database: IDBDatabase): Promise<string | null> {
  return new Promise((resolve, reject) => {
    const request = database.transaction(STORE_NAME, "readonly").objectStore(STORE_NAME).get(DRAFT_ID);
    request.onsuccess = () => resolve(typeof request.result === "string" ? request.result : null);
    request.onerror = () => reject(request.error ?? new Error("Could not read the BotForge draft."));
  });
}

function writeDatabase(database: IDBDatabase, raw: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const transaction = database.transaction(STORE_NAME, "readwrite");
    transaction.objectStore(STORE_NAME).put(raw, DRAFT_ID);
    transaction.oncomplete = () => resolve();
    transaction.onerror = () => reject(transaction.error ?? new Error("Could not save the BotForge draft."));
    transaction.onabort = () => reject(transaction.error ?? new Error("The BotForge draft save was aborted."));
  });
}

function readLocalStorage(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(BOTFORGE_FLOW_DRAFT_KEY);
  } catch {
    return null;
  }
}

export async function loadFlowDraft(): Promise<LoadedDraft> {
  try {
    const database = await openDatabase();
    try {
      const raw = await readDatabase(database);
      if (raw !== null) return { raw, storage: "indexeddb" };
    } finally {
      database.close();
    }
    const fallback = readLocalStorage();
    return { raw: fallback, storage: fallback === null ? "indexeddb" : "localstorage" };
  } catch {
    const raw = readLocalStorage();
    return { raw, storage: raw === null ? "unavailable" : "localstorage" };
  }
}

export async function saveFlowDraft(raw: string): Promise<DraftStorage> {
  try {
    const database = await openDatabase();
    try {
      await writeDatabase(database, raw);
    } finally {
      database.close();
    }
    try {
      window.localStorage.setItem(BOTFORGE_FLOW_DRAFT_KEY, raw);
    } catch {
      // IndexedDB remains the primary copy when localStorage is unavailable.
    }
    return "indexeddb";
  } catch {
    try {
      if (typeof window === "undefined") return "unavailable";
      window.localStorage.setItem(BOTFORGE_FLOW_DRAFT_KEY, raw);
      return "localstorage";
    } catch {
      return "unavailable";
    }
  }
}
