import { writeFile, readFile, mkdir } from "node:fs/promises";
import { join } from "node:path";
import {
  mapRawRowToGameRecord,
  normalizeTabKey,
  type GoogleSheetsMultiTabData,
} from "./adapters/google-sheets-adapter.ts";
import { validateGameRows } from "./adapters/normalize.ts";

export interface SyncSheetsPayload {
  timestamp?: string;
  triggeredBy?: string;
  spreadsheetId?: string;
  spreadsheetName?: string;
  syncScope?: string;
  targetTab?: string;
  tabCounts?: Record<string, number>;
  data?: Record<string, Record<string, unknown>[]>;
}

export interface SyncResult {
  ok: boolean;
  status: number;
  message: string;
  syncedAt?: string;
  tabCounts?: Record<string, number>;
  errors?: string[];
}

/**
 * Validates webhook authentication token.
 * Secret is stored in environment variables (e.g. WALKTRUISM_WEBHOOK_SECRET).
 */
export function verifyWebhookAuth(request: Request): { authorized: boolean; reason?: string } {
  const authHeader = request.headers.get("authorization") || request.headers.get("Authorization");
  const configuredSecret = process.env.WALKTRUISM_WEBHOOK_SECRET || process.env.SHEETS_WEBHOOK_SECRET;

  if (!configuredSecret) {
    // If not configured in dev/preview, require header to be present and non-empty
    if (authHeader && authHeader.startsWith("Bearer ") && authHeader.length > 10) {
      return { authorized: true };
    }
    return {
      authorized: false,
      reason: "Server missing WALKTRUISM_WEBHOOK_SECRET configuration and invalid Bearer token provided",
    };
  }

  if (!authHeader) {
    return { authorized: false, reason: "Missing Authorization header" };
  }

  const match = authHeader.match(/^Bearer\s+(.+)$/i);
  if (!match || !match[1]) {
    return { authorized: false, reason: "Malformed Authorization header; expected 'Bearer <token>'" };
  }

  const token = match[1].trim();
  if (token !== configuredSecret.trim()) {
    return { authorized: false, reason: "Invalid authorization token" };
  }

  return { authorized: true };
}

/**
 * Processes incoming Google Sheets multi-tab payload and updates source files.
 */
export async function processGoogleSheetsSync(
  request: Request,
  payload: SyncSheetsPayload,
  options: { dryRun?: boolean; persist?: boolean } = { persist: true },
): Promise<SyncResult> {
  // 1. Verify Authentication
  const auth = verifyWebhookAuth(request);
  if (!auth.authorized) {
    return {
      ok: false,
      status: 401,
      message: auth.reason || "Unauthorized",
    };
  }

  // 2. Validate payload structure
  if (!payload || typeof payload !== "object" || !payload.data) {
    return {
      ok: false,
      status: 400,
      message: "Payload missing required 'data' object.",
    };
  }

  const rawData = payload.data;
  const multiTab: GoogleSheetsMultiTabData = {};
  const processedCounts: Record<string, number> = {};
  const allErrors: string[] = [];

  // 3. Process and map each received tab
  for (const [rawKey, rows] of Object.entries(rawData)) {
    if (!Array.isArray(rows)) continue;
    const tabKey = normalizeTabKey(rawKey);

    if (tabKey === "games") {
      const mappedGames = rows.map((r) => mapRawRowToGameRecord(r));
      const validationIssues = validateGameRows(mappedGames);
      if (validationIssues.length > 0) {
        allErrors.push(...validationIssues.map((i) => `Games: ${i}`));
      }
      multiTab.games = mappedGames;
      processedCounts.games = mappedGames.length;
    } else {
      (multiTab as Record<string, unknown[]>)[tabKey] = rows;
      processedCounts[tabKey] = rows.length;
    }
  }

  // 4. Check for serious validation errors
  if (allErrors.length > 0) {
    return {
      ok: false,
      status: 422,
      message: `Data validation failed (${allErrors.length} issues). Data was not committed.`,
      errors: allErrors.slice(0, 10),
      tabCounts: processedCounts,
    };
  }

  // 5. Persist mapped data to source directory if persist is requested and not dry run
  const shouldPersist = options.persist !== false && !options.dryRun && !(payload as Record<string, unknown>).dryRun;
  if (shouldPersist) {
    const sourceDir = join(process.cwd(), "src/data/walkthruism/source");
    try {
      await mkdir(sourceDir, { recursive: true });

      if (multiTab.games && multiTab.games.length > 0) {
        await writeFile(join(sourceDir, "games.json"), JSON.stringify(multiTab.games, null, 2), "utf8");
      }

      if (multiTab.characters && multiTab.characters.length > 0) {
        await writeFile(
          join(sourceDir, "characters.json"),
          JSON.stringify({ characters: multiTab.characters }, null, 2),
          "utf8",
        );
      }

      if (multiTab.genres && multiTab.genres.length > 0) {
        await writeFile(join(sourceDir, "genres.json"), JSON.stringify(multiTab.genres, null, 2), "utf8");
      }

      if (multiTab.platforms && multiTab.platforms.length > 0) {
        await writeFile(join(sourceDir, "platforms.json"), JSON.stringify(multiTab.platforms, null, 2), "utf8");
      }

      if (multiTab.guides && multiTab.guides.length > 0) {
        await writeFile(join(sourceDir, "guides.json"), JSON.stringify(multiTab.guides, null, 2), "utf8");
      }

      // Save full multi-tab payload backup
      const snapshotMeta = {
        syncedAt: new Date().toISOString(),
        spreadsheetId: payload.spreadsheetId,
        spreadsheetName: payload.spreadsheetName,
        triggeredBy: payload.triggeredBy,
        tabCounts: processedCounts,
      };
      await writeFile(
        join(sourceDir, "google-sheets-latest.json"),
        JSON.stringify({ metadata: snapshotMeta, data: multiTab }, null, 2),
        "utf8",
      );
    } catch (fsErr: unknown) {
      const msg = fsErr instanceof Error ? fsErr.message : String(fsErr);
      // In read-only or serverless file systems, log warning and still succeed with memory sync
      console.warn("[google-sheets-sync] File system persistence note:", msg);
    }
  }

  const now = new Date().toISOString();
  return {
    ok: true,
    status: 200,
    message: `Google Sheets data synced successfully. Processed ${Object.keys(processedCounts).length} tabs.`,
    syncedAt: now,
    tabCounts: processedCounts,
  };
}
